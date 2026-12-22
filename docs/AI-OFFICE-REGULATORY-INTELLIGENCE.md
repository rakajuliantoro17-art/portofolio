# Regulatory Intelligence — AI Agent Office

## Purpose
Monitor official Indonesian education legal-information sources and turn potentially relevant updates into a school-management review queue for SMAN 1 Sooko. This is decision support, not legal advice or an automatic compliance verdict.

## Sources monitored
1. JDIH Kemendikdasmen — https://jdih.kemendikdasmen.go.id/
2. Kemendikdasmen regulation index — https://paudpedia.kemendikdasmen.go.id/tata-kelola/peraturan
3. BBPMP Provinsi Jawa Timur feed — https://bbpmpjatim.kemendikdasmen.go.id/feed/
4. Dinas Pendidikan Provinsi Jawa Timur — https://www.dindik.jatimprov.go.id/
5. JDIH Provinsi Jawa Timur — https://jdih.jatimprov.go.id/
6. Verified baseline references from Database Peraturan BPK RI are seeded for Permendikdasmen 1/2026 and 6/2026.

The collector performs bounded public HTTP GET requests, reads RSS items or public HTML links, filters education-policy keywords, and stores candidate metadata. Each source has an individual health status. A source failure is displayed and is not interpreted as “no new regulations”. The crawler stores at most 20 candidate links per source per scan.

## Schedule and persistence
- Regulatory scans run in the same Cloudflare Cron cycles as public KPI and PINTUKU audit: 07:00, 12:00, and 16:00 WIB.
- Manual scan endpoint: `POST /api/office/regulations/scan`, rate-limited to one request per 15 minutes.
- `regulatory_scans`: source-level scan status and results.
- `regulatory_items`: deduplicated candidate documents and recommended school follow-up.
- New candidates are `needs_review`; the collector does not mark the school compliant/non-compliant and does not change school records.

## Relevance classification and action drafts
Rules classify likely topics: pembelajaran, sekolah aman, sarpras, keuangan/BOSP, Dapodik, SPMB, GTK, and umum. They suggest a likely school owner and a draft review action. These are heuristics, not a legal interpretation. The system does not yet extract full PDF text or reliably determine amendment/revocation/consolidation status. The official document must be opened and reviewed before implementation.

## Governance and limitations
- No automated legal conclusion, sanction, school-wide instruction, or policy change.
- No automatic email/WhatsApp notice to staff or parents.
- No sensitive student/teacher data is sent to external sources.
- Management must verify the complete official document, legal status, effective date, transitional provisions, school applicability, authority, deadlines, budget, and evidence of implementation.
- The dashboard currently is unlisted/noindex but not access-controlled. Do not store confidential internal legal assessments until Cloudflare Access or equivalent authentication and role-based permissions are enabled.
- The current scanner is deterministic and rule-based; it is not a generative AI legal analyst.

## Initial verified references
- Permendikdasmen No. 1 Tahun 2026 — Standar Proses Pendidikan: https://peraturan.bpk.go.id/Details/344196/permendikdasmen-no-1-tahun-2026
- Permendikdasmen No. 6 Tahun 2026 — Budaya Sekolah Aman dan Nyaman: https://peraturan.bpk.go.id/Details/345185/permendikdasmen-no-6-tahun-2026
- BBPMP Jawa Timur implementation context for Budaya Sekolah Aman dan Nyaman: https://bbpmpjatim.kemendikdasmen.go.id/main/penguatan-implementasi-penyelenggaraan-budaya-sekolah-aman-dan-nyaman/
