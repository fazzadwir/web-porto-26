# Design

## Context

Motivasi ada di proposal.md (Why). Kondisi teknis yang membentuk pendekatan ini:

- **Platform:** Next.js 16 App Router di Cloudflare Workers via `@opennextjs/cloudflare` ~1.20, dibangun dan di-deploy oleh Cloudflare Workers Builds (CI). `open-next.config.ts` masih kosong, jadi belum ada incremental cache.
- **Hasil ukur produksi** (header respons):

  | Halaman | Cache-Control | x-nextjs-cache | TTFB |
  |---|---|---|---|
  | `/` | `s-maxage=60, stale-while-revalidate` | MISS | ~1.2 s |
  | `/work` | `no-store` | (tidak ada) | 0.8–1.5 s |
  | `/project/myfit-app` | `no-store` | (tidak ada) | ~1.4 s |
  | `/contact`, `/experience` | `s-maxage=31536000` | MISS | 0.8–1.0 s |

  Artinya, halaman yang sebenarnya statis atau ISR pun selalu MISS karena tidak ada tempat menyimpan cache. Selain itu, ada dua route yang memang dinamis:
  - `/work`, karena `app/work/page.tsx` membaca `searchParams`.
  - `/project/[slug]`, karena tidak punya `generateStaticParams`, sehingga Next memperlakukannya sebagai route dinamis.
- **Fallback mock:** ketiga halaman konten menangkap error Sanity lalu jatuh ke `MOCK_PROJECTS`. Begitu ada ISR, hasil fallback itu ikut tersimpan ke cache.
- **Kartu projek:** `getImageUrl` meminta gambar Sanity `width(1200).quality(90)`, lalu `next/image` (Cloudflare Images) mengubah ukurannya lagi. Logika ini diduplikasi di `InterfaceSection`, `VisualSection`, dan `MotionSection`. Delay animasi kartu `index * 0.06`.
- **Cover:** `CoverCollage` memuat semua gambar dengan `priority` dan menahan animasi sampai semua selesai (maksimal 2.5 detik). Sumbernya PNG berukuran besar: Interface 6 file (~4.5 MB), Visual 2 PNG (~1 MB), Motion 1 PNG (~0.6 MB). Sisanya sudah WebP kecil.

## Goals / Non-Goals

**Goals:**
- Semua halaman di spec `page-caching` disajikan dari hasil build lewat static assets, tanpa resource Cloudflare berbayar atau checkout.
- `/work` dan `/project/[slug]` keluar dari mode dinamis tanpa mengubah URL yang sudah ada.
- Perbaikan persepsi kecepatan sesuai spec `loading-experience`.

**Non-Goals:**
- Revalidasi ISR, baik berbasis waktu maupun on-demand (`revalidateTag`, tag cache D1).
- Paginasi atau infinite scroll pada `/work`.
- Optimasi halaman home di luar caching. Komponen kanvas dan 3D-nya tidak disentuh.
- Mengubah skema Sanity.

## Decisions

### 1. Incremental cache: static assets (read-only)
`incrementalCache: staticAssetsIncrementalCache`. Hasil prerender ikut di-upload sebagai static assets Worker dan dibaca dari binding `ASSETS` yang sudah ada.
- **Kenapa:** R2 butuh checkout langganan R2 di akun Cloudflare, dan pemilik tidak mau melakukannya. KV gratis, tapi batas 1.000 tulis per hari di paket gratis memaksa revalidate sekitar 1 jam, dan OpenNext tidak menyarankan KV karena eventually consistent. Static assets tidak butuh resource tambahan dan selalu instan.
- **Konsekuensi:** cache ini tidak mendukung revalidasi. Kesegaran konten dipindah ke rebuild (keputusan 2).
- **Alternatif yang ditolak:** R2 + Durable Object queue (rencana awal; butuh checkout) dan KV + Durable Object queue (kuota tulis dan konsistensi).

### 2. Kesegaran lewat rebuild: webhook Sanity → deploy hook Workers Builds
Deploy hook adalah URL yang memicu build dan deploy satu branch saat menerima `POST`. Webhook Sanity untuk dokumen `project` (create, update, delete) diarahkan ke URL itu.
- POST beruntun selagi build masih antre tidak membuat build baru (`already_exists: true`), sehingga publikasi beruntun aman.
- **Kuota paket gratis:** 3.000 menit build per bulan dan 1 build bersamaan. Dengan build sekitar 3 menit, itu cukup untuk ratusan publikasi.
- URL hook berfungsi sebagai kredensial. Disimpan hanya di dashboard Sanity, tidak di repo.

