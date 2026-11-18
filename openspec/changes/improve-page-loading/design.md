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
- Semua halaman di spec `page-caching` disajikan dari R2 dengan pola stale-while-revalidate.
- `/work` dan `/project/[slug]` keluar dari mode dinamis tanpa mengubah URL yang sudah ada.
- Perbaikan persepsi kecepatan sesuai spec `loading-experience`.

**Non-Goals:**
- Revalidasi on-demand (webhook Sanity, `revalidateTag`, tag cache D1).
- Paginasi atau infinite scroll pada `/work`.
- Optimasi halaman home di luar caching. Komponen kanvas dan 3D-nya tidak disentuh.
- Mengubah skema Sanity.

## Decisions

### 1. Incremental cache: R2, dibungkus regional cache `short-lived`
`incrementalCache: withRegionalCache(r2IncrementalCache, { mode: "short-lived" })` dengan binding `NEXT_INC_CACHE_R2_BUCKET`.
- **Kenapa R2:** ini yang direkomendasikan OpenNext untuk ISR. Static assets cache bersifat read-only dan tidak mendukung revalidasi. KV bersifat eventually consistent dan punya batas ukuran nilai.
- **Kenapa `short-lived`:** regional cache (Cache API) memotong latensi baca R2. Mode `long-lived` bisa menyajikan halaman ISR sampai 30 menit, yang melanggar jendela kesegaran 60 detik di spec. Mode `short-lived` menyimpan paling lama sekitar 1 menit, masih sesuai.
- **Alternatif:** R2 tanpa regional cache. Lebih sederhana tapi setiap HIT tetap membaca R2. Kalau regional cache menimbulkan masalah, cukup dilepas tanpa mengubah hal lain.

### 2. Queue revalidasi: Durable Object queue
`queue: doQueue`, dengan Durable Object `DOQueueHandler` (binding `NEXT_CACHE_DO_QUEUE`, migration `new_sqlite_classes`).
- **Kenapa:** OpenNext mewajibkan queue untuk revalidasi berbasis waktu. Dokumentasinya menyebut memory queue "tidak sepenuhnya cocok untuk production" karena dedupe-nya hanya per isolate. DO queue adalah rekomendasi untuk production, dan SQLite-backed Durable Object tersedia di paket gratis Workers.
- **Alternatif:** memory queue. Ini sempat diusulkan saat diskusi, tetapi ditolak berdasarkan dokumentasi resmi.

### 3. Tanpa tag cache
Dokumentasi OpenNext menyatakan tag cache hanya dibutuhkan untuk `revalidateTag` atau `revalidatePath`. Situs ini tidak memakai keduanya, jadi tidak perlu D1.

### 4. Cache diisi saat deploy
Halaman yang di-prerender saat build harus di-upload ke R2 setiap deploy. Kalau tidak, request pertama ke `/contact` dan halaman lain tetap MISS. Perintah `opennextjs-cloudflare deploy` (script `npm run deploy`) melakukan ini. **Deploy command di Cloudflare Workers Builds wajib memakai perintah itu**, bukan `wrangler deploy` biasa. Ini dicek dan, kalau perlu, diubah oleh pemilik di dashboard.

### 5. `enableCacheInterception: true`
Opsi dari OpenNext untuk mempercepat cold start pada route ISR/SSG yang sudah ter-cache. Situs ini tidak memakai PPR, jadi tidak ada konflik. Kalau ternyata bermasalah, opsi ini bisa dimatikan tanpa efek lain.

### 6. `/work` statis: section dibaca di client
`app/work/page.tsx` berhenti menerima `searchParams` dan hanya mengambil data. `WorkClient` menentukan section awal dari URL di browser. Ada dua opsi:
- **`useSearchParams()` di dalam `<Suspense>`:** cara Next yang idiomatis. Tanpa Suspense, build gagal untuk route statis.
- **Membaca `window.location` di `useEffect`:** tanpa Suspense, tapi menimbulkan kedipan section `interface` sebelum pindah.

