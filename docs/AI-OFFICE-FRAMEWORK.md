# AI Agent Office — Architecture & Operating Framework

> Dokumen ini mengatur AI Agent Office pada repository portofolio. Sistem ini adalah ruang operasi privat untuk audit, analisis data agregat yang diizinkan, dan dukungan keputusan manusia. Ia bukan sistem administrasi sekolah dan tidak memiliki otoritas mengambil keputusan.

## 1. Misi dan batas sistem

### Misi
Membangun ruang kerja 12 peran agen yang:
- memeriksa kondisi teknis dan indikator publik yang diizinkan;
- mengonsolidasikan bukti, status, dan rekomendasi;
- menjalankan simulasi aktivitas terjadwal secara transparan;
- membantu pemilik sistem memprioritaskan pekerjaan;
- menyediakan jalur peningkatan dari rule-based engine ke model AI multi-provider secara terkendali.

### Batas mutlak
1. PINTUKU tidak boleh diubah: tidak ada write, commit, deploy, konfigurasi, database mutation, atau automation ke PINTUKU.
2. Data PINTUKU yang boleh dibaca hanya endpoint publik agregat yang secara eksplisit diizinkan.
3. Jangan login, menembus autentikasi, mengakses endpoint privat, membaca identitas siswa/guru, daftar kejadian, kelas, NIS, atau data individual.
4. Jangan menyimpan payload mentah jika mengandung field di luar allowlist.
5. Tidak ada tindakan otomatis yang memengaruhi orang, layanan, atau sistem sekolah.
6. Semua temuan dan rekomendasi memerlukan verifikasi manusia.
7. Jangan menyebut rule-based task sebagai reasoning LLM atau 12 LLM otonom.

## 2. Model kapabilitas dan status

Tampilkan label yang jujur untuk setiap aktivitas:
- **RULE-BASED:** logika deterministik yang dijalankan kode.
- **SIMULATION:** aktivitas/shift yang merepresentasikan alur kerja, bukan agen AI otonom.
- **LLM-ASSISTED:** provider model benar-benar dipanggil dengan input yang diizinkan dan hasilnya tercatat.
- **HUMAN-VERIFIED:** hasil telah ditinjau manusia.
- **BLOCKED / WARNING / FAILED:** proses tidak dapat dijalankan atau bukti tidak memadai.

Dashboard wajib memperlihatkan provider aktif, model, waktu pemanggilan, status, sumber data, dan batas penggunaan. Jika tidak ada provider terhubung, tulis `RULE-BASED ENGINE`, bukan `AI ONLINE`.

## 3. Arsitektur target

```text
Private User
    |
Cloudflare Access / Authentication
    |
AI Office UI (/ai-office)
    |
Worker API Gateway
    |-- Authentication & Authorization
    |-- Rate limiting / request validation
    |-- Orchestrator & policy enforcement
    |-- Audit/event logging
    |
    +-- Deterministic services
    |     |-- Public KPI allowlist reader
    |     |-- Technical audit runner
    |     |-- Insight/rule engine
    |     |-- Schedule/shift engine
    |
    +-- Model Router (future, disabled until approved)
    |     |-- Gemini (primary)
    |     |-- Claude (prepared, inactive)
    |     |-- OpenAI (prepared, inactive)
    |
Cloudflare D1
    |-- public_kpi_snapshots
    |-- office_insights
    |-- office_activity
    |-- audit_runs / audit_findings
    |-- provider_usage / model_runs (future)
    |-- policy_events (future)
```

### Domain boundaries
- UI hanya menyajikan data dan mengirim perintah yang diizinkan.
- Worker menjadi satu-satunya boundary untuk akses database, secrets, provider, dan external fetch.
- Orchestrator mengatur urutan task, bukan memberi agen hak akses lebih tinggi.
- Policy layer memeriksa sumber, field, tujuan, batas data, dan jenis tindakan sebelum eksekusi.
- D1 menyimpan data minimum yang dibutuhkan; jangan menjadikannya arsip payload eksternal mentah.

## 4. Struktur 12 peran

