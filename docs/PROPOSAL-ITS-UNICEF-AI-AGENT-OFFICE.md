# Proposal Pilot — AI Agent Office SMAN 1 Sooko
## Bahan diskusi untuk ITS × UNICEF Digital Skills Programme
Status: proposal dan prototipe awal untuk ditinjau; belum merupakan program yang disetujui ITS/UNICEF.

## Ringkasan eksekutif
AI Agent Office adalah demonstrator tata kelola dan otomasi kerja sekolah. Gagasan jangka panjangnya adalah Dewan Asisten Sooko: sejumlah agen digital membantu warga sekolah mengidentifikasi kebutuhan, mengumpulkan informasi yang diizinkan, menyusun analisis/draf, dan menyiapkan tindak lanjut. Keputusan, validasi, dan tindakan berdampak tetap berada pada manusia yang berwenang.

Implementasi pertama dibatasi pada audit read-only portal PINTUKU. Dashboard menampilkan 12 peran agen dengan enam jenjang organisasi. Engine saat ini menggunakan pemeriksaan otomatis berbasis aturan terhadap halaman publik dan source code publik; belum menggunakan 12 LLM independen. Temuan merupakan sinyal untuk diverifikasi, bukan bukti pasti kerentanan.

## Konteks dan masalah yang hendak diuji
Program Digital Skills di SMAN 1 Sooko melibatkan 30 peserta didik dan satu trainer. Salah satu tantangan pembelajaran yang ingin dijawab adalah kecenderungan bertahan pada zona nyaman: peserta dapat menggunakan teknologi, tetapi belum tentu terbiasa mengubah persoalan nyata menjadi pertanyaan, bukti, prototipe, pengujian, dan perbaikan.

Ini adalah hipotesis masalah yang harus divalidasi melalui baseline, wawancara, observasi, dan refleksi peserta; bukan klaim bahwa semua siswa atau guru memiliki masalah yang sama.

Di sisi operasional sekolah, layanan digital bertambah dan perlu dipantau dari sisi kualitas, keamanan, aksesibilitas, dokumentasi, serta keandalan. Audit manual yang tidak terstruktur dapat menyulitkan pemantauan berkala. Pilot menggunakan PINTUKU sebagai objek pembelajaran dan demonstrasi, bukan untuk mengakses data pribadi.

## Tujuan pilot
1. Mengembangkan kemampuan peserta untuk mengidentifikasi masalah, memeriksa bukti, merancang solusi, menguji, dan merefleksikan hasil.
2. Mendemonstrasikan orkestrasi pemeriksaan digital yang dapat diulang dan transparan.
3. Menghasilkan laporan temuan yang dapat ditindaklanjuti oleh pengelola sistem setelah verifikasi.
4. Menetapkan tata kelola penggunaan AI: least privilege, minimisasi data, human-in-the-loop, jejak audit, dan batas tindakan.
5. Menilai kelayakan pengembangan bertahap menuju Dewan Asisten Sooko.

## Ruang lingkup dan batasan
### Termasuk pada prototipe
- Dashboard kantor 12 agen pixel-art.
- Pemeriksaan halaman publik PINTUKU dan source code publik repository Kelulusan.
- Pemeriksaan indikator antarmuka, route, identitas/RBAC, privasi, keamanan, dependensi, aksesibilitas, performa, API, QA, dan dokumentasi.
- Penyimpanan ringkasan siklus audit dan temuan di Cloudflare D1.
- Pemicu manual dan jadwal terencana setiap 30 menit.
- Bukti terbatas, rekomendasi, dan status agen.

### Tidak termasuk
- Login ke akun PINTUKU atau mengakses API/data privat.
- Membaca data pribadi siswa, guru, orang tua, atau transaksi.
- Mengubah data, repository, konfigurasi, atau deployment PINTUKU.
- Memperbaiki temuan secara otomatis.
- Mengklaim 12 agen adalah 12 model AI generatif independen.
- Mengambil keputusan yang berdampak pada individu.

## Struktur 12 peran dan garis komando
1. **Operator / Staf:** UI Audit Operator; Route & API Operator.
2. **Senior Staff / Officer / Specialist:** Identity & RBAC Specialist; Privacy & Compliance Officer; Security Specialist; Accessibility Specialist.
3. **Supervisor / Team Leader:** QA & Supply Chain Team Leader; Audit Reporting Supervisor.
4. **Manager:** Engineering Manager; Security & Reliability Manager.
5. **General Manager / Head:** Head of Audit Operations.
6. **C-Level:** Chief Audit Executive.