### 3. Semua halaman statis penuh (tanpa `revalidate`)
`export const revalidate = 60` dihapus dari `/`, `/work`, dan `/project/[slug]`, dan fetch Sanity tidak lagi memakai `next.revalidate`. Dengan cache read-only, halaman ISR akan mencoba merender ulang dan menulis ke cache yang tidak bisa ditulis.

### 4. Tanpa queue, tag cache, R2, atau Durable Object
Tidak ada revalidasi, jadi OpenNext tidak butuh queue maupun tag cache. Binding `r2_buckets`, `durable_objects`, dan `migrations` dihapus dari `wrangler.jsonc`. Binding itu belum pernah di-deploy ke produksi, jadi penghapusan migration aman.

### 5. `enableCacheInterception: true`
Opsi dari OpenNext untuk mempercepat cold start pada route SSG yang sudah ter-cache. Situs ini tidak memakai PPR, jadi tidak ada konflik. Kalau ternyata bermasalah, opsi ini bisa dimatikan tanpa efek lain.

### 6. `/work` statis: section dibaca di client
`app/work/page.tsx` berhenti menerima `searchParams` dan hanya mengambil data. `WorkClient` menentukan section awal dari URL di browser. Ada dua opsi:
- **`useSearchParams()` di dalam `<Suspense>`:** cara Next yang idiomatis. Tanpa Suspense, build gagal untuk route statis.
- **Membaca `window.location` di `useEffect`:** tanpa Suspense, tapi menimbulkan kedipan section `interface` sebelum pindah.

Yang dipilih **`useSearchParams()` + Suspense** dengan fallback skeleton `/work`. HTML statis berisi skeleton, lalu section yang benar langsung dirender saat hydrate. Perilaku `history.replaceState` saat berganti section tetap dipakai.

### 7. `/project/[slug]` di-prerender, slug lain 404
`generateStaticParams` mengambil semua slug dari Sanity, dan `dynamicParams = false`. Slug yang tidak ikut build langsung 404, tanpa render on-demand. Render on-demand tidak bisa disimpan ke cache read-only, sehingga setiap request akan dirender ulang dan mencatat error. Projek baru tidak pernah tertaut sebelum rebuild, karena `/work` juga statis. Begitu rebuild selesai, kartunya dan halamannya muncul bersamaan.

### 8. Error Sanity di produksi tidak boleh jatuh ke mock
Fallback ke `MOCK_PROJECTS` hanya dipakai saat Sanity tidak dikonfigurasi (`isSanityConfigured === false`). Kalau Sanity terkonfigurasi tapi fetch gagal, error dilempar ulang sehingga build gagal. Workers Builds tidak men-deploy build yang gagal, jadi versi live sebelumnya tetap disajikan, sesuai requirement "Kegagalan CMS". `generateStaticParams` ikut melempar error (tidak lagi mengembalikan `[]`), supaya build tidak lolos tanpa halaman projek.

Respons kosong (array kosong) dari Sanity tidak dianggap error. Perilaku sekarang (jatuh ke mock bila data kosong) diubah supaya hanya berlaku saat Sanity tidak dikonfigurasi.

### 9. Skeleton lewat `loading.tsx`
Ada dua file:
- `app/work/loading.tsx`: area cover berwarna netral setinggi cover asli (`max(320px, 26.74vw)`), baris judul dan chip, lalu grid 6 kartu berasio `4/4.2`.
- `app/project/[slug]/loading.tsx`: blok judul, lalu blok gambar hero.

Skeleton hanya memakai CSS (Tailwind `animate-pulse`), tanpa Framer Motion, supaya ringan. Komponen skeleton grid `/work` dipakai ulang sebagai fallback Suspense di keputusan 6.

**Batasan yang ditemukan saat implementasi:** `loading.tsx` hanya tampil instan kalau browser sudah memegang kerangkanya dari prefetch. Kerangka itu datang di request yang sama dengan konten. Jadi saat request lambat, skeleton ikut lambat, dan link yang tidak di-prefetch (kartu projek, `prefetch={false}`) tidak memberi feedback apa pun. Skeleton tetap berguna untuk HTML awal dan streaming, tapi feedback klik ditangani keputusan 9a.

### 9a. Indikator pending di link (`useLinkStatus`)
Next menyediakan `useLinkStatus()`, yang mengembalikan `pending: true` selama navigasi dari sebuah `<Link>` berlangsung. Hook ini harus dipanggil dari komponen anak `<Link>`.
- **Kartu projek:** komponen anak di dalam link overlay `WorkProjectCard` menampilkan lapisan redup dan spinner kecil saat `pending`.
- **FloatingNav:** komponen anak di dalam tiap `MotionLink` menampilkan cincin berputar di sekitar ikon saat `pending`.
- Indikator memakai CSS (`animate-spin`) dan muncul dengan jeda sekitar 100 ms lewat `transition-delay`, supaya tidak berkedip pada navigasi yang sudah instan karena prefetch.
- **Alternatif yang ditolak:** menyalakan prefetch kartu (request membengkak seiring jumlah projek) dan prefetch saat hover (tidak membantu di layar sentuh).

