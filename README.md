# Raka Aditya Juliantoro — Personal Portfolio

Portofolio personal berbasis **Astro 5** dan **Cloudflare Workers**. Situs ini mendokumentasikan profil, perjalanan, proyek, program Digital Skills, galeri, serta kanal kolaborasi.

## Prinsip desain

Gunakan sistem **Glassmorphism** yang terinspirasi antarmuka iOS modern. Ini adalah arah visual proyek, bukan klaim afiliasi atau penggunaan komponen resmi Apple.

- **Background utama:** `public/36d.jpg`, diakses melalui `/36d.jpg`.
- **Surface:** panel kaca transparan, blur dan saturasi terukur, garis highlight tipis, bayangan lembut.
- **Warna:** dark/light mode dengan aksen cyan, blue, dan violet.
- **Motion:** transisi halaman morph, kilau singkat saat perpindahan, dan animasi mikro yang tidak mengganggu.
- **Aksesibilitas:** hormati `prefers-reduced-motion` dan `prefers-reduced-transparency`; konten tetap terbaca tanpa efek.
- **Responsif:** desktop, tablet, dan mobile; navigasi serta konten tidak boleh menyebabkan overflow horizontal.

Jangan menambahkan gaya visual baru yang bertentangan dengan sistem ini tanpa alasan UX yang jelas.

## Teknologi

- Astro 5 + TypeScript
- CSS native dan View Transitions API dengan fallback
- Cloudflare Workers + Wrangler
- Fontsource: Manrope, DM Sans, dan JetBrains Mono

## Menjalankan secara lokal

Persyaratan: Node.js versi LTS dan npm.

```bash
npm install
npm run dev
```

## Pemeriksaan dan build

Jalankan sebelum setiap pull request:

```bash
npm run check
npm run build
```

Jangan menyatakan build atau QA lulus sebelum perintah tersebut benar-benar dijalankan dan hasilnya diperiksa.

## Struktur proyek

| Lokasi | Tanggung jawab |
| --- | --- |
| `src/pages/` | Halaman dan route Astro |
| `src/layouts/SiteLayout.astro` | Shell global, navigasi, metadata, tema, dan transisi lintas halaman |
| `src/styles/liquid-frame.css` | Token dan sistem visual glassmorphism bersama |
| `src/styles/fonts.css` | Definisi font lokal |
| `src/data/profile.ts` | Biografi, peran, fokus, perjalanan, dan kontak |
| `src/data/projects.ts` | Katalog proyek |
| `src/data/media.ts` | Data video dan media |
| `public/36d.jpg` | Background utama |
| `public/images/` | Foto profil dan aset galeri |
| `wrangler.toml` | Konfigurasi Cloudflare Worker |

## Aturan kontribusi dan konsistensi

1. **Satu sumber data.** Konten profil, proyek, dan media dikelola di `src/data/`; hindari duplikasi data langsung di markup.
2. **Gunakan layout bersama.** Halaman publik memakai `SiteLayout.astro`, kecuali route aplikasi yang memang memerlukan shell khusus.
3. **Gunakan kelas visual bersama.** Prioritaskan `.glass`, token CSS, dan komponen yang sudah ada; hindari inline style untuk warna, blur, radius, atau bayangan baru.
4. **Aset lokal.** Letakkan gambar di `public/`; gunakan path absolut dari root situs seperti `/36d.jpg`. Optimalkan ukuran dan format sebelum menambah aset.
5. **Transisi tidak boleh menghambat.** Selalu sediakan fallback tanpa View Transitions API dan hormati preferensi reduced motion/transparency.
6. **Responsif dan aksesibel.** Uji lebar 360–390 px, tablet sekitar 768 px, dan desktop 1280 px atau lebih. Periksa fokus keyboard, label tombol, kontras, dan overflow.
7. **Keamanan.** Jangan menaruh token, API key, kredensial, data pribadi, atau konfigurasi rahasia di source frontend maupun README.
8. **Perubahan terisolasi.** Hindari mengubah API, D1, cron, autentikasi, atau engine AI Office saat mengerjakan tampilan portofolio kecuali memang menjadi ruang lingkup PR.

## Alur pull request

- Buat branch khusus sesuai lingkup perubahan.
- Sertakan ringkasan perubahan, risiko, dan bukti pemeriksaan.
- Pastikan `npm run check` dan `npm run build` berhasil.
- Periksa tampilan desktop, tablet, dan mobile serta mode gelap/terang.
- Jangan merge atau deploy produksi sebelum validasi selesai dan persetujuan diberikan.

## Cloudflare deployment

Deploy dari root repository setelah pemeriksaan dan persetujuan:

```bash
npx wrangler deploy
```

## Akurasi konten

Jangan mengarang tanggal, sertifikasi, riwayat pendidikan, penghargaan, statistik, atau capaian. Cantumkan hanya informasi yang memiliki dasar dan dokumentasi yang dapat diverifikasi.
