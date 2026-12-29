# Blueprint Pengembangan & Maintenance Portofolio

> Dokumen kendali proyek. Berlaku untuk repository `rakajuliantoro17-art/portofolio`. Perubahan yang menyentuh AI Agent Office juga wajib mengikuti dokumen `AI-OFFICE-FRAMEWORK.md`.

## 1. Tujuan dan definisi selesai

Portofolio adalah identitas profesional digital yang menampilkan profil, biografi, pengalaman, karya, proyek, dokumentasi visual, dan kontribusi Digital Skills secara kredibel.

Setiap pekerjaan dinyatakan selesai hanya jika:
1. Tujuan dan kriteria penerimaan tertulis.
2. Tidak mengarang fakta, capaian, statistik, atau hubungan kelembagaan.
3. `npm run check` dan `npm run build` lulus.
4. Navigasi, tautan, aset, dan tampilan diuji pada desktop, tablet, dan ponsel.
5. Aksesibilitas dasar, mode tema, dan reduced-motion diperiksa.
6. Perubahan masuk ke `main` melalui PR yang tervalidasi.
7. Hasil produksi diverifikasi terpisah dari status GitHub.

## 2. Prinsip produk

- **Credibility first:** informasi faktual, terukur, dan dapat ditelusuri.
- **Content before decoration:** tipografi, hierarki, dan keterbacaan lebih penting daripada efek.
- **One design system:** seluruh halaman menggunakan token dan komponen visual bersama.
- **Responsive by design:** tidak ada layout desktop yang sekadar diperkecil ke mobile.
- **Progressive enhancement:** konten dan navigasi inti tetap bekerja tanpa animasi.
- **Privacy by default:** jangan tampilkan nomor pribadi, kredensial, data siswa, atau informasi internal.
- **Separation of concerns:** halaman publik tidak memuat logika AI Office atau rahasia runtime.

## 3. Arsitektur aplikasi

### 3.1 Stack yang ditetapkan
- Astro 5 + TypeScript.
- CSS native dan View Transitions API dengan fallback.
- Cloudflare Workers untuk runtime/deployment.
- Cloudflare D1 hanya untuk kebutuhan data server-side yang telah disetujui.
- Wrangler sebagai tool konfigurasi dan deployment.
- Node.js LTS; gunakan lockfile dan `npm ci` untuk reproduksibilitas.

Jangan menambah framework, state library, database, atau layanan baru tanpa alasan teknis, analisis biaya, dan rencana pemeliharaan.

### 3.2 Batas tanggung jawab folder

| Lokasi | Tanggung jawab |
| --- | --- |
| `src/pages/` | Route dan komposisi halaman |
| `src/layouts/SiteLayout.astro` | Metadata, navigasi, tema, elemen global |
| `src/components/` | Komponen UI reusable |
| `src/styles/` | Design token, typography, layout, motion |
| `src/data/profile.ts` | Data profil dan biografi |
| `src/data/projects.ts` | Data proyek dan status |
| `src/data/media.ts` | Referensi foto/video |
| `src/lib/` | Utilitas murni dan integrasi terkontrol |
| `src/worker.ts` | API server-side dan routing Worker |
| `migrations/` | Perubahan skema D1 berurutan |
| `docs/` | Blueprint, ADR, runbook, dan catatan teknis |
| `public/` | Aset statis yang boleh dipublikasikan |

Hindari menumpuk seluruh logika di satu halaman Astro atau satu file Worker. Pecah modul ketika ada batas domain yang jelas, bukan sekadar menambah jumlah file.

## 4. Peta pengalaman pengguna

### 4.1 Area publik
- Beranda: positioning profesional dan pengantar singkat.
- Biografi: perjalanan, peran, pendidikan/pengalaman yang terverifikasi.
- Proyek: masalah, kontribusi, teknologi, hasil, status, dan tautan bukti.
- Digital Skills: peran pelatihan, aktivitas, dan dokumentasi yang boleh dipublikasikan.
- Galeri: media dengan konteks dan teks alternatif.
- Kontak: kanal yang memang disetujui untuk publikasi.

AI Office tidak ditautkan dari navigasi publik atau halaman biografi. URL dan aksesnya dikelola secara privat.