Struktur ini merupakan simulasi organisasi internal kantor audit. Chief Audit Executive bukan dewan komisaris atau pemegang saham dan tidak menggantikan tata kelola sekolah.

## Metode pembelajaran Digital Skills
Alur pembelajaran:
1. Empathize: dengarkan pengalaman pengguna dan petakan kebutuhan.
2. Define: rumuskan masalah secara spesifik dan dapat diuji.
3. Ideate: bandingkan beberapa alternatif solusi.
4. Prototype: buat prototipe sederhana, termasuk UI dengan bantuan AI.
5. Test: uji dengan pengguna/skenario yang aman.
6. Reflect & improve: dokumentasikan bukti, umpan balik, dan iterasi.

Peserta tidak hanya menjadi pengguna AI. Mereka berlatih mengarahkan AI, menguji hasil, mengidentifikasi kesalahan, menjaga data, dan mempertanggungjawabkan keputusan.

## Rencana pilot indikatif — Desember 2026 sampai Juli 2027
- **Des 2026 — Discovery & baseline:** pemetaan masalah, wawancara, inventaris proses, baseline kompetensi, persetujuan ruang lingkup dan tata kelola.
- **Jan 2027 — Problem framing:** pilih satu use case prioritas, susun journey pengguna, definisikan indikator keberhasilan dan risiko.
- **Feb 2027 — Prototype:** desain alur, UI, peran agen, data yang boleh digunakan, dan simulasi.
- **Mar 2027 — Build & test terbatas:** uji dengan data dummy/publik; dokumentasikan bug, bias, false positive, dan usability.
- **Apr 2027 — Controlled pilot:** uji pada kelompok kecil dan use case terbatas setelah izin pemilik proses.
- **Mei 2027 — Evaluation:** ukur manfaat, kualitas hasil, keamanan, beban kerja, dan pengalaman pengguna.
- **Jun 2027 — Iteration & handover:** perbaiki desain, dokumentasi, SOP, pelatihan, dan rencana pemeliharaan.
- **Jul 2027 — Showcase & decision gate:** presentasikan bukti, pelajaran, biaya operasional, dan rekomendasi lanjut/berhenti/perluas.

Jadwal ini merupakan rancangan untuk dibahas bersama, bukan kalender resmi yang telah disetujui penyelenggara.

## Indikator keberhasilan yang diusulkan
Baseline dikumpulkan pada tahap discovery. Target angka final ditetapkan bersama ITS, UNICEF, sekolah, dan peserta setelah baseline; jangan mengklaim dampak sebelum pengukuran.
- Kompetensi: perubahan skor rubrik problem framing, literasi data, prompting, prototyping, testing, dan refleksi.
- Portofolio: jumlah prototipe yang diuji pengguna dan memiliki catatan iterasi.
- Kualitas audit: proporsi temuan yang dapat direproduksi dan diverifikasi reviewer manusia.
- Keandalan: keberhasilan siklus terjadwal, durasi audit, dan tingkat kegagalan.
- Keamanan: tidak ada akses ke data privat pada fase read-only; semua perluasan akses melewati persetujuan.
- Adopsi: umpan balik pengguna dan tugas yang benar-benar terbantu, bukan sekadar jumlah agen/fitur.

## Tata kelola dan perlindungan
- Least privilege dan read-only sebagai default.
- Data minimization: jangan masukkan data pribadi ke prompt atau bukti audit.
- Human-in-the-loop: agen mengusulkan; manusia berwenang memutuskan.
- Transparansi: labeli output otomatis, keterbatasan, sumber, dan waktu pemeriksaan.
- Audit trail: catat pemicu, waktu, hasil, dan reviewer tanpa menyimpan payload sensitif.
- Security review sebelum integrasi autentikasi, data privat, notifikasi, atau tindakan tulis.
- Persetujuan pemilik sistem dan sekolah sebelum setiap perluasan cakupan.
- Rencana respons insiden dan mekanisme penghentian.

