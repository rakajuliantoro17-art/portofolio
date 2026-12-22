# AI Agent Office — Production Readiness & Evidence Log

Updated: 22 December 2026 (WIB)
Project: SMAN 1 Sooko · ITS–UNICEF Digital Skills Programme
Portfolio repository: rakajuliantoro17-art/portofolio
Production URL: https://raka-portfolio.rakajuliantoro17.workers.dev/ai-office

## Verified infrastructure
- Cloudflare Worker: raka-portfolio.
- Runtime: Cloudflare Workers with static assets.
- Persistence: D1 database raka-portfolio-agent-office.
- Cron Trigger: 0 0,5,9 * * * UTC = 07.00, 12.00, 16.00 WIB.
- Latest verified Cloudflare deployment: Worker version 32 (`9f4a55b1-2211-4acd-988d-0220246ca6cd`), 100% traffic, created 22 December 2026 at 02:30:22 UTC.
- Cloudflare Workers Builds is connected to GitHub repository `rakajuliantoro17-art/portofolio`, production branch `main`; trigger `raka-portfolio-main-production`; build `npm run build`; deploy `npx wrangler deploy`; root `/`.
- Latest verified manual build `ffe1de41-cdce-411a-8501-623c950d8fc5` completed successfully at 02:30:25 UTC; Astro built 8 static pages including `/ai-office`; Wrangler deployed version 32 with 100% traffic.
- Build trigger excludes `*.md` changes from automatic deployment. Runtime code changes under `src/` do trigger production builds. Build caching disabled because no lockfile is committed.
- Direct dashboard URL is not linked from public biography/navigation and page metadata is noindex/nofollow/noarchive. This is obscurity, not access control.

## Latest auditable evidence
Latest successful audit row in D1 at 22 December 2026 00:00:13 UTC (07.00 WIB):
- Status: completed.
- Portal response: HTTP 200.
- Agents: 12 of 12 completed.
- Duration: 885 ms.
- Heuristic audit score: 100/100.
- Findings: 1 info; 0 critical, 0 high, 0 medium, 0 low.
- The info finding concerns a detected export/data-serialization pattern and explicitly is not proof of data leakage.
- Trigger: Cloudflare Cron; source scope: public read-only portal and public GitHub repository.

The score is a rule-based heuristic and is not a security certification, penetration test, or proof that the application is secure. The database also contains failed historical runs and earlier findings; always show the timestamp and status with any result presented.

## Public KPI and proactive insight evidence
At the latest recorded capture (22 December 2026 00:00:13 UTC), three of four public KPI modules returned data: Akademik visits, Kesiswaan visits, and aggregate Kesiswaan dashboard. Sarpras public summary returned HTTP 403 and is shown as unavailable. Only one snapshot per module exists in the current database and the agent_insights table contains zero generated insights. Trend/change insights require at least two successful snapshots and are emitted only when deterministic rules detect a change or follow-up signal. Therefore, the insight panel's current example is explicitly a simulation, not a live finding. The next scheduled capture is needed to validate the proactive insight pipeline; do not present a simulated example as an actual insight.

## Regulatory monitoring evidence
The latest recorded scan at 22 December 2026 00:00:13 UTC was partial:
- 5 configured source targets.
- JDIH Kemendikdasmen: readable; 2 candidate items detected.
- Kemendikdasmen regulation index, BBPMP Jatim feed, Dinas Pendidikan Jatim, and JDIH Jatim: unavailable in that scan.
- Two baseline BPK references are seeded: Permendikdasmen 1/2026 and 6/2026.
- Candidate items are needs_review; no automatic legal conclusion or compliance status is generated.

Do not claim all five sources are reliably monitored. A failed source is not evidence that no new regulation exists. Validate each regulation against the complete official text, current legal status, effective date, transition provisions, and applicability to SMA.

## System behavior and boundaries
- 12 dashboard roles are deterministic rule-based checkers, not 12 independent LLM agents.
- KPI insights are deterministic rules, not generative AI.
- Inputs are limited to public PINTUKU pages, public GitHub repository content, and explicitly published aggregate KPI endpoints.
- No PINTUKU login, private API access, student/teacher/parent personal records, or write operation.
- Findings are signals for human review, not confirmed vulnerabilities.
- Manual audit endpoint is rate-limited to one run per 10 minutes; manual regulatory scan to one per 15 minutes. These endpoints are not authenticated.
- No automated email/WhatsApp alerts and no formal approval/task tracker yet.
- Browser animation is client-side and only animates while the page is open; Cron does not animate the browser scene.

## Code changes now deployed
The runtime fixes below are included in the successful Worker version 32 build from GitHub main:
- `0d437427a2defa46e3a7d862c50bcf27b49fbbd3` — distinguishes an agent runtime exception from a completed check and records completed/warning/error agent counts.
- `83c44274828e88ffbc44ea6b9aed7e0124d65531` — displays an explicit ERROR state in the per-agent worklog.
- `d47dacc75ba6f598ae7d9dc46d8debc9613f28ea` — fixes the status API when the audit database has no run history.

The two earlier commits are also included in the deployed source tree. Documentation-only commits after the runtime fix are excluded from automatic build paths and do not affect the Worker runtime.

## Remaining verification gap

- d47dacc75ba6f598ae7d9dc46d8debc9613f28ea — fixes the status API when the audit database has no run history.
- 83c44274828e88ffbc44ea6b9aed7e0124d65531 — displays an explicit ERROR state in the per-agent worklog.
- 0d437427a2defa46e3a7d862c50bcf27b49fbbd3 — distinguishes an agent runtime exception from a completed check and records completed/warning/error agent counts.

These commits were not present in the last verified Cloudflare deployment record (Worker version 28). Cloudflare API also returned 404 for the Worker build configuration and an empty trigger list, so GitHub main is not currently wired to an automatic Cloudflare Workers Builds deployment. Do not describe these commits as live until a new deployment is confirmed.

## Release gate before presentation
1. Deploy the current GitHub main revision through Cloudflare Workers Builds or the approved Wrangler workflow.
2. Verify the active Worker version and 100% traffic deployment.
3. Open the direct dashboard URL and hard-refresh.
4. Confirm canvas animation and click all 12 workstations.
5. Confirm all 12 jobdesk cards render correct names, reporting lines, latest summaries, and linked findings.
6. Verify GET /api/office/status returns HTTP 200, including an empty-database test in a staging environment.
7. Test manual audit and regulatory scan, including rate-limit and partial-source behavior.
8. Verify mobile layout and reduced-motion behavior.
9. Keep confidential school management notes and personal data out of the dashboard until authentication and role-based access are implemented.
10. Use the latest timestamped D1 evidence in the presentation; do not use stale screenshots or treat heuristic scores as certification.

## Presentation wording
Recommended: “A working prototype of a scheduled, read-only, rule-based audit office with 12 role-specific checks, a public KPI snapshot layer, and a preliminary regulatory review queue. The prototype demonstrates workflow orchestration and human-in-the-loop governance. It is not yet a generative multi-agent system or a production compliance authority.”