| No. | Peran | Fungsi utama | Batas |
| --- | --- | --- | --- |
| 1 | UI Audit Operator | Struktur UI, metadata, navigasi | Tidak mengubah source eksternal |
| 2 | Route & API Operator | Inventarisasi route dan kontrak API publik | GET publik saja |
| 3 | Identity & RBAC Specialist | Review pola autentikasi/otorisasi dari bukti publik | Tidak mencoba bypass |
| 4 | Privacy & Compliance Officer | Audit minimisasi data dan pola paparan | Tidak membaca data pribadi |
| 5 | Security Specialist | Review konfigurasi dan indikator keamanan | Temuan perlu verifikasi manusia |
| 6 | Accessibility Specialist | Semantik, label, keyboard, kontras | Rekomendasi, bukan auto-fix eksternal |
| 7 | QA & Supply Chain Team Leader | Test, CI, dependency, manifest | Tidak mengubah dependency eksternal |
| 8 | Audit Reporting Supervisor | Konsolidasi bukti dan laporan | Tidak menaikkan tingkat kepastian tanpa bukti |
| 9 | Engineering Manager | Performa, reliability, arsitektur | Tidak melakukan deploy otomatis |
| 10 | Security & Reliability Manager | API, cache, transport, risiko | Tidak mengakses rahasia target |
| 11 | Head of Audit Operations | Prioritas, koordinasi, eskalasi | Tidak membuat keputusan sekolah |
| 12 | Chief Audit Executive | Ringkasan eksekutif dan rekomendasi | Otoritas simulasi internal; keputusan tetap pada manusia |

Hierarki adalah simulasi organisasi internal, bukan struktur organisasi resmi sekolah.

## 5. Data contract dan minimisasi

### 5.1 Sumber
Endpoint KPI publik yang disetujui saat ini:
`https://sookosip.vercel.app/api/kesiswaan?op=dashboard&periode=tahun`

Sumber hanya boleh digunakan selama tetap publik, stabil, dan sesuai izin. Jika berubah, mengembalikan error, atau mengandung data di luar kontrak, hentikan ingestion dan tandai `BLOCKED`.

### 5.2 Allowlist
Simpan hanya agregat yang disetujui:
- total indikator;
- jumlah siswa terlibat dan total siswa, jika tersedia sebagai agregat;
- total poin agregat;
- agregat bulan berjalan/sebelumnya;
- maksimal enam titik tren bulanan;
- total kategori;
- total tingkat/jenjang;
- periode, tanggal sumber, mode sumber, waktu pengambilan, URL sumber.

Jangan simpan nama, NIS, kelas, daftar kejadian, teks bebas, atau baris individual. Jangan menyimpan payload mentah. Validasi tipe angka, batas panjang string, jumlah array, dan rentang nilai.

### 5.3 Provenance
Setiap snapshot harus mencatat:
- source URL;
- captured_at;
- source_date;
- source_mode: `LIVE_AGGREGATE`, `DEMO`, `STALE`, atau `UNAVAILABLE`;
- versi schema/transformer;
- status validasi;
- checksum payload hasil normalisasi bila dibutuhkan.

Data `DEMO` tidak boleh ditampilkan sebagai fakta operasional sekolah. Data stale harus diberi label dan tidak dipakai untuk klaim terkini.

## 6. Data model D1

Tabel inti:
- `public_kpi_snapshots`: snapshot agregat hasil normalisasi.
- `office_insights`: insight deterministik, evidence terstruktur, rekomendasi, severity, timestamp, rule_version.
- `office_activity`: log task agen, jadwal, status, ringkasan, snapshot referensi.
- `audit_runs` dan `audit_findings`: hasil audit teknis yang terpisah dari KPI.
- `provider_usage` (future): provider/model, latency, token/cost metadata, status; jangan simpan prompt sensitif.
- `policy_events` (future): keputusan allow/deny, policy version, kategori tindakan, sumber.

Gunakan migration SQL berurutan, idempotent bila memungkinkan, dengan prosedur backup, preflight, dan rollback. Jangan membuat schema otomatis dari request UI pada desain final; migrasi harus menjadi bagian release terkontrol.

## 7. Orkestrasi dan siklus kerja

### 7.1 Empat shift target WIB
| Waktu | Shift | Fokus |
| --- | --- | --- |
| 07:00 | Morning KPI Pulse | Ketersediaan sumber, snapshot, data freshness |
| 10:00 | Privacy & Risk Review | Allowlist, minimisasi, indikasi risiko |
| 13:00 | Quality & Reliability Desk | Kualitas data, API, performa, konsistensi |
| 16:00 | Executive Insight Brief | Ringkasan, tren, batas interpretasi, tindak lanjut |

Empat shift adalah target rancangan. Konfigurasi runtime aktif harus diverifikasi sebelum dashboard menyatakan jadwal tersebut telah berjalan. Perbedaan konfigurasi lama dan rancangan baru tidak boleh disamarkan.

### 7.2 Idempotensi
- Satu shift memiliki kunci unik tanggal + slot.
- Retry tidak boleh menggandakan aktivitas atau snapshot.
- Simpan status `scheduled`, `running`, `completed`, `warning`, `failed`, `skipped`.
- Terapkan timeout, retry terbatas dengan backoff, dan dead-letter/error record.
- Jangan menjalankan dua proses untuk slot yang sama secara bersamaan.

