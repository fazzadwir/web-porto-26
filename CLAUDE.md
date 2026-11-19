# CLAUDE.md

Panduan untuk Claude saat bekerja di repo ini.

## Project

Portfolio personal Fazza Dwi Riandy (https://fazzadwr.site).
Next.js (App Router) + React + TypeScript, Tailwind CSS v4, Framer Motion, Sanity CMS, deploy di Cloudflare Workers via OpenNext (`@opennextjs/cloudflare`) dari branch `main`.

- Semua halaman di-prerender saat build dan disajikan read-only dari static assets Worker (`staticAssetsIncrementalCache` di `open-next.config.ts`). Tidak ada ISR/`revalidate`, R2, KV, atau Durable Object; konten Sanity baru muncul setelah rebuild.
- Rebuild otomatis saat publish: webhook Sanity memanggil deploy hook Workers Builds. Setup (sekali, di dashboard):
  1. Cloudflare dashboard > Workers & Pages > `web-portfolio` > Settings > Builds > Deploy Hooks: buat hook untuk branch `main`, salin URL-nya (URL ini rahasia, jangan di-commit).
  2. manage.sanity.io > project > API > Webhooks: buat webhook dengan URL = deploy hook, method `POST`, dataset `production`, filter `_type == "project"`, trigger Create/Update/Delete.
  3. Uji dengan publish perubahan kecil; build baru harus muncul di tab Deployments dan perubahan tampil setelah build selesai (~2-4 menit).
- Kalau Sanity error saat build, build sengaja gagal sehingga versi live tetap dipakai (data mock hanya untuk lokal tanpa project ID).
- Projek baru hanya punya halaman `/project/<slug>` setelah rebuild (`dynamicParams = false`); sebelum itu slug-nya 404.
- Gambar `next/image` tidak lewat optimizer `/_next/image` (di Workers tidak di-cache, ~1 detik per request). Loader custom `lib/image-loader.ts`: gambar Sanity lewat CDN Sanity (`w`, `q`, `auto=format`), gambar lokal di `public/` disajikan apa adanya, jadi kompres dulu (WebP) sebelum ditaruh di `public/`.

- CV yang bisa diunduh: `public/UIUX_FazzaDwi.pdf` (dirujuk di `components/sections/Hero.tsx` dan `components/ui/CanvasView.tsx`). Saat memperbarui CV, timpa file ini dengan nama yang sama.
- Ringkasan struktur codebase: `public/resume.txt`.

## Penamaan branch

Selalu beri nama branch sesuai konteks perubahan. Jangan pakai nama acak/otomatis seperti `claude/intelligent-heisenberg-xxxx`.
Jika sesi memberikan nama branch otomatis, buat branch baru dengan nama yang sesuai sebelum commit.

Format: `<tipe>/<deskripsi-singkat-kebab-case>`

| Tipe       | Kegunaan                              | Contoh                      |
|------------|---------------------------------------|-----------------------------|
| `feat/`    | Fitur atau section baru               | `feat/testimonial-section`  |
| `fix/`     | Perbaikan bug                         | `fix/hero-mobile-layout`    |
| `update/`  | Memperbarui konten/aset               | `update/cv`                 |
| `style/`   | Perubahan tampilan tanpa logika baru  | `style/footer-spacing`      |
| `refactor/`| Merapikan kode tanpa ubah perilaku    | `refactor/project-query`    |
| `docs/`    | Dokumentasi                           | `docs/add-claude-md`        |
| `chore/`   | Dependency, config, tooling           | `chore/upgrade-next`        |
