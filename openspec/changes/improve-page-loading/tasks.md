# Tasks

## 1. Persiapan

- [x] 1.1 Jalankan `npm ci` lalu `npx next build`, dan catat simbol route awal (`/work` dan `/project/[slug]` diharapkan `ƒ`) sebagai pembanding. Verifikasi: output build tersimpan di catatan PR.

## 2. Cache hasil render di Cloudflare (design 1–5)

- [x] 2.1 *(Digantikan oleh 6.1: tanpa R2.)* Isi `open-next.config.ts` dengan `incrementalCache: withRegionalCache(r2IncrementalCache, { mode: "short-lived" })`, `queue: doQueue`, dan `enableCacheInterception: true`, tanpa tag cache; hapus komentar "ponytail". Verifikasi: `npx tsc --noEmit` lolos.
- [x] 2.2 *(Digantikan oleh 6.1: binding dihapus lagi.)* Tambahkan ke `wrangler.jsonc` binding `r2_buckets` (`NEXT_INC_CACHE_R2_BUCKET`, `bucket_name: "web-portfolio-cache"`), `durable_objects.bindings` (`NEXT_CACHE_DO_QUEUE` → `DOQueueHandler`), dan `migrations` (`tag: "v1"`, `new_sqlite_classes: ["DOQueueHandler"]`). Verifikasi: `npx opennextjs-cloudflare build` sukses dan `npx wrangler deploy --dry-run` tidak melaporkan error konfigurasi.
- [x] 2.3 Ganti baris Vercel di CLAUDE.md menjadi deploy Cloudflare Workers via OpenNext dari branch `main`, plus catatan bahwa deploy command harus `opennextjs-cloudflare deploy` dan butuh bucket R2 `web-portfolio-cache`. Verifikasi: CLAUDE.md tidak lagi menyebut Vercel sebagai platform deploy.

## 3. Halaman keluar dari mode dinamis (design 6–8)

- [x] 3.1 Buat helper pengambilan data Sanity yang memakai `MOCK_PROJECTS` hanya bila `isSanityConfigured` false dan melempar ulang error bila Sanity terkonfigurasi. Terapkan di `app/page.tsx`, `app/work/page.tsx`, dan `app/project/[slug]/page.tsx` (page + `generateMetadata`). Verifikasi: dengan project ID dikosongkan, `/work` lokal menampilkan data mock; dengan project ID palsu, render melempar error, bukan menampilkan mock.
- [x] 3.2 Buat komponen skeleton `/work` (cover, judul + chip, grid 6 kartu `4/4.2`, CSS saja) dan pakai di `app/work/loading.tsx`. Verifikasi: HTML awal dari `curl /work?section=visual` berisi kerangka (`aria-busy="true"`), dan di browser kerangka itu digantikan section Visual.
- [x] 3.3 Hapus `searchParams` dari `app/work/page.tsx`; `WorkClient` membaca `section` lewat `useSearchParams()` di dalam `<Suspense>` dengan skeleton dari 3.2 sebagai fallback. Nilai tak dikenal jatuh ke `interface`, dan `replaceState` saat berganti section tetap jalan. Verifikasi: `next build` menandai `/work` sebagai statis/ISR (bukan `ƒ`); `/work?section=visual` membuka Visual, `?section=abc` membuka Interface, dan memilih Motion mengubah URL tanpa reload.
- [x] 3.4 Tambahkan `generateStaticParams` di `app/project/[slug]/page.tsx` (ambil semua slug dari Sanity, kembalikan `[]` kalau gagal), dan buat `app/project/[slug]/loading.tsx` (blok judul + hero). Verifikasi: `next build` menandai `/project/[slug]` sebagai SSG/ISR (`●`) dengan slug yang ter-prerender; `/project/tidak-ada` menampilkan halaman 404 projek.
- [x] 3.5 Tambahkan indikator pending berbasis `useLinkStatus` (design 9a): lapisan redup + spinner di kartu projek (`WorkProjectCard`) dan cincin berputar di item `FloatingNav`, muncul setelah jeda ~100 ms. Verifikasi: dengan respons halaman tujuan diperlambat (Playwright route delay), indikator terlihat < 300 ms setelah klik pada item "Work" dan pada kartu projek, lalu hilang setelah halaman tujuan tampil.

## 4. Grid projek dan aset (design 10–12)

