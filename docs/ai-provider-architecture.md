# AI Provider Router — AI Agent Office

## Keputusan implementasi

- Primary provider: Google Gemini.
- Claude dan OpenAI: adapter tersedia, belum aktif secara default.
- Fallback antarmodel: nonaktif kecuali `AI_FALLBACK_ENABLED=true`.
- Default model: `gemini-3.8-flash`; dapat diganti melalui konfigurasi `GEMINI_MODEL`.
- Gemini menggunakan Interactions API dengan `store: false` agar setiap permintaan bersifat stateless.
- Semua panggilan dilakukan dari Cloudflare Worker. Tidak ada API key di browser, HTML, source map, atau Git.
- Tidak ada panggilan LLM otomatis pada Cron. Eksekusi AI dilakukan manual melalui endpoint terproteksi sampai batas biaya dan kontrol akses ditetapkan.

## Cloudflare Worker Secrets

Tambahkan melalui Cloudflare Worker > Settings > Variables and Secrets atau CLI:

- `GEMINI_API_KEY` — wajib untuk aktivasi tahap pertama.
- `AI_OFFICE_ADMIN_TOKEN` — wajib untuk endpoint eksekusi AI manual.
- `ANTHROPIC_API_KEY` — opsional, disiapkan untuk Claude.
- `OPENAI_API_KEY` — opsional, disiapkan untuk OpenAI.

Jangan kirim API key melalui chat, issue, commit, atau file konfigurasi.

## Konfigurasi non-secret

- `AI_PRIMARY_PROVIDER=gemini`
- `AI_FALLBACK_ENABLED=false`
- `GEMINI_MODEL=gemini-3.8-flash`
- `ANTHROPIC_MODEL=claude-sonnet-5-6`
- `OPENAI_MODEL=gpt-6.3-astra`

Model dapat berubah; verifikasi ketersediaan dan billing pada akun penyedia sebelum mengaktifkan model lain.

## API

- `GET /api/office/ai/status`: status konfigurasi provider tanpa mengungkap kredensial.
- `POST /api/office/ai/run`: menjalankan satu agent; memerlukan `Authorization: Bearer <AI_OFFICE_ADMIN_TOKEN>` dan body JSON `{"agentKey":"frontend"}`.
- Hasil disimpan di tabel `ai_provider_runs`; prompt mentah dan API key tidak disimpan.
- Endpoint tidak boleh dipanggil dari UI publik sebelum Cloudflare Access atau mekanisme autentikasi admin terintegrasi.

## Tahapan aktivasi

1. Terapkan migrasi `0004-ai-provider-runtime.sql` ke D1.
2. Set `GEMINI_API_KEY` dan `AI_OFFICE_ADMIN_TOKEN` sebagai Worker Secrets.
3. Deploy dari branch yang sudah lolos build dan review.
4. Uji satu agent dengan data agregat/non-sensitif.
5. Evaluasi kualitas, token, latensi, biaya, dan batas pemanggilan.
6. Aktifkan Claude/OpenAI hanya setelah API key masing-masing ditambahkan dan diuji.
7. Jangan aktifkan fallback atau cron LLM sebelum ada budget cap, rate limit, dan autentikasi admin.

## Batasan

Batas eksekusi awal: maksimal 24 run per hari UTC dan cooldown 2 menit per agent. Batas ini merupakan guardrail aplikasi, bukan jaminan batas biaya dari penyedia.

Integrasi ini menghasilkan ringkasan/rekomendasi berbasis konteks audit publik. Ia tidak memberi izin kepada model untuk menulis ke PINTUKU, mengubah data sekolah, mengirim komunikasi, atau mengambil keputusan perusahaan/sekolah. Semua tindakan berdampak tetap memerlukan persetujuan manusia.
