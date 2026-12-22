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
