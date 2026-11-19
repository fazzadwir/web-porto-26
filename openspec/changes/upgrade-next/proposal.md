# Proposal

## Why

Next.js 16.4.2 yang terpasang terkena dua advisory tingkat moderate: GHSA-mfr8-8qww-v76h dan GHSA-vc7v-qv4w-wrv8. Keduanya kebocoran cache lewat fungsi `'use cache'`, berlaku untuk rentang `>=16.2.0 <=16.4.4`. Situs ini tidak memakai `'use cache'` maupun `unstable_cache`, jadi tidak ada data yang bocor. Masalah praktisnya: CLI `next` sekarang menghentikan `next build` dan `next dev` di run pertama karena advisory ini, sehingga build lokal dan verifikasi selalu perlu diulang. Versi perbaikannya, 16.4.6, sudah dirilis sebagai `latest`.

## What Changes

- `next` dan `eslint-config-next` naik dari 16.4.2 ke 16.4.6 (patch release di minor yang sama).
- `@opennextjs/cloudflare` naik dari 1.20.13 ke 1.20.17. Versi ini meminta `next >=16.4.5`, jadi keduanya harus naik bersamaan.
- `npm audit fix` **tanpa** `--force` dijalankan untuk dependency transitif yang punya perbaikan non-breaking (misalnya `postcss`, `undici`, `picomatch`, `brace-expansion`).
- Advisory yang hanya bisa diperbaiki dengan downgrade besar (misalnya saran `npm audit` ke `@opennextjs/cloudflare@0.3.0` atau `sanity@5.14.1`) **tidak** diterapkan dan dicatat sebagai sisa risiko.
- Tidak ada perubahan perilaku situs, URL, maupun konten.

## Capabilities

### New Capabilities

<!-- Tidak ada: upgrade dependency tanpa perubahan perilaku. -->

### Modified Capabilities

<!-- Tidak ada. Change ini memakai `skip_specs: true`. -->

## Impact

- **Dependency:** `package.json` dan `package-lock.json`.
- **Build & deploy:** Next.js, OpenNext, dan Worker dibangun ulang. Cache halaman di R2 (dari change `improve-page-loading`) tetap kompatibel, dan diisi ulang otomatis saat deploy.
- **Ketergantungan antar-change:** branch `chore/upgrade-next` dibuat dari `loading-improvement`, karena setup OpenSpec dan konfigurasi cache R2 baru ada di sana. Branch ini sebaiknya di-merge setelah `loading-improvement`.
- **Kode aplikasi:** tidak diharapkan berubah. Kalau ada deprecation baru, ditangani di tugas verifikasi.
