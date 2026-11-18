# Proposal

## Why

Halaman `/work` butuh ~0.8–1.5 detik sebelum byte pertama tiba (diukur di produksi, header `cache-control: no-store`). Selama itu layar diam tanpa feedback. Penyebabnya: setiap request dirender ulang di Cloudflare Worker dan mengambil data dari Sanity, karena halaman membaca `searchParams` (jadi dinamis) dan OpenNext belum punya incremental cache. Akibatnya `revalidate = 60` yang sudah ada tidak pernah berlaku. Saat jumlah projek bertambah, animasi kartu bertahap dan gambar tanpa placeholder akan membuat halaman terasa makin lambat, jadi masalah ini perlu dibereskan sekarang, selagi kontennya masih sedikit.

## What Changes

- **Cache hasil render halaman (ISR) di Cloudflare.** Hasil render disimpan di R2 sebagai incremental cache OpenNext, dengan revalidasi berbasis waktu (stale-while-revalidate). Pengunjung langsung menerima versi tersimpan, lalu halaman dirender ulang di latar belakang setelah jendela revalidate habis. Tidak ada webhook Sanity atau revalidasi on-demand: projek baru boleh muncul beberapa menit setelah dipublikasikan.
- **`/work` dibuat statis.** Pilihan section (`?section=interface|visual|motion`) dibaca di sisi client, bukan di server, supaya halaman bisa di-cache. URL dengan `?section=` tetap membuka section yang benar.
- **Halaman lain ikut ter-cache.** Home (`/`) dan detail projek (`/project/[slug]`) yang sudah memakai `revalidate = 60` ikut memanfaatkan cache yang sama.
- **Feedback instan saat navigasi.** Ada skeleton loading untuk `/work` (dan halaman detail projek), supaya klik di navigasi langsung menampilkan kerangka halaman, termasuk pada request pertama setelah deploy saat cache masih kosong.
- **Grid projek terasa ringan walau isinya banyak.** Delay animasi kartu dibatasi supaya kartu ke-N tidak menunggu lama. Kartu menampilkan blur placeholder (LQIP dari metadata Sanity) sebelum gambarnya siap. Ukuran thumbnail disesuaikan dengan ukuran tampil kartu.
- **Aset cover lebih kecil.** Gambar cover collage di `public/projects/*` (saat ini ~4.5 MB PNG untuk Interface saja) dikonversi ke format modern yang jauh lebih kecil, tanpa perubahan tampilan.

Tidak ada perubahan **BREAKING** pada URL atau konten.

## Capabilities

### New Capabilities

- `page-caching`: Bagaimana halaman berbasis konten Sanity disajikan dari cache dan seberapa cepat konten baru muncul (jendela kesegaran, perilaku saat cache kosong, halaman mana yang tercakup).
- `loading-experience`: Apa yang dilihat pengunjung saat halaman dan daftar projek sedang dimuat: skeleton saat navigasi, munculnya kartu projek, placeholder gambar, dan bobot aset cover.

### Modified Capabilities

<!-- Belum ada spec di openspec/specs/. -->

## Impact

- **Kode:** `app/work/page.tsx`, `app/work/WorkClient.tsx`, `app/page.tsx`, `app/project/[slug]/page.tsx`, file `loading.tsx` baru, `components/sections/{Interface,Visual,Motion}Section.tsx`, `components/ui/WorkProjectCard.tsx`, `components/ui/CoverCollage.tsx`, serta query GROQ yang perlu mengambil metadata LQIP.
- **Konfigurasi deploy:** `open-next.config.ts` (incremental cache + queue revalidasi) dan `wrangler.jsonc` (binding R2, dan Durable Object kalau pakai DO queue).
- **Infrastruktur:** satu bucket R2 baru di akun Cloudflare, dibuat manual oleh pemilik. Tidak perlu D1 atau tag cache.
- **Aset:** file gambar di `public/projects/` diganti versi terkompresi, dan referensinya di section diperbarui.
- **Dokumentasi:** CLAUDE.md masih menyebut deploy di Vercel, padahal deploy-nya sudah di Cloudflare Workers via OpenNext. Perlu disesuaikan.
- **Dependency:** tidak ada dependency runtime baru. Tool konversi gambar hanya dipakai sekali saat pengerjaan.
