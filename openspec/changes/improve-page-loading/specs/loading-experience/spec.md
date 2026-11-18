# Spec Delta

## Purpose

Mengatur apa yang dilihat pengunjung selama halaman dan daftar projek sedang dimuat, supaya situs terasa cepat dan tetap ringan walau jumlah projek bertambah.

## ADDED Requirements

### Requirement: Feedback instan saat navigasi
Saat pengunjung mengklik item navigasi utama atau kartu projek dan halaman tujuan belum siap, elemen yang diklik SHALL langsung menampilkan indikator loading sampai halaman tujuan tampil.

#### Scenario: Klik Work di navigasi saat respons lambat
- **GIVEN** halaman `/work` belum tersedia di browser dan server merespons lambat
- **WHEN** pengunjung mengklik "Work" di navigasi
- **THEN** item "Work" langsung menampilkan indikator loading
- **AND** indikator hilang begitu `/work` tampil

#### Scenario: Membuka detail projek dari kartu
- **WHEN** pengunjung mengklik kartu projek dan halaman detailnya belum siap
- **THEN** kartu yang diklik langsung meredup dan menampilkan indikator loading

### Requirement: Kerangka halaman saat konten dimuat
Saat halaman `/work` atau `/project/<slug>` dibuka tetapi kontennya belum bisa dirender, sistem SHALL menampilkan kerangka (skeleton) yang mengikuti tata letak halaman tersebut, bukan area kosong.

#### Scenario: Membuka /work langsung lewat URL
- **WHEN** pengunjung membuka `/work?section=visual` langsung di browser
- **THEN** HTML awal berisi kerangka `/work` (area cover, judul, dan grid kartu) sampai section yang diminta dirender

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
File sumber gambar cover collage di setiap section `/work` SHALL berukuran total paling besar 50% dari ukuran sebelumnya, tanpa perubahan tampilan yang terlihat, tanpa menurunkan resolusi, dan tanpa kehilangan transparansi.

#### Scenario: Cover Interface Design
- **GIVEN** total enam file sumber cover Interface Design sebelumnya sekitar 4.6 MB
- **WHEN** pengunjung membuka section Interface Design
- **THEN** total file sumber gambar cover yang dimuat paling besar sekitar 2.3 MB
- **AND** tepi transparan mockup tetap transparan di atas latar cover
