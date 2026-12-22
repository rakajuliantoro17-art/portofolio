# AI Agent Office — PINTUKU Audit

## Runtime
- UI: `/ai-office` in the portfolio repository; intentionally omitted from public navigation and homepage promotion.
- Worker API: `/api/office/status` (GET) and `/api/office/run` (POST).
- Persistence: Cloudflare D1 database `raka-portfolio-agent-office`.
- Schedule: Cloudflare Cron `0 0,5,9 * * *` UTC = 07:00, 12:00, and 16:00 WIB daily.
- Public KPI pulse: reads only published aggregate endpoints for Akademik, Kesiswaan, and Sarpras; it does not query PINTUKU private databases directly.
- Target: public PINTUKU portal `https://sookosip.vercel.app` and public source repository `rakajuliantoro17-art/Kelulusan`.

## Organization and 12 roles
The organization uses six authority levels, from operational staff to C-Level:
1. **Non-staff / Operator / Staff:** UI Audit Operator; Route & API Operator.
2. **Senior Staff / Officer / Specialist:** Identity & RBAC Specialist; Privacy & Compliance Officer; Security Specialist; Accessibility Specialist.
3. **Supervisor / Team Leader:** QA & Supply Chain Team Leader; Audit Reporting Supervisor.
4. **Manager:** Engineering Manager; Security & Reliability Manager.
5. **General Manager / Head:** Head of Audit Operations.
6. **C-Level:** Chief Audit Executive.

Operators and specialists report to their functional supervisors/managers; supervisors and managers report to Head of Audit Operations; the Head reports to Chief Audit Executive. The Chief Audit Executive is the highest executive authority in this internal audit-office simulation. It does not represent a legal company board, shareholders, or actual school governance.
## Safety model
The audit performs public HTTP GET requests and reads public GitHub source files only. The KPI collector reads only these PINTUKU public endpoints: `/api/akademik?op=stats`, `/api/kesiswaan?op=stats`, `/api/kesiswaan?op=dashboard&periode=tahun` (whitelisted aggregate KPI fields only), and `/api/sarpras-data?op=public-summary` (published summary only). It does not log in to PINTUKU, access student/teacher records, query private APIs, or write to the PINTUKU repository. Findings are static indicators requiring human verification; a pattern match is not proof of a vulnerability.

The current engine is a deterministic multi-agent audit runner. No generative model provider is configured, so the dashboard must not imply that an LLM is currently reasoning over private portal data. AI-provider integration is a separate future phase.

## Operational controls
- Manual scans are globally rate-limited to one run per ten minutes.
- Scheduled audit and KPI collection run three times daily at 07:00, 12:00, and 16:00 WIB.
- KPI snapshots and rule-based insights are persisted in D1. Unavailable or unpublished sources remain visibly unavailable; no synthetic KPI values are presented as real.
- The office floor has a clearly labelled visual shift simulation; it is not represented as a live audit execution.
- KPI insights are deterministic rules, not generative LLM outputs. The 12 audit roles are rule-based checkers, not 12 independent LLMs.
- The dashboard polls the status endpoint and reads persisted results.
- The page sends `noindex, nofollow, noarchive` metadata and is not linked from the public biography. This is not access control; use authentication or Cloudflare Access for true privacy.
- Results contain bounded evidence snippets and avoid copying credential values.
- Any finding affecting identity, privacy, or security must be verified by a human before remediation.

## Pixel-art desktop office
- The dashboard includes a responsive 2D canvas scene inspired by the AutoIDX pixel-art office.
- Twelve workstations map one-to-one to the twelve audit roles; desk labels, role colors, room, monitors, plants, clock, and ambient character animation are drawn at low resolution and scaled with pixelated rendering.
- Workstation state is derived from the persisted audit response: standby, running, completed, or review. Selecting a desk shows the corresponding role, responsibility, and latest available status summary.
- Ambient character motion is decorative only. It must not be interpreted as evidence that an agent is executing a task; only database-backed status labels indicate audit state.
- The scene respects `prefers-reduced-motion`; the existing audit cards and findings remain available as the detailed status interface.

## Individual jobdesk analysis view
The /ai-office dashboard now includes a 12-role worklog. Each role shows its mandate, reporting line, intended inspection scope, expected output, latest persisted agent summary, finding count, and the first linked finding with evidence/recommendation when present. The view is populated from the audit status API and D1-backed agent/finding records; it does not fabricate completed findings when a run is missing.

The frontend pixel canvas initializes its DOM selector before querying the canvas. This avoids a JavaScript temporal-dead-zone error that previously could stop the entire inline dashboard script before animation, polling, and rendering started.

## Scheduler and execution distinction
Cloudflare Worker Cron Trigger is configured as 0 0,5,9 * * * UTC, equivalent to 07:00, 12:00, and 16:00 WIB. Each scheduled invocation runs the public read-only audit, public KPI collection, and regulatory-source scan. Cron schedules backend execution only; pixel-art animation is browser-side requestAnimationFrame and runs while the dashboard is open, subject to the browser's reduced-motion preference and background-tab throttling.

The twelve agents are deterministic rule-based checkers. The dashboard's jobdesk descriptions and persisted summaries/findings make their work legible, but do not represent twelve independent LLM reasoning sessions. Any finding remains an indicator for human verification.
