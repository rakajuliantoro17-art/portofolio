# AI Office — Public KPI Intelligence

## Operational contract
- Portfolio-only dashboard: `/ai-office`; omitted from public navigation and marked noindex.
- Production Worker: `raka-portfolio`; D1 persistence: `raka-portfolio-agent-office`.
- Daily schedule: 07:00, 12:00, and 16:00 WIB (Cloudflare cron UTC: `0 0,5,9 * * *`). Manual run remains available with a ten-minute rate limit.
- The office floor animation is a visual shift simulation. Actual audit execution is shown separately by the Worker status.

## Public PINTUKU data sources
The KPI collector uses public HTTP GET endpoints only:
1. `/api/akademik?op=stats` — aggregate visit counters.
2. `/api/kesiswaan?op=stats` — aggregate visit counters.
3. `/api/kesiswaan?op=dashboard&periode=tahun` — whitelisted aggregate KPI fields only: total records, involved-student count, total student count, total points, coaching indicator count, month-to-date counts, and severe-category aggregate.
4. `/api/sarpras-data?op=public-summary` — published aggregate summary only: asset/room totals, condition aggregates, attention count, health index, and open maintenance tickets.

The collector does not query Firestore, Sheets, Redis, Supabase, or any PINTUKU database directly. It does not send credentials, log in, request individual records, or write to PINTUKU. If a public endpoint is disabled or has not published a summary, the dashboard displays “Belum tersedia”; no KPI values are fabricated.

## Insight logic
- Insight generation is deterministic and rule-based, not an LLM.
- It compares successive public snapshots for counter growth/reset and checks aggregate follow-up indicators for Kesiswaan and Sarpras.
- Each insight stores its module, priority, source URL, timestamp, and bounded aggregate evidence. Daily deduplication prevents repeated identical alerts.
- Human review is required before operational action. A trend signal is not a causal explanation or a judgment about an individual.

## Persistence
- `kpi_snapshots`: latest and historical public KPI snapshots with source status.
- `agent_insights`: deduplicated rule-based insights with aggregate evidence.
- Existing `audit_runs`, `audit_agents`, and `audit_findings` remain the audit record.

## Demonstration notes
- Explain the 12 roles as a simulated audit organization with deterministic checkers, not 12 autonomous generative agents.
- Show the schedule, a live snapshot when available, source timestamps, and the insight evidence.
- If a source is unavailable, present that transparently as an integration limitation, not as zero activity.

## Five-module presentation model (29 December 2026)
The dashboard presents five PINTUKU modules as distinct operational cards. This is a presentation/read-model layer; it does not imply that all five modules expose public KPI endpoints.

| Module | Read source | Dashboard treatment |
|---|---|---|
| Akademik | Public aggregate visit counter | PUBLIC LIVE when configured |
| Kesiswaan | Public aggregate dashboard plus public visit counter | PUBLIC LIVE when configured; only allowlisted aggregate fields |
| SARPRASIN | Explicitly published `public-summary` | PUBLIC LIVE only after successful response and payload validation |
| Tata Usaha | No approved public KPI endpoint identified | NOT PUBLISHED; no request is made |
| HUMAS | No approved public KPI endpoint identified | NOT PUBLISHED; no request is made |

The two visit counters and the Kesiswaan dashboard remain separate source snapshots, but are grouped into one Kesiswaan module card. This avoids presenting source endpoints as separate school modules.

### Status semantics
- `ok`: public endpoint returned a valid, allowlisted aggregate payload.
- `unavailable`: endpoint exists but is not configured or has not published a valid summary.
- `error`: request failed or returned a non-success HTTP response.
- `not_published`: no approved public KPI endpoint is available; collector deliberately skips network access.

For Tata Usaha and HUMAS, authenticated dashboard operations are not called, credentials are not requested, and private records are not accessed. Their cards remain visible so management can distinguish “not published” from zero activity or a temporary service failure.

The collector persists one status snapshot per configured source. The D1 `kpi_snapshots.source_url` column is NOT NULL; for the two `not_published` records it stores the public portal root as a provenance reference, not as an API endpoint. No request is sent to that URL for these records.

### Current verification boundary
Source code inspection confirms the public endpoint contracts and authentication boundaries. It does not prove that all live endpoints are currently healthy. SARPRASIN remains subject to live verification; the most recent evidence recorded HTTP 403. A successful runtime snapshot is required before the dashboard may label a module PUBLIC LIVE.
