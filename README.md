# Raka Aditya Juliantoro — Personal Portfolio

Website portofolio dan biografi personal berbasis Astro, dirancang dengan visual Liquid Glass elegan dan aksen neon yang terukur.

## Menjalankan lokal
```bash
npm install
npm run dev
```

## Build
```bash
npm run check
npm run build
```

## Deploy Cloudflare Workers
Dari root repository:
```bash
npx wrangler deploy
```

## Struktur konten
- `src/data/profile.ts`: identitas, biografi, perjalanan, fokus, dan kontak.
- `src/data/projects.ts`: katalog proyek dan dokumentasi.
- `src/data/media.ts`: foto, galeri, dan video YouTube.
- `src/pages/index.astro`: halaman utama; komponen visual disusun modular.

## Menambah konten
Edit file data terkait. Foto dapat ditempatkan pada `public/images/`; video YouTube ditambahkan sebagai ID video pada `src/data/media.ts`; proyek baru ditambahkan pada `src/data/projects.ts`.

## Catatan
Informasi yang belum diverifikasi (tanggal rinci, riwayat pendidikan formal, sertifikasi, penghargaan, kontak publik, dan capaian program) sengaja tidak dikarang. Lengkapi setelah data dan dokumentasi tersedia.
