# Spec Delta

## Purpose

Mengatur bagaimana halaman situs yang isinya berasal dari Sanity disajikan dari cache hasil render, dan seberapa cepat konten yang baru dipublikasikan muncul bagi pengunjung.

## ADDED Requirements

### Requirement: Halaman konten disajikan dari cache
Halaman home (`/`), daftar projek (`/work`), detail projek (`/project/<slug>`), serta halaman statis (`/contact`, `/experience`, `/toolkit`) SHALL disajikan dari cache hasil render bila versi tersimpan tersedia, tanpa merender ulang halaman dan tanpa mengambil data dari Sanity saat request tersebut.

#### Scenario: Kunjungan ke halaman yang sudah ter-cache
- **GIVEN** `/work` sudah pernah dirender dan tersimpan di cache
- **WHEN** pengunjung membuka `/work`
- **THEN** respons disajikan dari cache (header `x-opennext-cache` atau `x-nextjs-cache` bernilai `HIT` atau `STALE`)
- **AND** respons tidak membawa `cache-control: no-store`

#### Scenario: Halaman statis setelah deploy
- **GIVEN** versi baru situs baru saja di-deploy
- **WHEN** pengunjung pertama membuka `/contact`
- **THEN** halaman disajikan dari cache yang sudah diisi saat deploy, bukan dirender ulang

### Requirement: Pengunjung tidak menunggu regenerasi
Bila versi tersimpan sebuah halaman sudah melewati jendela kesegarannya, sistem SHALL tetap langsung menyajikan versi tersimpan itu dan memperbarui halaman di latar belakang.

#### Scenario: Cache sudah basi
- **GIVEN** versi tersimpan `/work` berumur lebih dari 60 detik
- **WHEN** pengunjung membuka `/work`
- **THEN** pengunjung langsung menerima versi tersimpan
- **AND** sistem merender ulang `/work` di latar belakang dan menyimpan hasilnya untuk request berikutnya

### Requirement: Jendela kesegaran konten
Perubahan konten di Sanity SHALL terlihat di halaman terkait paling lambat pada request kedua yang datang setelah jendela kesegaran 60 detik terlewati. Situs tidak memerlukan revalidasi on-demand (webhook).

#### Scenario: Projek baru dipublikasikan
- **GIVEN** projek baru dipublikasikan di Sanity, dan versi tersimpan `/work` sudah berumur lebih dari 60 detik
- **WHEN** satu pengunjung membuka `/work`, regenerasi di latar belakang selesai, lalu pengunjung lain membuka `/work`
- **THEN** pengunjung kedua melihat projek baru tersebut di daftar

### Requirement: Kegagalan CMS tidak mengganti konten yang sudah ter-cache
Bila pengambilan data dari Sanity gagal saat regenerasi, sistem SHALL tetap menyajikan versi tersimpan terakhir yang valid, dan SHALL NOT menyimpan data contoh (mock) ke cache produksi.

#### Scenario: Sanity tidak dapat dihubungi saat regenerasi
- **GIVEN** `/work` tersimpan di cache dengan daftar projek asli, dan cache-nya sudah basi
- **WHEN** regenerasi di latar belakang gagal mengambil data dari Sanity
- **THEN** pengunjung berikutnya tetap menerima daftar projek asli dari versi tersimpan

#### Scenario: Pengembangan lokal tanpa Sanity
- **GIVEN** project ID Sanity tidak dikonfigurasi
- **WHEN** pengembang membuka `/work` secara lokal
- **THEN** halaman menampilkan data contoh seperti sebelumnya

### Requirement: Tautan section pada /work tetap berfungsi
`/work` SHALL membuka section sesuai parameter `section` (`interface`, `visual`, atau `motion`). Nilai lain atau parameter yang kosong SHALL membuka section `interface`. Semua variasi parameter SHALL memakai halaman ter-cache yang sama.

#### Scenario: Membuka section visual lewat tautan
- **WHEN** pengunjung membuka `/work?section=visual`
- **THEN** section Visual Design yang tampil
- **AND** halaman disajikan dari cache yang sama dengan `/work`

#### Scenario: Nilai section tidak dikenal
- **WHEN** pengunjung membuka `/work?section=abc`
- **THEN** section Interface Design yang tampil

#### Scenario: Berganti section
- **WHEN** pengunjung memilih section Motion di navigasi `/work`
- **THEN** URL berubah menjadi `?section=motion` tanpa memuat ulang halaman

### Requirement: Detail projek ter-cache termasuk projek baru
Halaman `/project/<slug>` SHALL ter-cache, termasuk untuk projek yang dipublikasikan setelah deploy terakhir. Slug yang tidak ada SHALL tetap menghasilkan halaman 404.

#### Scenario: Projek yang dipublikasikan setelah deploy
- **GIVEN** projek dengan slug `projek-baru` dipublikasikan setelah deploy terakhir
- **WHEN** pengunjung pertama membuka `/project/projek-baru`
- **THEN** halaman dirender, ditampilkan, lalu disimpan ke cache
- **AND** pengunjung berikutnya menerimanya dari cache

#### Scenario: Slug tidak ada
- **WHEN** pengunjung membuka `/project/tidak-ada`
- **THEN** halaman 404 projek ditampilkan
