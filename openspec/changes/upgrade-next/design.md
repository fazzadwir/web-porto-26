# Design

## Context

Lihat proposal.md (Why). Kondisi saat ini (19 Nov 2026):

| Paket | Terpasang | Target | Catatan |
|---|---|---|---|
| `next` | 16.4.2 | 16.4.6 (`latest`) | perbaikan advisory ada di ≥ 16.4.5 |
| `eslint-config-next` | 16.4.2 | 16.4.6 | disamakan dengan `next` |
| `@opennextjs/cloudflare` | 1.20.13 | 1.20.17 | peer `next >=16.4.5`; peer `wrangler ^4.148.0` (terpasang 4.151.3) |
| `wrangler` | 4.151.3 | tetap | sudah memenuhi peer OpenNext |

`npm audit` saat ini melaporkan 30 masalah (24 moderate, 6 high) sebelum `npm audit fix`. Mayoritas berada di tooling build atau CLI Sanity. Untuk sebagian, `npm audit` menyarankan "perbaikan" berupa downgrade besar (`@opennextjs/cloudflare@0.3.0`, `sanity@5.14.1`) yang jelas salah arah.

## Goals / Non-Goals

**Goals:**
- Lepas dari advisory Next.js, supaya `next build` dan `next dev` tidak lagi berhenti di run pertama.
- Menjaga OpenNext tetap kompatibel dengan versi Next yang baru.
- Mengurangi advisory transitif yang bisa diperbaiki tanpa breaking change.

**Non-Goals:**
- Upgrade minor atau major lain (React, Sanity, Tailwind, Framer Motion).
- Membereskan semua temuan `npm audit`.
- Memperbaiki 34 masalah lint lama (dicatat di change `improve-page-loading`).

## Decisions

### 1. Patch upgrade di minor yang sama (16.4.x)
Target 16.4.6, bukan canary 16.5. Ini patch release dengan risiko API berubah paling kecil, dan sudah memuat perbaikan kedua advisory.

### 2. `next` dan `@opennextjs/cloudflare` naik dalam satu commit
OpenNext 1.20.17 menolak `next < 16.4.5`, sedangkan OpenNext 1.20.13 cukup lama dibanding Next 16.4.6. Keduanya dipasang dengan satu perintah `npm install`, supaya lockfile tidak pernah berada di kombinasi yang tidak didukung.

### 3. `npm audit fix` tanpa `--force`
Hanya perbaikan yang masih dalam rentang semver yang sudah dideklarasikan. `--force` ditolak karena akan menurunkan OpenNext dan Sanity ke versi lama yang tidak kompatibel. Sisa temuan dicatat di ringkasan PR beserta alasannya.

### 4. Verifikasi memakai pemeriksaan yang sama dengan `improve-page-loading`
Ukuran keberhasilannya: `next build` sukses di run pertama, tabel route tetap sama (tidak ada `ƒ`), `npm run preview` tetap mengisi R2 lokal dan menyajikan `x-opennext-cache: HIT`, dan halaman utama dicek di browser.

## Risks / Trade-offs

- **[Risiko] Patch Next mengubah perilaku ISR atau cache interception OpenNext.** → **Mitigasi:** ulangi uji stale-while-revalidate di Worker lokal (`STALE` lalu `HIT` setelah 60 detik).
- **[Risiko] `npm audit fix` ikut menaikkan paket build (postcss, esbuild, dll.) dan memecahkan build Cloudflare.** Riwayat repo pernah mengalami ini (`fix: restore Cloudflare build after the Sanity v6 upgrade`). → **Mitigasi:** `npm audit fix` jadi commit terpisah setelah upgrade Next, supaya mudah di-revert sendiri.
- **[Trade-off] Masih ada advisory tersisa** di dependency Sanity dan tooling. Diterima, karena perbaikannya butuh upgrade besar di luar scope.

## Migration Plan

1. Merge `loading-improvement` lebih dulu.
2. Rebase atau merge `chore/upgrade-next` ke `main` terbaru, lalu jalankan ulang verifikasi.
3. Deploy lewat Workers Builds seperti biasa. Tidak ada perubahan konfigurasi Cloudflare.

**Rollback:** revert commit upgrade (dan commit `npm audit fix` secara terpisah bila perlu), lalu deploy ulang.
