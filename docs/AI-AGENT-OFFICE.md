# AI Agent Office — PINTUKU Audit

## Runtime
- UI: `/ai-office` in the portfolio repository; intentionally omitted from public navigation and homepage promotion.
- Worker API: `/api/office/status` (GET) and `/api/office/run` (POST).
- Persistence: Cloudflare D1 database `raka-portfolio-agent-office`.
- Schedule: Cloudflare Cron `*/30 * * * *` (every 30 minutes).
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
The audit performs public HTTP GET requests and reads public GitHub source files only. It does not log in to PINTUKU, access student/teacher records, query private APIs, or write to the PINTUKU repository. Findings are static indicators requiring human verification; a pattern match is not proof of a vulnerability.

The current engine is a deterministic multi-agent audit runner. No generative model provider is configured, so the dashboard must not imply that an LLM is currently reasoning over private portal data. AI-provider integration is a separate future phase.

## Operational controls
- Manual scans are globally rate-limited to one run per ten minutes.
- Scheduled scans run every thirty minutes.
- The dashboard polls the status endpoint and reads persisted results.
- The page sends `noindex, nofollow, noarchive` metadata and is not linked from the public biography. This is not access control; use authentication or Cloudflare Access for true privacy.
- Results contain bounded evidence snippets and avoid copying credential values.
- Any finding affecting identity, privacy, or security must be verified by a human before remediation.
