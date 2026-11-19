# Spec Delta

## Purpose

Mengatur bagaimana halaman situs yang isinya berasal dari Sanity disajikan sebagai halaman hasil build tanpa render saat request, dan bagaimana konten yang baru dipublikasikan sampai ke pengunjung lewat rebuild otomatis.

## ADDED Requirements

### Requirement: Halaman konten disajikan dari hasil build
Halaman home (`/`), daftar projek (`/work`), detail projek (`/project/<slug>`), serta halaman statis (`/contact`, `/experience`, `/toolkit`) SHALL disajikan dari hasil prerender saat build, tanpa merender ulang halaman dan tanpa mengambil data dari Sanity saat request.

#### Scenario: Kunjungan ke halaman konten
- **GIVEN** versi situs sudah di-deploy
- **WHEN** pengunjung membuka `/work`
- **THEN** respons disajikan dari cache hasil build (header `x-opennext-cache` bernilai `HIT`)
- **AND** respons tidak membawa `cache-control: no-store`

#### Scenario: Pengunjung pertama setelah deploy
- **GIVEN** versi baru situs baru saja di-deploy
- **WHEN** pengunjung pertama membuka `/contact`
- **THEN** halaman langsung disajikan dari hasil build, bukan dirender saat itu

### Requirement: Konten baru sampai lewat rebuild otomatis
Publikasi atau perubahan konten di Sanity SHALL memicu build dan deploy ulang situs secara otomatis. Konten baru SHALL terlihat begitu deploy itu selesai, tanpa langkah manual.

#### Scenario: Projek baru dipublikasikan
- **GIVEN** webhook Sanity terhubung ke deploy hook Workers Builds
- **WHEN** projek baru dipublikasikan di Sanity
- **THEN** build dan deploy baru berjalan otomatis
- **AND** setelah deploy selesai, projek baru tampil di `/work` dan halaman detailnya bisa dibuka

#### Scenario: Beberapa publikasi beruntun
- **WHEN** beberapa dokumen dipublikasikan berturut-turut selagi build sebelumnya masih antre
- **THEN** publikasi tambahan tidak membuat build duplikat, dan deploy berikutnya memuat semua perubahan

### Requirement: Kegagalan CMS tidak mengganti konten yang sudah live
Bila pengambilan data dari Sanity gagal saat build, build SHALL gagal sehingga versi yang sedang live tetap disajikan, dan data contoh (mock) SHALL NOT pernah masuk ke build produksi.

#### Scenario: Sanity tidak dapat dihubungi saat build
- **GIVEN** situs sedang live dengan daftar projek asli
- **WHEN** build baru gagal mengambil data dari Sanity
- **THEN** deploy dibatalkan dan pengunjung tetap menerima versi live sebelumnya

#### Scenario: Pengembangan lokal tanpa Sanity
- **GIVEN** project ID Sanity tidak dikonfigurasi
- **WHEN** pengembang membuka `/work` secara lokal
- **THEN** halaman menampilkan data contoh seperti sebelumnya

### Requirement: Tautan section pada /work tetap berfungsi
`/work` SHALL membuka section sesuai parameter `section` (`interface`, `visual`, atau `motion`). Nilai lain atau parameter yang kosong SHALL membuka section `interface`. Semua variasi parameter SHALL memakai halaman hasil build yang sama.

#### Scenario: Membuka section visual lewat tautan
- **WHEN** pengunjung membuka `/work?section=visual`
- **THEN** section Visual Design yang tampil
- **AND** halaman disajikan dari hasil build yang sama dengan `/work`

#### Scenario: Nilai section tidak dikenal
- **WHEN** pengunjung membuka `/work?section=abc`
- **THEN** section Interface Design yang tampil

#### Scenario: Berganti section
- **WHEN** pengunjung memilih section Motion di navigasi `/work`
- **THEN** URL berubah menjadi `?section=motion` tanpa memuat ulang halaman

### Requirement: Detail projek tersedia untuk setiap projek yang ter-build
Setiap projek yang sudah dipublikasikan saat build SHALL punya halaman `/project/<slug>` hasil prerender. Slug yang tidak ada di build terakhir SHALL menghasilkan halaman 404.

#### Scenario: Projek yang ikut build
- **GIVEN** projek `myfit-app` sudah dipublikasikan sebelum build terakhir
- **WHEN** pengunjung membuka `/project/myfit-app`
- **THEN** halaman disajikan dari hasil build

#### Scenario: Slug tidak ada
- **WHEN** pengunjung membuka `/project/tidak-ada`
- **THEN** respons berstatus 404 dan menampilkan halaman 404 situs (gaya gelap yang sama dengan halaman lain, dengan tautan ke Home dan Work)
