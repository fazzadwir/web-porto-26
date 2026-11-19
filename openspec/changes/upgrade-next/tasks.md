# Tasks

## 1. Upgrade Next.js dan OpenNext

- [ ] 1.1 Jalankan `npm install next@16.4.6 eslint-config-next@16.4.6 @opennextjs/cloudflare@1.20.17` dalam satu perintah, lalu commit `package.json` dan `package-lock.json`. Verifikasi: `npm ls next eslint-config-next @opennextjs/cloudflare` menampilkan versi target tanpa peer dependency error, dan `npm audit --omit=dev` tidak lagi menampilkan GHSA-mfr8-8qww-v76h maupun GHSA-vc7v-qv4w-wrv8.
- [ ] 1.2 Jalankan `npx tsc --noEmit` dan `npx next build` sekali saja (tanpa mengulang). Verifikasi: build sukses di run pertama tanpa peringatan advisory, dan tabel route sama dengan sebelum upgrade (`/`, `/work`, `/contact`, `/experience`, `/toolkit` bertanda `○`; `/project/[slug]` bertanda `●`).

## 2. Advisory transitif

- [ ] 2.1 Catat jumlah temuan `npm audit` sebelum perbaikan, jalankan `npm audit fix` (tanpa `--force`), lalu commit terpisah. Verifikasi: jumlah temuan turun dan `npm run lint` tidak menambah masalah baru dibanding sebelum perbaikan.
- [ ] 2.2 Tulis daftar advisory yang tersisa beserta alasan tidak diperbaiki (misalnya butuh `--force` atau downgrade Sanity/OpenNext) di deskripsi PR. Verifikasi: setiap paket berstatus high yang tersisa di `npm audit` punya satu baris penjelasan.

## 3. Verifikasi integrasi

- [ ] 3.1 Jalankan `npm run preview`, lalu request `/`, `/work`, `/project/myfit-app`, dan `/contact` dua kali dengan `curl -I`; ulangi `/work` setelah menunggu lebih dari 60 detik. Verifikasi: request kedua bernilai `x-opennext-cache: HIT`, dan setelah 60 detik muncul `STALE` lalu `HIT`.
- [ ] 3.2 Buka `/`, `/work?section=visual`, dan satu halaman projek di browser (Playwright, viewport desktop dan mobile). Verifikasi: tidak ada error di console, section Visual tampil, dan indikator pending kartu masih muncul saat klik.

## Workflow follow-up

- Merge setelah `loading-improvement` masuk ke `main`.
- Arsipkan change setelah review selesai.
