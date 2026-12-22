# OpenCode Integration — AI Agent Office

Status: architecture proposal / implementation gate  
Target repository: `rakajuliantoro17-art/portofolio`  
Target runtime: existing Cloudflare Worker `raka-portfolio`

## 1. Decision

Use the **active OpenCode project** at https://github.com/anomalyco/opencode and evaluate its Cloudflare Agents SDK harness:

- `OpenCodeHarness` from `agents/harness/opencode`
- `OpenCodeWorkerd` from `@opencode/sdk/workerd`
- `createAI` from `agents/models/opencode`
- A SQLite-backed Durable Object for durable sessions and interrupted-run recovery.

Do not use `opencode-ai/opencode`: that is not the active repository selected for this integration.

Cloudflare documents this harness as experimental. The current Agents SDK release surfaced in the official release notes is 0.36.2; Cloudflare's compatibility guide specifically reports Agents SDK 0.35.1 tested with OpenCode 2.4.3 and requires the OpenCode 2.x SDK/plugin packages (supported range 2.2.3+). Use the latest compatible `agents` release, pin `@opencode/sdk` and `@opencode/plugin` to compatible 2.x versions, and run the documented preview upgrade test before any production rollout. OpenCode's first startup can change its stored tables and rollback to an older OpenCode version is not supported.

## 2. Important runtime boundary

The Workerd OpenCode profile does **not** provide a normal local filesystem, shell, terminal, npm execution, or the OpenCode CLI attachment workflow.

Therefore this integration can provide:
- durable agent sessions and transcripts;
- model-driven planning, analysis, and summarization;
- a controlled set of custom Worker tools;
- read-only queries against approved AI Office data;
- durable activity/event history for the dashboard.

It must **not** be described as a full coding workstation or code execution engine. It cannot run `npm test`, edit repository files, or execute arbitrary shell commands inside the Durable Object.

If later requirements include actual repository checkout, shell commands, tests, or code modifications, add a separate isolated Linux execution environment (Cloudflare Sandbox/Container or another controlled runner). Keep that runner separate from the public portfolio Worker and require explicit approval for write-capable tasks.

## 3. Target architecture

```text
AI Agent Office UI
  |
  | Cloudflare Access identity / protected request
  v
Portfolio Worker (existing Astro + Worker)
  |
  | validated request, rate limit, audit record
  v
OfficeOpenCodeAgent (Durable Object)
  |-- OpenCodeHarness
  |-- OpenCodeWorkerd host
  |-- Durable SQLite session/event storage
  |-- bundled read-only office-tools plugin
  |
  +--> Cloudflare AI binding / AI Gateway model catalog
  |
  +--> D1 read-only queries (audit summaries, public aggregate KPI)
```

D1 remains the application's reporting/audit store. The Durable Object SQLite database is reserved for OpenCode session state and durable events; do not reuse or mutate the existing D1 audit schema for OpenCode internals.

## 4. Provider policy

Gemini remains the first provider. Claude and OpenAI remain prepared but inactive until explicitly enabled.

For the Cloudflare AI binding / AI Gateway catalog, the currently documented model identifiers include:

| Provider | Catalog model ID | Initial state |
|---|---|---|
| Google Gemini | `google/gemini-3.8-flash` | Primary |
| Anthropic Claude | Not selected; verify the current account catalog before enabling | Prepared / inactive |
| OpenAI | Not selected; verify the current account catalog before enabling | Prepared / inactive |

`google/gemini-3.8-flash` is the verified primary candidate from the Cloudflare model catalog at the time this document was prepared. No Claude or OpenAI model ID is asserted here; verify the current account catalog, provider credentials/BYOK or prepaid-credit setup, model access, and spend limits before enabling either provider. Catalog identifiers are not direct vendor API model strings. Never put provider credentials in browser code, HTML, Git, prompts, or client-side configuration.

Recommended policy:
- no automatic cross-provider fallback initially;
- no LLM Cron execution initially;
- explicit per-run model selection only on protected server routes;
- record provider/model, duration, token usage if available, and status, but do not persist secrets or unnecessary prompt payloads;
- enforce request quotas and provider spend controls.

## 5. Tool allowlist and permissions

The bundled OpenCode plugin must remove unsupported/default local tools and expose only named custom tools. Initial allowlist:

1. `get_latest_audit_summary` — latest completed audit summary only.
2. `get_agent_health` — aggregate state/counts for the 12 existing checks.
3. `get_recent_public_findings` — bounded finding metadata from the public-source audit.
4. `get_public_kpi_snapshot` — allowlisted aggregate KPI only, once the KPI snapshot schema is present on the target branch.