### 7.3 Status proses
Setiap aktivitas memuat agent_key, task_key, scheduled_for, started_at, finished_at, state, source_snapshot_id, rule_version, summary, dan error_code yang aman.

## 8. Insight engine

Mulai dari aturan deterministik yang dapat diuji:
- perubahan antarbulan;
- komposisi kategori;
- rasio agregat dengan denominator jelas;
- kelengkapan data;
- kesegaran sumber;
- status demo/live;
- anomali teknis yang memiliki baseline.

Setiap insight wajib memiliki:
- pertanyaan yang dijawab;
- rumus/rule;
- evidence numerik dan periode;
- sumber;
- batas interpretasi;
- rekomendasi tindak lanjut;
- confidence/quality label.

Dilarang menyimpulkan sebab-akibat dari korelasi atau perubahan agregat. Nol catatan tidak berarti nol kejadian. Persentase wajib menyebut denominator dan periode.

## 9. Multi-provider model router — tahap berikutnya

### Urutan provider
1. Gemini: provider utama setelah integrasi dan pengujian disetujui.
2. Claude: adapter disiapkan, nonaktif sampai konfigurasi dan evaluasi lulus.
3. OpenAI: adapter disiapkan, nonaktif sampai konfigurasi dan evaluasi lulus.

### Kontrak router
Input: task type, policy context, allowed data, token/cost budget, timeout, model allowlist.
Output: structured result, provider/model, usage metadata, latency, status, refusal/error code.

Model tidak boleh:
- menerima data individual atau payload mentah target;
- mengakses jaringan atau tools secara bebas;
- menjalankan SQL, shell, Git push, deploy, atau tindakan eksternal;
- mengubah policy, secrets, atau konfigurasi;
- membuat klaim tanpa evidence.

### Mode operasi
- Default: deterministic/rule-based.
- LLM-optional: hanya untuk merangkum evidence agregat yang telah disanitasi.
- Fallback: bila provider gagal, kembali ke rule-based; jangan mengarang jawaban.
- Human approval: wajib untuk publikasi, perubahan konfigurasi, remediasi, dan tindakan berdampak.

### Evaluasi sebelum aktivasi
Uji factuality terhadap evidence, konsistensi output schema, prompt injection resistance, leakage, refusal behavior, latency, cost, timeout, dan fallback. Simpan test cases dan hasil evaluasi sebelum provider diaktifkan.

## 10. Security, privacy, and access

- Wajib lindungi `/ai-office` dan seluruh `/api/office/*` dengan Cloudflare Access atau autentikasi setara.
- `noindex` bukan autentikasi. URL yang tidak ditautkan tetap dapat ditemukan.
- API harus memverifikasi identitas dan role di server, bukan hanya menyembunyikan tombol di UI.
- Terapkan least privilege, rate limit, CSRF protection untuk aksi mutasi, CORS ketat, dan validasi request.
- Provider keys hanya di Worker secrets.
- Jangan log Authorization header, API key, prompt rahasia, atau payload mentah.
- Pisahkan endpoint read-only dan endpoint yang memicu pekerjaan.
- Manual run perlu autentikasi, rate limit, idempotency key, dan audit event.
- Tidak ada PINTUKU credentials atau service account pada AI Office.

## 11. Regulasi pendidikan dan knowledge workflow

Modul regulasi adalah research assistant, bukan mesin penafsir hukum.
1. Pantau hanya sumber resmi pemerintah/instansi berwenang.
2. Catat nomor, judul, tanggal terbit, tanggal berlaku, status, URL resmi, dan tanggal verifikasi.
3. Simpan metadata dan ringkasan seperlunya; hindari menyalin dokumen penuh tanpa dasar.
4. Bedakan rancangan, pengumuman, peraturan berlaku, perubahan, dan pencabutan.
5. Tandai konflik atau ketidakpastian untuk review manusia.
6. Setiap ringkasan memuat kutipan/paragraf rujukan, sumber, dan tanggal akses.
7. Jangan memberi keputusan kepatuhan final atau nasihat hukum otomatis.

## 12. Dashboard dan UX

Workspace minimal:
- Overview: health, status provider, status data, jadwal, aktivitas terbaru.
- Agent Directory: 12 peran, tanggung jawab, status, batas akses.
- Operations Floor: timeline shift dan aktivitas.
- KPI & Insight: tren agregat, evidence, periode, source mode.
- Regulations: metadata regulasi dan verifikasi.
- Findings: temuan teknis, severity, evidence, status review.
- Audit Log: aktor, waktu, tindakan, hasil, policy decision.
- Settings: hanya untuk admin berwenang; perubahan sensitif memerlukan konfirmasi.

