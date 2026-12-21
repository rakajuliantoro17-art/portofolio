# AI Agent Office — PINTUKU Audit

## Runtime
- UI: `/ai-office` in the portfolio repository.
- Worker API: `/api/office/status` (GET) and `/api/office/run` (POST).
- Persistence: Cloudflare D1 database `raka-portfolio-agent-office`.
- Schedule: Cloudflare Cron `*/30 * * * *` (every 30 minutes).
- Target: public PINTUKU portal `https://sookosip.vercel.app` and public source repository `rakajuliantoro17-art/Kelulusan`.

## Twelve specialist agents
1. Chief Auditor — orchestration and overall checks.
2. Pixel UI Engineer — public HTML and interface metadata.
3. Route Inspector — route and rewrite inventory.
4. Identity & RBAC — source-level authentication and authorization indicators.
5. Privacy Guardian — potential sensitive logging and export patterns.
6. Security Sentinel — hard-coded credential patterns and CORS.
7. Supply Chain Analyst — manifests, lockfiles, and CI workflows.
8. Accessibility Specialist — heading and accessible control indicators.
9. Performance Engineer — PWA and image loading hints.
10. API Reliability Engineer — API handlers and private cache headers.
11. QA & Test Engineer — test artifacts and CI.
12. Compliance Reporter — documentation and report consolidation.

## Safety model
The audit performs public HTTP GET requests and reads public GitHub source files only. It does not log in to PINTUKU, access student/teacher records, query private APIs, or write to the PINTUKU repository. Findings are static indicators requiring human verification; a pattern match is not proof of a vulnerability.

The current engine is a deterministic multi-agent audit runner. No generative model provider is configured, so the dashboard must not imply that an LLM is currently reasoning over private portal data. AI-provider integration is a separate future phase.

## Operational controls
- Manual scans are globally rate-limited to one run per ten minutes.
- Scheduled scans run every thirty minutes.
- The dashboard polls the status endpoint and reads persisted results.
- Results contain bounded evidence snippets and avoid copying credential values.
- Any finding affecting identity, privacy, or security must be verified by a human before remediation.