Initial denylist:
- shell, terminal, process execution;
- read/write/edit/patch/glob/grep filesystem tools;
- GitHub write operations, push, PR merge, deployment;
- PINTUKU write endpoints, private endpoints, login/session access;
- email, WhatsApp, or any external communication;
- access to names, NIS, per-student records, credentials, tokens, or private school records.

The tool implementation must use parameterized SQL, fixed query strings, bounded result counts, and explicit field allowlists. Do not accept arbitrary SQL from the model.

## 6. Authentication and exposure

The existing `/ai-office` route is noindex and omitted from public navigation, but that is not authentication.

Before exposing any OpenCode run/session endpoint to the dashboard:
- protect `/ai-office` and its APIs with Cloudflare Access (or an equivalent verified identity boundary);
- validate identity server-side; do not trust a client-supplied role or user ID;
- never embed an admin bearer token in Astro HTML or JavaScript;
- require POST, enforce origin/CSRF controls where applicable, cap request body length, rate-limit by authenticated identity, and return `Cache-Control: no-store`;
- keep run/session endpoints unavailable until Access is configured and tested.

A server-only secret can be used for service-to-service calls, but it must never be shipped to the browser. A hidden URL or noindex metadata is not a security control.

## 7. Twelve-role organization

The long-term AI Office organization should represent general company functions rather than twelve technical-audit titles. The proposed role catalogue is:

1. Operational Staff Agent
2. Human Resources Agent
3. Finance & Accounting Agent
4. Marketing & Sales Agent
5. Customer Relations Agent
6. IT & Infrastructure Agent
7. Data Analyst & Business Intelligence Agent
8. Legal & Compliance Agent
9. Quality Assurance & Risk Agent
10. Department Manager Agent
11. COO Agent
12. CEO Agent

These roles are organizational personas and scopes, not twelve independent autonomous employees. OpenCode is the execution harness; the model, tools, schedule, and stored evidence determine what work actually occurred. The UI must distinguish planned, simulated, running, completed, failed, and human-approved actions.

## 8. Implementation sequence

1. Reconcile the current AI-provider branch against current `main`; do not merge its diverged history directly.
2. Update the root dependency manifest and lockfile together with compatible `agents`, `@opencode/sdk`, and `@opencode/plugin` versions.
3. Add a SQLite-backed Durable Object binding and a new Wrangler migration tag. Never edit existing migration tags.
4. Implement the Workerd harness with a read-only tool plugin and Gemini-first model configuration.
5. Add protected Worker routes for status, session creation, prompt submission, and bounded event retrieval.
6. Add D1 request metadata/rate-limit migration, but do not persist raw credentials or sensitive prompt context.
7. Add Cloudflare Access and verify authenticated access before connecting UI controls.
8. Run `npm ci`, `npm run check`, `npm run build`, and Wrangler dry-run; test session persistence, interruption recovery, permission boundaries, quotas, and failure handling.
9. Connect the AI Office dashboard only after all checks pass.
10. Keep production deployment and `main` merge as separate approval gates.

## 9. Runtime and resource requirements

Cloudflare's current example requires `nodejs_compat`, an `AI` binding, and a SQLite-backed Durable Object class. The existing production Worker diagram currently shows only `ASSETS` and D1 `DB` bindings; it does not show an AI binding or Durable Object binding. Therefore OpenCode cannot be enabled by adding only a route or API key. It requires a Wrangler configuration change, a Durable Object migration, and a preview deployment with separate object storage.

Cloudflare's harness guide also states that the embedded Workerd profile has no shell, terminal, or ordinary filesystem. The model can use only bundled custom Worker tools or explicitly configured remote MCP tools. If the goal expands to actual code checkout, shell commands, tests, or repository edits, that is a separate execution service and must not be represented as functionality of this Durable Object.

## 10. Current implementation status

This branch contains the architecture and security decision only. It does not install dependencies, add a Durable Object, create a migration, configure AI Gateway, add secrets, change the Worker, merge code, or deploy production.

The repository has an existing `package-lock.json`. Dependency changes must update that lockfile in the same change. A local development machine is **not required** for routine validation: GitHub Actions can run `npm ci`, `npm run check`, `npm run build`, and Wrangler dry-run on a GitHub-hosted runner. Cloudflare Workers Builds can provide PR preview deployments when the repository connection and Preview settings are enabled. These capabilities must be verified before they are treated as active.

The current Cloudflare Worker build configuration is connected to this GitHub repository on `main`, with automatic production builds enabled and Previews disabled. This change therefore adds CI validation only; it does not alter production build settings, enable preview deployments, merge to `main`, or deploy production.