Semua status harus dapat dibedakan: live, demo, stale, simulated, rule-based, LLM-assisted, human-verified. Jangan menampilkan indikator hijau hanya karena halaman berhasil dimuat.

## 13. Observability, reliability, dan biaya

Pantau:
- job success/failure rate;
- source availability dan freshness;
- durasi per task/shift;
- retry dan duplicate count;
- D1 storage/query errors;
- provider latency/error/token/cost;
- jumlah insight tanpa evidence;
- policy denials.

Tetapkan budget per provider, batas token, timeout, dan circuit breaker sebelum LLM aktif. Jangan menjalankan polling agresif atau cron berulang tanpa kebutuhan. Retensi log dan snapshot harus memiliki batas dan prosedur penghapusan.

## 14. Roadmap dan gerbang rilis

### Phase 0 — Baseline & governance
- Dokumentasikan branch, schema, cron, secrets, routes, dan deployment.
- Pastikan CI build.
- Buat threat model dan data inventory.
- Verifikasi akses privat.

**Exit:** baseline dapat dibangun; akses dan batas data terdokumentasi.

### Phase 1 — Deterministic core
- Audit runner dan KPI allowlist reader dipisahkan.
- Schema D1 dimigrasikan secara eksplisit.
- Shift scheduler idempotent.
- Evidence dan rule version tercatat.

**Exit:** seluruh test data contract, idempotensi, retry, dan privacy lulus.

### Phase 2 — Private access & operations UX
- Aktifkan Access/auth untuk UI dan API.
- Uji role server-side.
- Tampilkan status source dan mode secara akurat.
- Tambahkan audit log dan error states.

**Exit:** unauthenticated request ditolak pada UI dan API.

### Phase 3 — Model router
- Implementasikan Gemini adapter terlebih dahulu.
- Claude/OpenAI tetap inactive.
- Tambahkan schema validation, budget, timeout, fallback, redaction.
- Jalankan evaluation set dan red-team prompt injection.

**Exit:** tidak ada akses data di luar allowlist; biaya dan hasil dapat diaudit.

### Phase 4 — Regulation intelligence
- Ingestion metadata dari sumber resmi.
- Versioning, freshness, citation, human verification.
- Tidak ada auto-interpretation atau auto-compliance decision.

**Exit:** setiap ringkasan terlacak ke sumber dan tanggal.

### Phase 5 — Operational hardening
- Load/soak test, backup/restore drill, incident runbook.
- Monitoring dan alert.
- Review retensi dan biaya.

**Exit:** recovery dan rollback teruji.

## 15. Testing matrix

| Area | Uji wajib |
| --- | --- |
| Data boundary | Field identitas/kelas/daftar kejadian ditolak |
| Source mode | DEMO tidak dilabeli LIVE |
| Freshness | Snapshot lama diberi warning |
| Scheduler | Shift hanya sekali; retry idempotent |
| Failure | Timeout/API error tidak menghasilkan insight palsu |
| Auth | UI dan API menolak anonymous |
| RBAC | Role tidak dapat melampaui izin |
| LLM | Prompt injection, schema, redaction, budget, fallback |
| Regulations | Status berlaku dan sumber resmi diverifikasi |
| UI | Desktop/tablet/mobile, keyboard, contrast, reduced motion |
| D1 | Migration, backup, restore, query limits |
| Security | Secrets tidak masuk bundle/log/repository |

## 16. Change management

Perubahan harus memiliki issue/PR, risk classification, test plan, dan rollback plan.
- **Low:** copy, layout, dokumentasi.
- **Medium:** UI state, query, insight rule, scheduler.
- **High:** auth, database schema, external source, model provider, secrets, permission, cron, public release.

High-risk changes memerlukan review khusus dan persetujuan eksplisit. Jangan merge branch lama secara keseluruhan jika divergen; port perubahan yang terbukti masih relevan secara selektif.

## 17. Maintenance cadence

- Harian: status source, shift, failed jobs, freshness.
- Mingguan: audit log, anomali, biaya, retry, issue.
- Bulanan: access review, dependency/security review, restore drill, retention review.
- Setiap perubahan provider/schema/source: ulangi test matrix terkait.
- Setiap rilis: catat commit SHA, migration, konfigurasi, hasil CI, hasil QA, dan status deployment.

## 18. Definition of Done

AI Office dianggap siap hanya jika:
- akses privat benar-benar ditegakkan;
- data source dan allowlist tervalidasi;
- tidak ada write ke PINTUKU;
- simulasi dan LLM dibedakan dengan jujur;
- semua insight memiliki evidence dan provenance;
- cron idempotent dan dapat dipantau;
- biaya, timeout, dan fallback terkendali;
- seluruh test kritis lulus;
- manusia tetap memegang keputusan akhir.
