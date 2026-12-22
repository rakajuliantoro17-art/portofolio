# Portofolio Raka Aditya Juliantoro

Situs portofolio pribadi berbasis Astro dan Cloudflare Workers.

- **Beranda:** [raka-portfolio.rakajuliantoro17.workers.dev](https://raka-portfolio.rakajuliantoro17.workers.dev/)
- **GitHub:** [rakajuliantoro17-art](https://github.com/rakajuliantoro17-art)
- **Background:** `public/36d.jpg`

## Arah desain

Gunakan glassmorphism secara konsisten: panel transparan, blur yang terukur, garis tepi tipis, bayangan lembut, dan aksen cyan-violet. Pertahankan mode gelap dan terang. Transisi morph dan efek kilau digunakan secukupnya, tanpa mengganggu navigasi atau keterbacaan.

Semua halaman harus responsif untuk desktop, tablet, dan ponsel. Hormati pengaturan `prefers-reduced-motion` dan `prefers-reduced-transparency`.

## Teknologi

- Astro 5 dan TypeScript
- CSS native dan View Transitions API
- Cloudflare Workers dan Wrangler
- Font Manrope, DM Sans, dan JetBrains Mono

## Struktur utama

| Lokasi | Isi |
| --- | --- |
| `src/pages/` | Halaman dan rute situs |
| `src/layouts/SiteLayout.astro` | Navigasi, tema, metadata, dan elemen global |
| `src/styles/liquid-frame.css` | Gaya glassmorphism bersama |
| `src/styles/fonts.css` | Font lokal |
| `src/data/profile.ts` | Profil dan informasi biografi |
| `src/data/projects.ts` | Daftar proyek |
| `src/data/media.ts` | Foto dan video |
| `public/36d.jpg` | Background utama |
| `public/images/` | Foto profil, galeri, dan sampul proyek |

## Menjalankan proyek

Gunakan Node.js versi LTS.

```bash
npm install
npm run dev
```

## Pemeriksaan sebelum perubahan digabungkan

```bash
npm run check
npm run build
```

Pastikan pemeriksaan berhasil dan tinjau tampilan desktop, tablet, serta mobile. Periksa juga mode gelap/terang, navigasi keyboard, tautan, dan tampilan gambar.

## Pedoman konten dan kontribusi

1. Tulis informasi dengan bahasa yang lugas dan profesional.
2. Cantumkan hanya pengalaman, peran, tanggal, statistik, dan capaian yang memiliki dasar.
3. Simpan data profil, proyek, dan media pada folder `src/data/`.
4. Gunakan `SiteLayout.astro` dan kelas visual bersama agar tampilan konsisten.
5. Jadikan teks atau kartu sebagai tautan hanya jika ada tujuan yang jelas. Pastikan tautan internal menuju rute yang tersedia.
6. Simpan aset lokal pada `public/` dan gunakan alamat seperti `/36d.jpg`.
7. Jangan menaruh API key, token, kata sandi, atau data pribadi pada source frontend.
8. Pisahkan perubahan UI dari API, database, autentikasi, dan proses AI Office.

## Build dan deployment

Perubahan masuk melalui pull request. Setelah pemeriksaan dan peninjauan selesai, perubahan dapat digabungkan ke `main`. Deployment Cloudflare dijalankan sesuai konfigurasi proyek:

```bash
npx wrangler deploy
```