### 4.2 Sistem navigasi
- Sidebar/dashboard hanya bila membantu orientasi dan tidak mengurangi ruang konten.
- Satu pola navigasi konsisten di seluruh halaman.
- Setiap tautan memiliki tujuan nyata; jangan tampilkan URL mentah bila label kontekstual lebih jelas.
- Status aktif, hover, focus, disabled, loading, empty, error, dan success harus dirancang.
- Tombol hero yang telah dihapus tidak ditambahkan kembali tanpa alasan UX yang tervalidasi.

## 5. Design system

### 5.1 Arah visual
Liquid glass/glassmorphism elegan, latar gelap/terang, aksen cyan-violet secukupnya, latar visual `public/36d.jpg` bila relevan. Efek blur, glow, morph, dan glitter tidak boleh mengurangi kontras atau performa.

### 5.2 Token wajib
Tetapkan token CSS terpusat untuk:
- warna latar, surface, teks primer/sekunder, border, aksen, status;
- tipografi, skala ukuran, line-height, dan letter spacing;
- radius, elevation, blur, spacing, dan lebar konten;
- breakpoint dan ukuran sidebar;
- durasi/easing transisi.

Jangan menambahkan warna atau ukuran ad hoc bila token yang sesuai sudah tersedia.

### 5.3 Tipografi dan keterbacaan
- Isi utama idealnya 15–16 px atau lebih pada layar normal.
- Body line-height sekitar 1.6–1.8.
- Metadata boleh lebih kecil, tetapi tetap terbaca dan tidak menjadi satu-satunya pembawa informasi.
- Batasi lebar paragraf panjang agar nyaman dipindai.
- Jangan menggunakan huruf tipis di atas latar bertekstur tanpa lapisan kontras.

### 5.4 Responsivitas
Uji minimal pada lebar 360, 390, 768, 1024, 1280, dan 1440 px.
- Mobile: navigasi tidak menutupi konten; target sentuh nyaman; tidak ada horizontal overflow.
- Tablet: sidebar dan grid menyesuaikan ruang, bukan hanya mengecil.
- Desktop: manfaatkan ruang tanpa membuat baris teks terlalu panjang.
- Uji orientasi portrait dan landscape bila layout bergantung pada tinggi viewport.

### 5.5 Aksesibilitas
- Struktur heading berurutan, landmark semantik, label input, alt text.
- Seluruh kontrol dapat digunakan dengan keyboard.
- Fokus terlihat jelas.
- Kontras teks dan kontrol memenuhi WCAG 2.2 AA sebagai target.
- Hormati `prefers-reduced-motion` dan `prefers-reduced-transparency`.
- Jangan menyampaikan status hanya melalui warna.

## 6. Arsitektur konten dan data

- Data profil/proyek/media disimpan terpisah dari markup.
- Setiap proyek memiliki: nama, ringkasan masalah, peran, kontribusi, stack, status, tanggal yang terverifikasi, bukti, dan batas klaim.
- Gunakan status eksplisit: `concept`, `in-progress`, `pilot`, `production`, `archived`.
- Bedakan demonstrasi, simulasi, prototipe, pilot, dan layanan produksi.
- Jangan mempublikasikan screenshot yang memuat data privat atau token.
- Link eksternal menggunakan `rel="noreferrer"`/kebijakan yang sesuai.

## 7. Engineering workflow

### 7.1 Alur perubahan
1. Buat issue/brief singkat: masalah, tujuan, ruang lingkup, risiko, acceptance criteria.
2. Buat branch dari `main` terbaru: `feat/`, `fix/`, `docs/`, atau `chore/`.
3. Satu branch mengerjakan satu tema perubahan.
4. Implementasikan dengan perubahan sekecil mungkin.
5. Jalankan check dan build.
6. Lakukan QA visual dan fungsional.
7. Buka PR dengan ringkasan, screenshot bila UI berubah, hasil tes, risiko, dan rencana rollback.
8. Merge hanya setelah CI sukses, diff ditinjau, dan tidak ada konflik yang belum dipahami.
9. Verifikasi hasil setelah merge; deployment adalah tahap terpisah.