### 10. Batas stagger kartu
Delay menjadi `Math.min(index, 5) * 0.06` (paling lama 0.3 detik, di bawah batas 0.4 detik di spec). Nilai ini disatukan dalam satu helper di `lib/kinetics-motion.ts` dan dipakai ketiga section.

### 11. LQIP dan ukuran thumbnail
- Query `/work` menambahkan `"lqip": mainImage.asset->metadata.lqip`. Data URL sekitar 1 KB per projek, sudah dibuat otomatis oleh Sanity, tanpa perubahan skema.
- `WorkProjectCard` menerima `blurDataURL` dan memakai `placeholder="blur"` bila ada.
- `getImageUrl` yang terduplikasi di tiga section dipindah ke satu helper. Helper ini meminta gambar dari Sanity dengan `width(1600).quality(80).auto("format")` sebagai sumber, lalu `next/image` dengan `sizes` yang sudah ada memilih lebar tampil yang sesuai (≤ 2x lebar kartu).

### 12. Kompres cover
Konversi PNG cover di `public/projects/{interface-design-bg,visual-design-bg,motion_design_bg}` ke WebP lossy dengan alpha, kualitas sekitar 80–85, lewat konversi sekali jalan (misalnya `cwebp` atau `sharp` lewat `npx`, tanpa dependency baru di `package.json`). Referensi di `COVER_ITEMS` ketiga section diperbarui, dan PNG lama dihapus. Kenapa WebP dan bukan AVIF: dukungan alpha dan kecepatan decode WebP lebih konsisten, dan aset lain di `public/new_work_category` sudah WebP. `next/image` tetap bisa menyajikan AVIF ke browser yang mendukungnya.

**Temuan saat implementasi:** `next/image` sudah mengonversi cover saat disajikan, jadi pengunjung menerima sekitar 640 KB untuk cover Interface di DPR 2, bukan PNG 4.6 MB. Manfaat kompresi sumber terutama di konversi pertama Cloudflare Images serta ukuran repo dan deploy. Mockup Interface (screenshot UI yang padat detail) hanya turun ke sekitar 49% dengan WebP q82 tanpa menurunkan resolusi, sehingga target dilonggarkan jadi ≤ 50% (disetujui pemilik). AVIF (20%) tidak dipakai karena dukungannya sebagai input Cloudflare Images belum dipastikan.

## Risks / Trade-offs

- **[Risiko] Webhook Sanity atau deploy hook belum dipasang, atau salah URL.** Konten baru tidak pernah muncul. → **Mitigasi:** panduan setup di CLAUDE.md, dan uji dengan publish satu perubahan kecil setelah setup.
- **[Risiko] Build gagal karena Sanity sedang bermasalah.** Konten baru tertunda sampai publish berikutnya. → **Mitigasi:** pemilik bisa memicu ulang build dari dashboard Workers Builds.
- **[Risiko] `useSearchParams` tanpa Suspense yang tepat membuat route kembali dinamis atau build gagal.** → **Mitigasi:** verifikasi output `next build` bahwa `/work` bertanda statis (`○`), bukan `ƒ`.
- **[Trade-off] Konten baru muncul sekitar 2–4 menit setelah publish**, sesuai lama build. Disetujui pemilik sebagai ganti tidak memakai R2.
- **[Trade-off] Setiap publikasi memakai menit build.** Kuota gratis 3.000 menit per bulan jauh di atas kebutuhan portfolio.
- **[Risiko] Kompresi lossy menurunkan kualitas mockup.** → **Mitigasi:** bandingkan visual cover sebelum dan sesudah. Naikkan kualitas per file kalau terlihat artefak, selama total masih ≤ 50%.

## Migration Plan

1. Merge perubahan, lalu Workers Builds mem-build dan men-deploy.
2. Pemilik membuat deploy hook untuk branch `main` di dashboard Worker (Settings > Builds > Deploy Hooks).
3. Pemilik membuat webhook di Sanity (manage.sanity.io > API > Webhooks): URL = deploy hook, method `POST`, dataset `production`, filter `_type == "project"`, trigger create/update/delete.
4. Verifikasi: publish perubahan kecil, tunggu build selesai, lalu cek perubahan tampil dan header `x-opennext-cache: HIT` di `/work`.

**Rollback:** revert commit, lalu deploy ulang. Webhook dan deploy hook bisa dihapus dari dashboard bila tidak dipakai lagi.