## Arsitektur prototipe saat ini
- Frontend: Astro static page di repository portofolio.
- Runtime: Cloudflare Worker.
- Persistence: Cloudflare D1.
- Schedule: Cron setiap 30 menit.
- Inputs: HTTP GET ke portal publik dan GitHub API/raw source publik.
- Outputs: ringkasan run, status 12 agen, dan findings.
- PINTUKU tetap berada di repository dan sistemnya sendiri; prototipe audit tidak menulis ke sana.

## Operasional harian dan insight KPI publik
Sebagai demonstrator, AI Agent Office menjalankan empat shift simulasi terjadwal setiap hari pukul 07.00, 10.00, 13.00, dan 16.00 WIB. Dua belas peran operasional dibagi menjadi tiga agent per shift, dengan status dan catatan aktivitas yang disimpan di Cloudflare D1.

Sumber insight tahap awal dibatasi pada endpoint agregat publik Kesiswaan PINTUKU (`/api/kesiswaan?op=dashboard&periode=tahun`). Worker hanya menyimpan allowlist angka KPI, tren bulanan, komposisi kategori, dan agregat tingkat kelas X/XI/XII. Daftar kejadian terbaru, rincian kelas, identitas, NIS, serta data privat tidak disimpan. Bila endpoint mengembalikan mode DEMO, dashboard menandainya secara eksplisit dan insight tidak boleh diklaim sebagai kondisi sekolah aktual.

Insight dihitung dengan aturan deterministik untuk membantu membaca perubahan bulanan, cakupan agregat, komposisi kategori, dan kesegaran data. Ini merupakan simulasi alur kerja agent, bukan 12 LLM independen, bukan sistem prediksi siswa, dan bukan mesin keputusan disiplin. Seluruh interpretasi dan tindak lanjut tetap memerlukan verifikasi manusia.

## Risiko dan mitigasi
- False positive/false negative: verifikasi manual, uji dengan kasus pembanding, dan label confidence.
- Akses tidak sah ke dashboard: URL tersembunyi bukan kontrol keamanan; pasang Cloudflare Access sebelum demo sensitif atau penggunaan rutin.
- Kebocoran data: jangan mengakses data privat; minimalkan bukti; redaksi secret.
- Automation bias: manusia memutuskan; tampilkan keterbatasan.
- Ketergantungan penyedia: dokumentasikan arsitektur, biaya, dan rencana keluar.
- Scope creep: setiap use case baru harus melalui penilaian manfaat, risiko, izin, dan kesiapan.

## Permintaan dukungan untuk diskusi dengan ITS × UNICEF
1. Pendampingan metodologi design thinking, evaluasi kompetensi, dan validasi dampak belajar.
2. Review arsitektur, keamanan, privasi, dan tata kelola AI sebelum perluasan.
3. Mentoring teknis untuk pengembangan prototipe dan pengujian pengguna.
4. Masukan tentang indikator, instrumen baseline/endline, dan standar dokumentasi.
5. Penetapan mekanisme review bersama serta keputusan gate pilot.

## Alur demo 5 menit
1. Mulai dari masalah dan batasan read-only.
2. Tampilkan struktur 12 peran dan enam jenjang.
3. Jalankan satu audit manual pada sumber publik.
4. Tunjukkan status, bukti, rekomendasi, dan cara reviewer memvalidasi.
5. Tutup dengan pembelajaran peserta, metrik pilot, dan permintaan dukungan.

## Pernyataan status
Prototipe dashboard dan worker telah dibangun dan deployment Cloudflare berhasil. Database D1 membuktikan beberapa siklus cron telah selesai: salah satu siklus memeriksa portal dengan HTTP 200 dan menjalankan 12 agen, tetapi terdapat juga siklus gagal. Sampel audit sebelumnya mencatat empat temuan, termasuk satu indikator kredensial yang ternyata dipicu penyebutan marker private-key di komentar dokumentasi; pemindai telah dikalibrasi: marker private-key harus cocok sebagai header utuh, komentar diabaikan, dan deteksi assignment kredensial mencatat lokasi serta menyamarkan nilai. Patch engine dan dashboard status fallback sudah berhasil dibuild dan dideploy pada 22 Desember 2026. Dashboard kini menampilkan hasil sukses terakhir saat siklus terbaru gagal, disertai peringatan bahwa data bukan kondisi real-time. Audit ulang pasca-patch masih menunggu siklus berikutnya. Angka temuan dan skor lama tidak boleh dipakai sebagai hasil final presentasi. Tidak ada klaim bahwa AI generatif telah diintegrasikan.