### 7.2 Standar commit
Gunakan Conventional Commits:
- `feat:` fitur baru
- `fix:` perbaikan bug
- `docs:` dokumentasi
- `refactor:` restrukturisasi tanpa perubahan perilaku
- `style:` presentasi/format
- `test:` pengujian
- `chore:` tooling dan pemeliharaan

### 7.3 Branch governance
- `main` adalah sumber kebenaran.
- Jangan force-push ke `main`.
- Jangan menggabungkan branch yang divergen hanya karena masih ada commit di dalamnya.
- Branch tertinggal tanpa commit unik ditutup/diarsipkan setelah diverifikasi.
- Branch dengan perubahan unik harus direbase/cherry-pick secara selektif ke branch integrasi baru; tinjau konflik dan asal perubahan.
- PR draft bukan izin merge.
- Perubahan schema, auth, secrets, cron, AI provider, atau akses data memerlukan review risiko khusus.

## 8. Quality gates

| Gate | Kriteria minimum |
| --- | --- |
| Type/content | `npm run check` lulus |
| Build | `npm run build` lulus |
| Link | Tidak ada internal link rusak |
| Visual | Desktop, tablet, mobile lulus |
| Interaction | Semua tombol, menu, form, dan state diuji |
| Accessibility | Keyboard, focus, contrast, alt, reduced-motion |
| Performance | Gambar optimal, tidak ada script/animasi tak perlu |
| Privacy | Tidak ada secret atau data pribadi di bundle publik |
| Security | API server-side, input divalidasi, error tidak bocorkan detail |
| Release | PR, CI, merge SHA, dan verifikasi pascarilis tercatat |

Target performa: Core Web Vitals kategori baik pada perangkat/ jaringan representatif. Catat baseline sebelum menetapkan angka target yang lebih ketat.

## 9. Security dan privacy

- Tidak ada API key di browser, source map publik, atau repository.
- Rahasia disimpan sebagai Worker secrets, tidak dalam `wrangler.jsonc`.
- Validasi input dan batasi metode/route API.
- Terapkan rate limit untuk endpoint yang dapat memicu pekerjaan.
- Gunakan autentikasi/Cloudflare Access untuk area privat. `noindex` bukan kontrol akses.
- Log tidak menyimpan token, payload sensitif, atau identitas pengguna yang tidak diperlukan.
- PINTUKU dikecualikan dari perubahan. Referensi publik hanya boleh dibaca secara agregat dan read-only oleh AI Office sesuai framework terpisah.

## 10. Maintenance cadence

| Frekuensi | Aktivitas |
| --- | --- |
| Setiap PR | Check, build, review diff, QA sesuai dampak |
| Mingguan | Periksa issue, broken links, error runtime, dependensi |
| Bulanan | Audit akses, secrets, dependency updates, performa, backup/restore |
| Setiap perubahan besar | ADR, migration plan, test plan, rollback plan |
| Setiap rilis | Catat commit, perubahan, hasil verifikasi, dan status deployment |

## 11. Observability dan incident response

Catat error runtime, status endpoint, durasi, kegagalan cron, dan versi rilis tanpa data sensitif. Untuk insiden:
1. hentikan pemicu yang berisiko;
2. klasifikasikan dampak dan data yang terlibat;
3. rollback ke versi stabil bila perlu;
4. dokumentasikan akar masalah;
5. tambahkan regression test;
6. rilis ulang setelah validasi.

## 12. Definition of Done

Fitur tidak dianggap selesai hanya karena tampil atau berhasil di-commit. Harus lolos kriteria produk, teknis, UX, keamanan, dokumentasi, dan verifikasi pascarilis. Status `merged`, `deployed`, dan `verified` dicatat sebagai tiga keadaan berbeda.

## 13. Keputusan yang tidak boleh berubah tanpa ADR

- Portofolio publik dan AI Office privat adalah dua zona kepercayaan berbeda.
- Main adalah baseline yang selalu dapat dibangun.
- Perubahan dilakukan melalui branch dan PR.
- Tidak ada penulisan balik ke sistem sekolah eksternal.
- Tidak ada klaim AI/LLM aktif ketika yang berjalan hanya rule-based atau simulasi.
- Akses privat wajib dilindungi autentikasi, bukan sekadar URL tersembunyi/noindex.
