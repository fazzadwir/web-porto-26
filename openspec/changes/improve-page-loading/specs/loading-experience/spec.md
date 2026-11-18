# Spec Delta

## Purpose

Mengatur apa yang dilihat pengunjung selama halaman dan daftar projek sedang dimuat, supaya situs terasa cepat dan tetap ringan walau jumlah projek bertambah.

## ADDED Requirements

### Requirement: Feedback instan saat navigasi
Saat pengunjung berpindah ke `/work` atau `/project/<slug>` dan kontennya belum siap, sistem SHALL langsung menampilkan kerangka (skeleton) yang mengikuti tata letak halaman tujuan, sampai konten asli siap.

#### Scenario: Klik Work di navigasi saat cache kosong
- **GIVEN** `/work` belum ada di cache (misalnya tepat setelah deploy)
- **WHEN** pengunjung mengklik "Work" di navigasi
- **THEN** kerangka halaman `/work` (area cover, judul, dan grid kartu) langsung tampil
- **AND** kerangka diganti konten asli begitu konten siap

#### Scenario: Membuka detail projek dari kartu
- **WHEN** pengunjung mengklik kartu projek dan halaman detailnya belum siap
- **THEN** kerangka halaman detail projek langsung tampil

### Requirement: Munculnya kartu projek tidak bergantung pada jumlah projek
Animasi masuk kartu projek di `/work` SHALL dimulai untuk semua kartu dalam waktu paling lama 0.4 detik setelah grid tampil, berapa pun jumlah projeknya.

#### Scenario: Banyak projek
- **GIVEN** sebuah section memiliki 40 projek
- **WHEN** grid projek tampil
- **THEN** animasi masuk kartu ke-40 sudah dimulai dalam 0.4 detik

#### Scenario: Mengganti filter
- **WHEN** pengunjung memilih chip filter lain
- **THEN** kartu hasil filter muncul dengan batas waktu yang sama

### Requirement: Placeholder gambar kartu
Setiap kartu projek yang memiliki gambar SHALL menampilkan pratinjau buram dari gambar tersebut sampai gambar penuh selesai dimuat. Kartu yang tidak punya data pratinjau SHALL menampilkan warna latar kartu seperti sebelumnya.

#### Scenario: Gambar masih dimuat
- **GIVEN** kartu projek dengan gambar dari Sanity
- **WHEN** gambar penuh belum selesai dimuat
- **THEN** kartu menampilkan versi buram dari gambar yang sama, bukan area kosong

#### Scenario: Projek private
- **GIVEN** projek berstatus private
- **WHEN** kartunya tampil
- **THEN** gambarnya tetap buram dan berlabel "Private" seperti sebelumnya

### Requirement: Ukuran gambar kartu sesuai tampilan
Gambar kartu projek SHALL diunduh dengan resolusi paling besar dua kali lebar tampilnya di layar pengunjung.

#### Scenario: Grid tiga kolom di desktop
- **GIVEN** kartu tampil selebar sekitar 380px di layar dengan device pixel ratio 2
- **WHEN** gambar kartu dimuat
- **THEN** lebar gambar yang diunduh tidak lebih dari 800px

### Requirement: Aset cover ringan
Gambar cover collage di setiap section `/work` SHALL berukuran total paling besar 30% dari ukuran sebelumnya, tanpa perubahan tampilan yang terlihat dan tanpa kehilangan transparansi.

#### Scenario: Cover Interface Design
- **GIVEN** total enam gambar cover Interface Design sebelumnya sekitar 4.5 MB
- **WHEN** pengunjung membuka section Interface Design
- **THEN** total file sumber gambar cover yang dimuat paling besar sekitar 1.35 MB
- **AND** tepi transparan mockup tetap transparan di atas latar cover