Yang dipilih **`useSearchParams()` + Suspense** dengan fallback skeleton `/work`. HTML statis berisi skeleton, lalu section yang benar langsung dirender saat hydrate. Perilaku `history.replaceState` saat berganti section tetap dipakai.

### 7. `/project/[slug]` jadi ISR
Tambahkan `generateStaticParams` yang mengambil semua slug dari Sanity untuk di-prerender saat build. `dynamicParams` tetap default (`true`), sehingga slug baru dirender saat request pertama lalu disimpan ke cache. Kalau Sanity gagal saat build, fungsi mengembalikan `[]`: build tetap jalan dan semua halaman dirender saat request pertama. Slug yang tidak ada tetap memanggil `notFound()`.

### 8. Error Sanity di produksi tidak boleh jatuh ke mock
Fallback ke `MOCK_PROJECTS` hanya dipakai saat Sanity tidak dikonfigurasi (`isSanityConfigured === false`). Kalau Sanity terkonfigurasi tapi fetch gagal, error dilempar ulang. Next ISR akan mempertahankan versi tersimpan terakhir saat regenerasi gagal, sesuai requirement "Kegagalan CMS". Konsekuensinya, kalau cache kosong **dan** Sanity mati, pengunjung melihat halaman error, bukan data palsu. Ini dinilai lebih jujur daripada menampilkan projek fiktif.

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

- **[Risiko] Deploy command di Workers Builds tidak mengisi cache.** Halaman statis tetap MISS dan regenerasi tidak terpicu. → **Mitigasi:** tugas eksplisit untuk mengecek atau mengubah deploy command, lalu verifikasi header `x-opennext-cache: HIT` setelah deploy.
- **[Risiko] `useSearchParams` tanpa Suspense yang tepat membuat route kembali dinamis atau build gagal.** → **Mitigasi:** verifikasi output `next build` bahwa `/work` bertanda statis (`○`) atau ISR, bukan `ƒ`.
- **[Risiko] Ada API dinamis lain yang membuat `/project/[slug]` tetap dinamis.** → **Mitigasi:** sama, cek simbol route di output build.
- **[Trade-off] Konten baru bisa telat sekitar 1–2 menit.** Ini sudah disetujui pemilik.
- **[Trade-off] Cache kosong + Sanity mati = halaman error.** Sebelumnya yang tampil adalah data mock. Dipilih karena data mock di produksi menyesatkan pengunjung.
- **[Risiko] Kompresi lossy menurunkan kualitas mockup.** → **Mitigasi:** bandingkan visual cover sebelum dan sesudah. Naikkan kualitas per file kalau terlihat artefak, selama total masih ≤ 50%.
- **[Risiko] Durable Object pertama kali di akun.** Migration `v1` wajib ada di `wrangler.jsonc`, kalau tidak deploy gagal. → **Mitigasi:** jalankan `npm run preview` secara lokal sebelum push.

## Migration Plan

1. Pemilik membuat bucket R2 (misalnya `web-portfolio-cache`) di dashboard Cloudflare atau dengan `npx wrangler r2 bucket create web-portfolio-cache`.
2. Pemilik memastikan deploy command di Workers Builds adalah `npx opennextjs-cloudflare deploy` (atau `npm run deploy`).
3. Merge perubahan, lalu Workers Builds mem-build dan men-deploy.
4. Verifikasi header pada `/`, `/work`, `/project/<slug>`, dan `/contact`: request kedua bernilai `HIT`, tanpa `no-store`.

**Rollback:** revert commit, lalu deploy ulang. Bucket R2 dan Durable Object yang tertinggal tidak berbahaya dan bisa dihapus belakangan. Kalau hanya regional cache atau cache interception yang bermasalah, cukup matikan opsinya di `open-next.config.ts`.

## Open Questions

- Nama bucket R2 final. Bebas dipilih saat migrasi, karena hanya perlu sama dengan `bucket_name` di `wrangler.jsonc`.