- [x] 4.1 Tambahkan helper delay stagger (`Math.min(index, 5) * 0.06`) di `lib/kinetics-motion.ts` dan pakai di grid `InterfaceSection`, `VisualSection`, dan `MotionSection`. Verifikasi: section dengan lebih dari 6 kartu memulai animasi kartu terakhir dalam ≤ 0.4 detik (cek di DevTools Animations panel).
- [x] 4.2 Satukan `getImageUrl` ketiga section ke satu helper (`width(1600).quality(80).auto("format")`), tambahkan `"lqip": mainImage.asset->metadata.lqip` ke query `/work`, dan teruskan sebagai `blurDataURL` + `placeholder="blur"` di `WorkProjectCard` (tanpa LQIP tetap warna latar). Verifikasi: dengan throttling "Slow 4G", kartu menampilkan pratinjau buram sebelum gambar penuh; kartu private tetap buram dan berlabel; di desktop DPR 2, gambar kartu yang diunduh lebarnya ≤ 800px (cek tab Network).
- [x] 4.3 Konversi PNG cover di `public/projects/{interface-design-bg,visual-design-bg,motion_design_bg}` ke WebP dengan alpha (kualitas 80–85), perbarui `COVER_ITEMS` di ketiga section, lalu hapus PNG lama. Verifikasi: total ukuran file baru per folder ≤ 50% dari sebelumnya (`du -b`), resolusi sama; screenshot cover sebelum dan sesudah tidak menunjukkan perbedaan yang terlihat dan tepi transparan tetap transparan.

## 5. Verifikasi integrasi

- [x] 5.1 Jalankan `npm run lint` dan `npx next build`, lalu bandingkan dengan catatan 1.1. Verifikasi: lint bersih; `/`, `/work`, `/project/[slug]`, `/contact`, `/experience`, dan `/toolkit` tidak ada yang bertanda `ƒ`. Catatan: 34 masalah lint (23 `no-explicit-any`, aturan react-hooks di `CanvasView`, dll., tersebar di 15 file) sudah ada di `main` dan tidak bertambah di change ini; perbaikannya terlalu luas untuk change ini. `.open-next/**` dan `.wrangler/**` ditambahkan ke ignore ESLint supaya `npm run lint` tidak kehabisan memori setelah build lokal.
- [x] 5.2 Jalankan `npm run preview` (Worker lokal dengan R2 dan DO lokal) dan request setiap halaman dua kali dengan `curl -I`. Verifikasi: request kedua bernilai `HIT` (`x-opennext-cache`, karena cache interception aktif) dan tidak ada `cache-control: no-store`.

## 6. Tanpa R2: halaman statis + rebuild lewat deploy hook (design 1–4, 7, 8)

- [x] 6.1 Ganti `open-next.config.ts` ke `staticAssetsIncrementalCache` + `enableCacheInterception: true` (tanpa queue), lalu hapus `r2_buckets`, `durable_objects`, dan `migrations` dari `wrangler.jsonc`. Verifikasi: `npx opennextjs-cloudflare build` sukses dan `npx wrangler deploy --dry-run` hanya menampilkan binding `WORKER_SELF_REFERENCE`, `IMAGES`, dan `ASSETS`.
- [x] 6.2 Hapus `export const revalidate = 60` dari `/`, `/work`, dan `/project/[slug]`; `fetchContent` tidak lagi memakai `next.revalidate`; tambahkan `dynamicParams = false` di `/project/[slug]`; `generateStaticParams` tidak lagi menelan error. Verifikasi: `next build` menandai semua route `○`/`●` tanpa kolom Revalidate; dengan project ID palsu, `next build` gagal (bukan sukses dengan mock).
- [x] 6.3 Perbarui CLAUDE.md: hapus catatan R2/Durable Object, jelaskan bahwa halaman disajikan dari hasil build, dan tulis langkah setup deploy hook Workers Builds + webhook Sanity (filter `_type == "project"`, create/update/delete). Verifikasi: CLAUDE.md tidak lagi menyebut R2 atau Durable Object, dan langkah setup bisa diikuti dari dashboard.
- [x] 6.4 Jalankan `npm run preview`, lalu request `/`, `/work`, `/work?section=visual`, `/project/myfit-app`, `/contact`, `/experience`, `/toolkit`, dan `/project/tidak-ada`. Verifikasi: semua halaman 200 dengan `x-opennext-cache: HIT` tanpa `no-store`, `/project/tidak-ada` 404 dengan halaman 404 custom (`app/not-found.tsx`, gaya gelap + tautan Home/Work, dicek desktop dan mobile), dan log Worker bebas error `read-only cache`.

## Workflow follow-up

- Setelah merge, pemilik membuat deploy hook untuk branch `main` dan webhook Sanity sesuai CLAUDE.md, lalu menguji dengan satu publikasi kecil.
- Setelah deploy ke produksi, cek ulang header `/work` dan TTFB-nya dibandingkan angka di design.md.
- Arsipkan change setelah review selesai.
