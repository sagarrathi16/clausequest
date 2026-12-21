# Sponsor & Technology Analysis: OpenClaw Challenge: Round 2

> **Compiled by:** `sponsor-technology-analyst`  
> **Access & Local Verification Date:** `2026-12-18`  
> **Verified Local Environment (`2026-12-18`):** Windows 11 · `OpenClaw 2026.11.7 (e31bbf0)` (`C:\Users\sagar\AppData\Roaming\npm\openclaw.ps1`, Windows Node `v26.13.1`, Scheduled Task Gateway running on `ws://127.0.0.1:18789`) · Docker Desktop `29.9.3` (daemon currently stopped) · WSL2 `Ubuntu-24.04` (currently `Stopped`, WSL Node `v22.18.0`, no `openshell` binary) · `Intel UHD Graphics 2 GB` + `15.7 GB` RAM · `REQUESTY_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `OPENSHELL_WORKSPACE` all unset.  
> **Confidence Labels:** Every non-trivial claim is tagged `FACT` (directly observed in local OpenClaw `2026.11.7` binaries/docs, official cached snapshots, official rules, or live command outputs on `2026-12-18`), `INFERENCE` (engineering/architectural deduction from verified facts), or `ASSUMPTION` (unverified hypothesis requiring confirmation).

---

## 1. Executive Summary & Sponsor Incentives

| Sponsor / Partner | Strategic Incentive (`FACT` / `INFERENCE`) | Prize / Hook in Round 2 (`FACT`) | Load-Bearing Requirement |
|---|---|---|---|
| **OpenClaw & DEV Community** | Showcase real **agentic Gateway workflows**—persistent personas, multi-agent routing, skills/plugins, cron automations, approvals, and chat channels—rather than thin LLM prompts; seed public [ClawHub](https://clawhub.ai/) skills/plugins and public [DEV Agent Session](https://dev.to/agent_sessions/new) transcripts (`INFERENCE` from rules & template). | Entry validity gate + **DEV++ Membership** + **Winner/Completion Badges**; ties broken by positive DEV post reactions. | **Meaningful OpenClaw execution** (tools, state/context, multi-step coordination, or workflow). *"A chatbot or wrapper that only uses OpenClaw to write code is not a valid entry."* |
| **Requesty** | Drive developer adoption of `https://router.requesty.ai/v1/` as a unified multi-provider OpenAI-compatible router with managed routing policies, spend tracking, prompt caching, and EU residency (`FACT` / `INFERENCE`). | **`$5,000` Requesty credits total**: 3 Main Track winners (`$1,000` each) + Best Overall (`+$2,000`, total `$3,000` max) usable across OpenAI, Anthropic, Google, etc. | Bundled **`@openclaw/requesty-provider`** plugin (`id: "requesty"`), already `enabled` and `loaded` in `OpenClaw 2026.11.7`, with `/v1/models/managed` dynamic policy discovery. |
| **NVIDIA (OpenShell)** | Gather developer adoption, policy/security workflows, and product feedback on **NVIDIA OpenShell** (`ai-openshell/openshell`, Apache-2.0 CNCF project) via the `@openclaw/openshell-sandbox` plugin and the mandatory feedback survey (`FACT` / `INFERENCE`). | **`1 × NVIDIA DGX Spark`** (`North Pole Security Award`), stackable on top of Main Track + Best Overall. | **HARD LEGAL BLOCKER (`FACT`):** Restricted to legal residents of **32 listed countries—India is EXCLUDED** (`research/event-and-rules.md`). Additionally has major Windows/WSL2 setup friction (Section 4). |

> [!CAUTION]
> **Two Non-Negotiable Strategy Findings Before Architecture Starts (`2026-12-18`):**
> 1. **Do Not Repeat `HyperTPS`'s Wrapper Anti-Pattern (`FACT` + `HACKATHON_LOSS_MEMORY.md` §2.2):** In `hypertaps/openclaw_agent.js` (lines 48–126), we bypassed OpenClaw completely with a standalone Node script making raw `https.request` calls to `api.cerebras.ai` with a spoofed `User-Agent: OpenClaw-Santa-Agent/1.0`. Under Round 2 Contest Rules (`oc_contest_rules_8592.txt` line 53), wrappers are **explicitly invalid**.
> 2. **Verify Residency Before Touching OpenShell (`FACT`):** Under [research/event-and-rules.md](file:///C:/Users/sagar/Projects/hackathon-agent-orchestrator/workspace/hackathons/openclaw-challenge-round-2/research/event-and-rules.md), **India is excluded** from the `North Pole Security Award` (DGX Spark), and under MLH General Rules line 32 even **one ineligible teammate disqualifies the entire team**. Unless the entrant confirms legal residency in one of the 32 eligible countries, optimize 100% for a **Main Track (`$1,000`) + Best Overall (`+$2,000`)** win using OpenClaw + Requesty on Windows directly—and **remove** the North Pole Security section from the DEV submission template as instructed.

---

## 2. OpenClaw Native Primitives (`OpenClaw 2026.11.7`, Build `e31bbf0`)

### 2.1 Why `HyperTPS` Failed & What Separates Meaningful OpenClaw Use From Banned Wrappers

- **What Banned Wrappers Do (`FACT`):**
  - [hypertaps/openclaw_agent.js](file:///C:/Users/sagar/Projects/hackathon-agent-orchestrator/hypertaps/openclaw_agent.js) (lines 48–126): loops sequentially over a hardcoded 5-item array, wraps prompts in a local shim (`./packages/openclaw-hyper-tps`), and hits an external `/v1/chat/completions` endpoint directly—never connecting to the OpenClaw Gateway (`ws://127.0.0.1:18789`), never loading workspace files (`SOUL.md`, `IDENTITY.md`, `AGENTS.md`), and never registering a real `openclaw` plugin or skill.
  - Round 2 rule (`oc_contest_rules_8592.txt`, line 53): *"OpenClaw must perform a meaningful part of the work, such as using tools, managing state or context, coordinating steps, or executing a workflow. A chatbot or wrapper that uses OpenClaw only to write code is not a valid Entry."*
- **What Meaningful Native OpenClaw Use Looks Like (`FACT` + `INFERENCE` from Round 1 Winners & `2026.11.7` Docs):**
  - In Round 1 (`oc_r1_winners.md`), judges rewarded projects where OpenClaw's own architecture **owned the behavioral contract and orchestration**: `@prema_ananda`'s *WhiteHat* used `SOUL.md` to drive a multi-step scan/reason/act/document loop; `@lewisawe`'s *KPLC Sentinel* connected real WhatsApp channel ingress to historical token analysis; `@jasmin` enforced a multi-agent privacy boundary across persona files.
  - Combined with `HACKATHON_LOSS_MEMORY.md` §5 Gate 3 & 5 (e.g., `CareCircle`'s multi-agent Discord approval locks, `Flag Guardian`'s real lifecycle execution), a credible Round 2 entry should let OpenClaw's running Gateway own **ingress -> routing/persona -> tool/plugin execution -> stateful persistence -> human approval / scheduled delivery**.

### 2.2 Verified `OpenClaw 2026.11.7` Primitive Matrix

All commands, paths, and behaviors below are verified directly against the installed `OpenClaw 2026.11.7 (e31bbf0)` package (`C:\Users\sagar\AppData\Roaming\npm\node_modules\openclaw`) and live `openclaw` CLI (`2026-12-18`).

| Primitive | Verified `2026.11.7` Implementation & Files/Commands (`FACT`) | Why It Is Load-Bearing (Anti-Wrapper Proof) (`INFERENCE`) | Trap / Caveat (`FACT`) |
|---|---|---|---|
| **1. `SOUL.md` & `IDENTITY.md`** | Workspace files auto-injected into system prompt (`docs/concepts/soul.md`, `docs/reference/templates/IDENTITY.md`, `docs/reference/templates/SOUL.md`). `SOUL.md` sets voice, brevity, stance, and boundaries; `IDENTITY.md` parses `- Label: value` (`Name`, `Creature`, `Vibe`, `Emoji`, `Avatar`, `Theme`) via `openclaw agents set-identity`. | Separates persona/behavior from operational rules (`AGENTS.md`). Note: spawned sub-agent sessions may omit `SOUL.md`/`IDENTITY.md` and read `AGENTS.md` (`docs/concepts/multi-agent.md` line 127), proving authentic multi-file role architecture. | Do **not** dump security policies or changelogs into `SOUL.md`; bootstrap files truncate at `agents.defaults.bootstrapMaxChars` (`20000` chars) and `bootstrapTotalMaxChars` (`60000` chars) (`docs/reference/token-use.md`). |
| **2. Multi-Agent Workspaces & Bindings** | `openclaw agents add <id> --role <role> --workspace <dir> --bind <channel[:accountId]>`, `openclaw agents team create` (creates `coordinator`, `researcher`, `writer`, `reviewer`), `openclaw agents list --bindings` / `--tree`. Per-agent `<agentDir>/openclaw-agent.sqlite` session store + top-level `bindings[]` (`match: { channel, accountId, peer, guildId, teamId, roles }`) (`docs/concepts/multi-agent.md`, `docs/concepts/agent-bindings.md`). | Proves **distinct isolated actors** (separate `SOUL.md`, `AGENTS.md`, `agentDir`, SQLite memory, and `subagents.allowAgents` delegation graph) inside one Gateway—mirroring `CareCircle`'s multi-actor isolation. | **Never share `agentDir` across agents** (causes auth/session state collisions). Bindings **only route** already-admitted messages; they are **not** access control (`dmPolicy`, `groupPolicy`, allowlists are separate). |
| **3. `skills/` + ClawHub** | `SKILL.md` (YAML frontmatter + markdown instructions) discovered across 7 precedence tiers (`<workspace>/skills` highest -> `.agents/skills` -> `~/.agents/skills` -> `<state-dir>/skills` -> `workshop-skills` -> bundled -> extraDirs). CLI: `openclaw skills search/install/update/verify/list/check` (`docs/tools/skills.md`, `docs/cli/skills.md`). | Makes workflows inspectable, reproducible, and directly installable by judges (`openclaw skills install @owner/<slug>`). `Setup` template explicitly highlights linking a public repo **or shareable skill on [ClawHub](https://clawhub.ai/)**. | Frontmatter must have `description` and stay under `skills.limits.maxSkillFileBytes`. Skills are injected as metadata first (`skills.limits.maxSkillsPromptChars`) and loaded on demand. External `skills-sh:` installs flag *"Not scanned by ClawHub"*. |
| **4. `openclaw plugins` SDK** | TypeScript ESM packages with `package.json` + `openclaw.plugin.json` (`contracts.tools`, `activation`, `configSchema`). Entry helper: `definePluginEntry` (`openclaw/plugin-sdk/plugin-entry`) registering `api.registerTool(...)` with `Type` schemas (`typebox` `1.3.37`), `defineChannelPluginEntry` (`openclaw/plugin-sdk/core`), hooks, HTTP routes, and Gateway methods (`docs/plugins/building-plugins.md`, `docs/plugins/sdk-overview.md`). | **Hardest proof against wrapper accusations:** exposes deterministic custom agent tools, policy hooks, or Gateway RPCs directly inside the Gateway runtime. Verify live loading via `openclaw plugins inspect <id> --runtime --json`. | All `openclaw/plugin-sdk/*` APIs are **experimental**; pin OpenClaw version (`2026.11.7`). Requires **Node `>=24.16.0 <25 \|\| >=26.1.0`** (`package.json` `engines.node`). Host-trusted hooks (`registerTrustedToolPolicy`, `registerAgentToolResultMiddleware`) must be declared in `openclaw.plugin.json` `contracts`. |
| **5. `cron` / `automations` Scheduled Wakeups** | `openclaw cron` (alias `openclaw automations`): `create`/`add` with `--cron`, `--every`, `--at`, `--on-exit`, `--stream-command`, `--command` (script without LLM), `--light-context`, `--timeout-seconds`, `--announce` (deliver to channel), `--webhook <url>` (`docs/automation/cron-jobs.md`, `docs/cli/cron.md`). | Demonstrates autonomous proactive monitoring/digests (e.g., recurring audits, stream watchers, quiet-unless-triggered checks) rather than passive request/response chat. | All mutations require `operator.admin` and a running Gateway. Natural-language schedules (`"every day at 9am"`) are **rejected**. Always set `--timeout-seconds` / `--light-context` on isolated agent jobs to prevent runaway spend. |
| **6. Discord & Telegram Channels** | **Discord** (`dist/discord.js` bundled): gateway bot with `Message Content` + `Server Members` intents, guild/channel allowlists, role-based agent routing, Components v2, threads, voice transcripts, and interactive exec approvals (`docs/channels/discord.md`, `docs/channels/discord/setup.md`). **Telegram** (`telegram` plugin bundled, currently `disabled`): grammY long-polling/webhook, forum topic session keys, inline buttons, Control UI Mini App (`/controlui`), exec approvals (`docs/channels/telegram.md`). | Gives judges an immediately legible human interface (especially interactive approval buttons/cards and multi-room routing) instead of dry CLI logs. | Both default `dmPolicy` to **pairing** (`openclaw pairing` / `openclaw devices approve`). On Telegram, groups require disabling BotFather privacy mode or using `@mention` gating. Never expose bot tokens in DEV posts or repos. |
| **7. Gateway RPC & Exec Approvals** | Live WebSocket Gateway on `ws://127.0.0.1:18789` (`openclaw gateway status --json`). Unified approval RPCs: `approval.get`, `approval.resolve` (`first-answer-wins`), `approval.history` (30-day audit), `exec.approval.request/waitDecision`, `plugin.approval.request/resolve`; CLI: `openclaw approvals pending`, `openclaw approvals resolve <id> allow-once\|allow-always\|deny`, `openclaw exec-policy show` (`docs/tools/exec-approvals.md`, `docs/cli/approvals.md`, `docs/gateway/protocol/rpc-devices-nodes-and-approvals.md`). | Enforces deterministic human-in-the-loop authority *before* dangerous tool/command execution—directly satisfying `HACKATHON_LOSS_MEMORY.md` §5 Gate 3 (**no unauthenticated `/approve` or `/reset` bypasses**; TOCTOU file/executable rebinding checks built into Gateway!). | Approvals are **not** per-user multi-tenant auth (Gateway-authenticated callers are trusted operators). `allow-always` binds exact `argv` + `cwd` (or scoped automation standing grant). Native chat approvals fail closed (`ask fallback: deny`) if originating turn cancels or expires. |
| **8. Managed Worktrees** | `openclaw worktrees create/list/remove/restore/gc/recover-removal/retire-snapshot` (`--source-profile`, `--name`). Creates isolated `openclaw/<name>` branches under `<worktreeRoot>/<repo-fingerprint>/<name>` with pre-removal snapshots, `4096` global cap (`worktreeMaxCount`), and ReFS block-clone acceleration on Windows ReFS/Dev Drive (`docs/concepts/managed-worktrees.md`, `openclaw worktrees --help`). | Proves real repo/filesystem isolation for coding, auditing, or remediation workflows without polluting the primary working tree. | On NTFS (standard Windows C: drive), ReFS block cloning is unavailable and falls back to normal Git checkout (`4 GiB` free disk reserve still enforced per volume!). |
| **9. DEV Agent Session Transcripts** | Upload curated OpenClaw session transcripts at **`https://dev.to/agent_sessions/new`**, click **Make Public**, and embed under `## Agent Session` in the DEV submission template (`openclaw_r2_body.md` line 48). | Gives judges verifiable, step-by-step proof of real OpenClaw tool calls, reasoning, approvals, and state transitions—not fabricated screenshots. | **Zero-secret leak hazard (`FACT`):** Rules ban publishing private data, credentials, or keys (`oc_contest_rules_8592.txt` line 57). Redact/scrub env vars and local PII before uploading! |

---

## 3. Requesty Integration (`https://router.requesty.ai/v1/`)

### 3.1 Verified Plugin Contract & `2026.11.7` vs. `v2026.12.14` Version Drift

Inspecting the locally installed `OpenClaw 2026.11.7` source (`dist/extensions/requesty/index.js`, `dist/provider-models-BiQbACEv.mjs`, `docs/providers/requesty.md`) alongside live `docs.openclaw.ai` (`v2026.12.14`, cached in `oc_requesty_doc.txt`) uncovers an **important version difference**:

| Property | Installed `OpenClaw 2026.11.7` (`FACT`, verified in `dist/`) | Live Docs `v2026.12.14` (`FACT`, `oc_requesty_doc.txt`) | Practical Impact for This Machine |
|---|---|---|---|
| **Plugin ID & State** | `@openclaw/requesty-provider` (`id: "requesty"`), **bundled, `enabled: true`, `status: loaded`** (`openclaw plugins list --json`). | Bundled with OpenClaw (no install step). | Ready immediately—zero `openclaw plugins install` needed. |
| **API & Base URL** | `openai-completions`, `https://router.requesty.ai/v1/`. | Same (`https://router.requesty.ai/v1/`). | Standard OpenAI chat completions path with Bearer token (`REQUESTY_API_KEY`). |
| **Auth Choices** | **ONLY `requesty-api-key`** in `providerAuthChoices` (`--auth-choice requesty-api-key`, `--requesty-api-key <key>`, or `REQUESTY_API_KEY`). | Added **`requesty-oauth`** (`openclaw onboard --auth-choice requesty-oauth`, `openclaw models auth login --provider requesty --method oauth`, browser callback to `http://127.0.0.1:<port>/callback`). | **TRAP (`FACT`):** Running `--auth-choice requesty-oauth` on un-upgraded `2026.11.7` will fail/be unrecognized unless you run `openclaw update` first, OR create an API key at `app.requesty.ai` and use `--auth-choice requesty-api-key`! |
| **Default Primary Model** | **`requesty/claude-sonnet-5-5`** (paid! Static fallback catalog: `claude-sonnet-5-5`, `gpt-6-luna`, `gemini-3.8-flash`). | **`requesty/requesty-free`** (free, text-only managed policy so new accounts can send first message before adding credit). | **COST TRAP (`INFERENCE`):** On `2026.11.7`, default onboarding sets a **paid** primary model (`claude-sonnet-5-5`), not `requesty-free`! Explicitly override primary model or check `openclaw models list --provider requesty` after configuring the key. |
| **Model Catalog Discovery** | `GET https://router.requesty.ai/v1/models/managed` (`discoveryMode: "strict"`). Filters `r.api === "chat"` and drops `@`-pinned ids (`e.includes("@")`). | Same `/v1/models/managed` auto-discovery. | Once `REQUESTY_API_KEY` is set, any approved policy (including free models) appears dynamically—unless `models.mode: "replace"` is set (which skips discovery). |
| **Pinning Host Providers** | Authored rows under `models.providers.requesty.models` publish alongside discovered policies (`augmentModelCatalog`). | Example ids: `vertex/claude-sonnet-4-6`, `bedrock/claude-sonnet-4-6`. | Use only when you need explicit provider pinning; otherwise bare policy names let Requesty auto-route. |
| **Attribution Headers** | Injects `HTTP-Referer: https://openclaw.ai` and `X-Title: OpenClaw` with `precedence: "defaults-win"` (`index.js` lines 12–51). | Same. | Custom headers are preserved, but those two attribution headers are Requesty/OpenClaw-owned. |
| **Reasoning & Gemini Replay** | `supports_reasoning` -> `reasoning_effort` (`/think`). Uses `buildProviderReplayFamilyHooks({ family: "passthrough-gemini" })` (`index.js` line 36). | Same: sanitizes Gemini thought signatures on proxy replay without native Gemini replay validation. | Safe for multi-model switching across Claude, GPT, and Gemini behind one Requesty key. |

### 3.2 Prompt Caching, EU Endpoint & Cost / Runaway-Loop Controls

- **Prompt Caching Nuance (`FACT`):** Both `docs/providers/requesty.md` and `dist/extensions/requesty/index.js` confirm that OpenClaw **does not** send Anthropic `cache_control` markers or Requesty's `auto_cache` flag (`isCacheTtlEligible` only checks `/(?:^|\/)claude-/i` for accounting/TTL metadata). Caching behavior is governed inside Requesty's routing/policy dashboard and upstream providers; discovered `cached_price` / `caching_price` fields are multiplied by `1e6` solely for OpenClaw usage cost accounting (`provider-models-BiQbACEv.mjs` lines 127–146).
- **EU Endpoint (`FACT` via Requesty docs, accessed `2026-12-18`):**
  - Requesty exposes an EU router endpoint (`https://router.eu.requesty.ai/v1`, Frankfurt AWS `eu-central-1`), and full end-to-end EU residency requires pairing that URL with EU-hosted models (e.g., `@eu` policies or `bedrock/...` `@eu-central-1`).
  - Because OpenClaw's bundled `requesty` plugin hardcodes `baseUrl: "https://router.requesty.ai/v1/"`, using the EU endpoint requires overriding `models.providers.requesty.baseUrl` in `openclaw.json` (`INFERENCE`—verify with `openclaw models list --provider requesty` and check `requesty` plugin config rules before relying on it).
- **Free Tier, Credits & Zero-Runaway Budget Guardrails (`FACT` + `INFERENCE`):**
  - **Free tier (`FACT`, Requesty docs):** Requesty offers free-tier access to selected zero-cost models (and `requesty/requesty-free` in newer OpenClaw) without a credit card, subject to ~**200 requests/day** and ~**20 RPM** across free models (`search_web` Requesty docs, subject to live `app.requesty.ai` dashboard verification). Note: `requesty/requesty-free` is **text-only** (`oc_requesty_doc.txt` line 1618), so image/vision turns require switching to a vision-capable paid/credit model.
  - **Gateway daemon env pitfall (`FACT`):** Setting `REQUESTY_API_KEY` only in an interactive PowerShell window does **not** reach the Windows Scheduled Task Gateway (`gateway.cmd` already running on `127.0.0.1:18789`). Store it in `~/.openclaw/.env` (`C:\Users\sagar\.openclaw\.env`) or `openclaw.json` `env.vars` (never commit!).
  - **The `@dannwaneri` `$5,600` Burn Lesson (`FACT` — `oc_r1_winners.md` lines 35–37):** Round 1 winner `@dannwaneri` documented burning **`$5,600` of API credits in one month** from a flawed assumption in a spec file driving runaway OpenClaw loops. Prevention stack for Round 2:
    1. **Requesty-side hard caps:** Set per-API-key spend caps and an explicit approved-model whitelist at `app.requesty.ai` (do not give dev keys unbounded org credit).
    2. **OpenClaw-side bounds:** Bound `cron` turns (`--timeout-seconds`, `--light-context`), keep `SOUL.md` + `AGENTS.md` well below bootstrap caps, enforce OpenClaw's `tool-loop` detection, and never leave unthrottled polling/retry loops running on paid models (`claude-sonnet-5-5`).
    3. **Deterministic execution for math/validation:** Keep calculations, schema checks, and gating in deterministic TypeScript/Python plugin tools rather than multi-turn LLM retries (`HACKATHON_LOSS_MEMORY.md` §5 Gate 3).

---

## 4. NVIDIA OpenShell (`ai-openshell/openshell` + `@openclaw/openshell-sandbox`)

### 4.1 Verified Architecture & End-to-End Security Workflow

OpenShell is **distinct from** the OpenClaw Gateway (`docs/gateway/openshell.md`): the OpenClaw Gateway continues to run on the host (owning sessions, channels, and host plugins), while the `@openclaw/openshell-sandbox` plugin delegates sandbox lifecycle to the `openshell` CLI (`sandbox get/create/ssh-config/delete`) and executes sandboxed agent tools over SSH.

1. **Kernel-Level Enforcement (`FACT` — `oc_openshell_readme.md` + OpenShell docs):**
   - **Filesystem (`filesystem_policy`):** `read_only` and `read_write` paths enforced by Linux **Landlock LSM** (static at sandbox startup; changing requires sandbox recreation).
   - **System calls:** Kernel syscall/seccomp confinement.
   - **Network egress (`network_policies`):** **Default-deny** outbound proxy inspecting Layer 4 and Layer 7 REST/HTTP endpoints + requesting binary paths (`binaries: [{ path: ... }]`); network rules can update dynamically on running sandboxes.
2. **Formal Verification with Policy Prover (`FACT` — `oc_openshell_readme.md` + NVIDIA OpenShell docs):**
   - Before deploying a policy change, an SMT-solver-backed prover (`openshell-prover`) mathematically checks whether a candidate policy exceeds an operator-defined upper bound (`boundary.yaml`):
     - `openshell policy lint policy.yaml` (local schema check, 4 MiB YAML cap)
     - `openshell sandbox get <name> --policy-only > candidate.yaml` (extracts effective merged policy including attached providers)
     - `openshell-prover check candidate.yaml --boundary boundary.yaml` (`0` = within boundary, `1` = violates boundary with counterexample, `3` = unsupported/inconclusive).
3. **Credential Isolation via `providers` (`FACT` — `oc_openshell_readme.md`, `docs/gateway/openshell.md`, `docs/gateway/openshell-workers.md`):**
   - Real API keys stay on the **OpenShell Gateway / provider store** (`openshell provider create ...`), **never** injected into sandbox environment variables or `sandbox.docker.env`.
   - The trusted supervisor injects the credential only on outbound traffic matching an approved provider's host, port, path, and allowed binary—so compromised/prompt-injected agent code inside the sandbox **never sees raw API keys**.
   - Note OpenShell `v0.1.3+` uses real provider endpoints and profiles rather than the removed `inference.local` route (`docs/gateway/openshell-workers.md` line 81).
4. **OpenClaw Workspace Modes (`mirror` vs. `remote`) & SSH Bridge Hardening (`FACT` — `docs/gateway/openshell.md`):**

| Dimension | `mode: "mirror"` (Default) | `mode: "remote"` |
|---|---|---|
| **Source of Truth** | Local Gateway host (`workspaceAccess: "rw"` synced before & after every `exec`). | Remote OpenShell `/sandbox` (seeded **once** from local on first use; no copy-back). |
| **Overhead & Concurrency** | Higher (upload + download + serialized lock per workspace operation). | Lower per-turn overhead; commands/file tools can overlap after init. |
| **Best Use Case** | Interactive local dev where host edits must appear on next `exec`. | Long-running autonomous agents / CI (`openclaw sandbox recreate` to re-seed). |
| **Security Hardening (`FACT`)** | Pin-checks local workspace root via `realpath` before every `read`/`write`/`mkdir`/`remove`/`rename` (rejecting mid-path symlinks); excludes `.git` at **every depth** and `hooks`/`git-hooks` at workspace root in both directions; ignores symlinks/FIFOs/sockets. | Same `.git` exclusion during initial seed—so host repo credentials, Git history, and trusted hooks **never enter the untrusted sandbox**. |
| **Image & Feature Limits (`FACT`)** | Custom images require `/bin/sh`, `sleep`, `python3`, GNU `stat -c`, `readlink -f`, `find`, `mkdir`/`mv`/`rm`/`rmdir`. **Sandbox browser and `sandbox.docker.binds` are NOT supported** (`binds` causes sandbox creation to fail). | Same image contract + unsupported browser/`binds`. |

### 4.2 CRITICAL HARDWARE, OS & LEGAL TRAPS FOR THIS MACHINE (`2026-12-18`)

> [!WARNING]
> **Read Every Trap Below Before Installing or Depending on OpenShell (`FACT` + `INFERENCE`):**
>
> 1. **Legal Eligibility Trap (`FACT` — [research/event-and-rules.md](file:///C:/Users/sagar/Projects/hackathon-agent-orchestrator/workspace/hackathons/openclaw-challenge-round-2/research/event-and-rules.md)):**
>    The **`North Pole Security Award` (`NVIDIA DGX Spark`)** is restricted to **32 countries** (`Australia, Austria, Belgium, Canada [excl. Quebec], Colombia, Croatia, Czech Republic, Denmark, Finland, France, Germany, Greece, Hong Kong, Hungary, Ireland, Japan, Mexico, New Zealand, Norway, Peru, Poland, Romania, Singapore, South Korea, Spain, Sweden, Switzerland, Taiwan, Netherlands, Turkey, UK, USA [excl. PR/territories]`). **India is excluded.** One ineligible team member disqualifies the entire team. Confirm legal residency first!
> 2. **GPU & RAM Trap (`Intel UHD Graphics 2 GB` + `15.7 GB` RAM — `FACT` + `INFERENCE`):**
>    - **Does OpenShell need an NVIDIA GPU to enforce sandbox policies locally?** **NO (`FACT`).** With `gpu: false` (default), OpenShell runs sandboxes in Docker/WSL2 and brokers cloud APIs (such as Requesty or OpenAI) through `providers` with zero local GPU required.
>    - **What DOES break on this hardware?** Setting `plugins.entries.openshell.config.gpu: true` (`--gpu`) or trying to run heavy local models (e.g., 70B/32B weights) on `Intel UHD 2 GB` + `15.7 GB` RAM (`INFERENCE`). Also, `15.7 GB` total system RAM must share Windows 11 + Docker Desktop VM + WSL2 Ubuntu + OpenShell gateway + Node (`gatewayHeap.maxOldSpaceSizeMiB` currently `8034` on the Windows Gateway!), so WSL2 needs tight `.wslconfig` memory caps (e.g., `memory=4GB` or `6GB`) to avoid OOM swaps.
> 3. **Windows + WSL2 Split-Host Architectural Trap (`FACT` — Verified Locally Today):**
>    - OpenShell quickstart (`install.sh`) supports **Linux, macOS Apple Silicon, and Windows WSL2 (experimental)** + Docker/Podman (`oc_openshell_readme.md` line 37). Native Windows (`WINDOWS.md` / MXC) is separate/experimental and **native Windows worker-local inference is explicitly unsupported** (`docs/gateway/openshell-workers.md` line 57).
>    - Meanwhile, **`@openclaw/openshell-sandbox` lives on the OpenClaw Gateway host** (`docs/gateway/openshell.md` line 27) and requires: (a) `openshell` CLI (`v0.0.88+`, or `v0.1.3+` for workers) on the Gateway's `PATH` (or `plugins.entries.openshell.config.command`), (b) OpenSSH client on the Gateway host, and (c) an active OpenShell gateway.
>    - **Current State Verified on This PC (`2026-12-18`):**
>      - OpenClaw Gateway `2026.11.7` is currently running natively on **Windows 11** (`Node v26.13.1`, PID `16120`).
>      - Docker Desktop `29.9.3` is installed, **but its engine is stopped** (`npipe:////./pipe/dockerDesktopLinuxEngine` unavailable) and `docker-desktop` WSL2 distro is `Stopped`.
>      - WSL2 `Ubuntu-24.04` is `Stopped`, has **NO `openshell` binary**, has **`node v22.18.0`** at `/usr/local/bin/node` (**incompatible** with OpenClaw `2026.11.7`'s required `>=24.16.0 <25 || >=26.1.0`!), and `which openclaw` inside WSL2 resolves via Windows PATH interop to `/mnt/c/Users/sagar/AppData/Roaming/npm/openclaw` (a Windows `.cmd`/interop shim, **not** a Linux Gateway!).
>    - **Why Splitting Windows Gateway + WSL2 OpenShell Fails Easily (`INFERENCE`):** Bridging a Windows Scheduled Task Gateway to a WSL2 `openshell` binary via a shim hits cross-OS `PATH`, temp SSH-config path formatting (`C:\...` vs `/tmp/...`), and `realpath` symlink checks. **If OpenShell is ever used on this machine**, the reliable topology is running **both** OpenClaw Gateway (inside WSL2 after upgrading WSL2 Node to `24.16+`/`26.1+`, or using Windows Hub's isolated WSL distro with `systemd=true`) **and** `openshell` CLI + Docker Desktop WSL2 integration inside **WSL2 Ubuntu-24.04**.

### 4.3 Exact Pre-Reliance Verification Commands (Run Before Committing to Any Architecture)

```powershell
# 1. Windows Host & OpenClaw + Requesty Check (Main Track Path — Zero WSL2/OpenShell Risk)
openclaw --version
openclaw gateway status --deep --require-rpc
openclaw plugins inspect requesty --runtime --json
# After placing REQUESTY_API_KEY in C:\Users\sagar\.openclaw\.env (never commit) and restarting gateway:
openclaw models list --provider requesty
openclaw models status
```

```bash
# 2. WSL2 + Docker + OpenShell Preflight (ONLY if legally eligible for DGX Spark & opting into OpenShell)
# First start Docker Desktop on Windows and enable WSL2 integration for Ubuntu-24.04, then inside WSL2:
docker info --format '{{.ServerVersion}}'
node -v   # MUST upgrade from v22.18.0 to >=24.16.0 <25 or >=26.1.0 before installing OpenClaw in WSL2!
curl -LsSf https://raw.githubusercontent.com/ai-openshell/openshell/main/install.sh | sh
openshell --version        # Require >= 0.0.88 (sandbox) / >= 0.1.3 (workers)
openshell gateway list
openshell sandbox list
# Then inside the SAME WSL2 user running the WSL2 OpenClaw Gateway:
openclaw plugins install @openclaw/openshell-sandbox
openclaw config validate
openclaw gateway restart
openclaw plugins inspect openshell --runtime --json
openclaw sandbox explain
```

---

## 5. Day-1 60-Minute Integration Spike & Safe Offline/Mock Boundary

### 5.1 Day-1 60-Minute Spike (Recommended Main-Track Baseline: OpenClaw `2026.11.7` + Requesty)

Assumes standard Windows Gateway (`ws://127.0.0.1:18789`) with **zero OpenShell risk** unless residency eligibility is confirmed:

1. **Minutes 0–15 — Key & Budget Lockdown (`Requesty`):**
   - Create a dedicated hackathon API key at [app.requesty.ai](https://app.requesty.ai) with a **hard spend limit** and approved free/low-cost policy list.
   - Save `REQUESTY_API_KEY` in `C:\Users\sagar\.openclaw\.env` (never in git), restart `openclaw gateway restart`, and verify `openclaw models list --provider requesty` populates live `/v1/models/managed` rows. Pin a cheap/free model (or `openclaw update` if `requesty/requesty-free` + `requesty-oauth` are desired) instead of accidentally leaving `requesty/claude-sonnet-5-5` uncapped.
2. **Minutes 15–35 — Multi-Agent Workspace + Custom SDK Tool Plugin (`Anti-Wrapper Core`):**
   - Scaffold at least 2 distinct OpenClaw agents (`openclaw agents add ...`) with crisp `SOUL.md`, `IDENTITY.md`, and `AGENTS.md` files (kept concise under `20k` bootstrap limit) and verify `openclaw agents list --bindings`.
   - Scaffold a real TypeScript ESM tool plugin (`openclaw plugins init <id> --type tool`) using `definePluginEntry` (`openclaw/plugin-sdk/plugin-entry`) + `Type` (`typebox`) + `openclaw.plugin.json` `contracts.tools`, build to `dist/`, install via `openclaw plugins install --link`, and verify `openclaw plugins inspect <id> --runtime --json`.
3. **Minutes 35–50 — Real Ingress + Approval / Cron Loop:**
   - Wire either a live channel (`Discord` / `Telegram` or Control UI chat) or a scheduled `openclaw cron add ... --light-context --timeout-seconds 60` job that invokes the custom plugin tool and pauses on a real OpenClaw approval / deterministic gate (`openclaw approvals pending`) before external side effects.
4. **Minutes 50–60 — Reproducibility & Agent Session Proof:**
   - Verify clean execution without hardcoded outputs, confirm a `SKILL.md` loads in `openclaw skills check`, and export/redact a test transcript to verify `https://dev.to/agent_sessions/new` compatibility before full build-out.

### 5.2 Safe `--offline-fallback` / Keyless Evaluation Adapter Boundary

Per `HACKATHON_LOSS_MEMORY.md` §5 Gate 3 & 5 (and `Setu` / `ShadowTwin` post-mortems):
- **Never** hardcode agent reasoning (`ShadowTwin` / `SentinelOps` mistake) or show a blocking red `"API key not set"` wall (`Setu` mistake), and **never** fake an OpenClaw wrapper outside the Gateway (`HyperTPS` mistake).
- **Clean Boundary Design (`INFERENCE`):**
  1. **Deterministic Tool Layer Stays Real Offline:** Put all math, parsers, validation, SQLite state, diffing, and rule evaluation inside deterministic local functions invoked by the OpenClaw plugin (`api.registerTool`)—so 100% of business logic and unit/integration tests pass with zero network calls.
  2. **Model Provider Boundary:** For keyless local judge evaluation or CI without spending credits:
     - Option A (Live Gateway + Free Requesty Policy): configure `requesty/requesty-free` (after verifying key/rate limit) or a local OpenAI-compatible mock/replay server pointed to by a test profile (`models.providers.<test>`), keeping the **real OpenClaw Gateway, tool schema dispatch, session SQLite store, and approval gates** active end-to-end.
     - Option B (CLI/Demo `--offline-fallback` mode for deterministic UI/plugin tests): explicitly label it `Deterministic Demo / Offline Replay Mode` in output, drive recorded OpenClaw session fixture transcripts + real deterministic tool execution, and never claim mocked replay speeds/outputs as live LLM inference (`HyperTPS` lesson).

---

## 6. Cited Documentation & Evidence Sources (Accessed `2026-12-18`)

- **Local OpenClaw `2026.11.7 (e31bbf0)` Package & Docs:**
  - `C:\Users\sagar\AppData\Roaming\npm\node_modules\openclaw\package.json` (`engines.node`, schemas `state: 36`, `agent: 38`)
  - `C:\Users\sagar\AppData\Roaming\npm\node_modules\openclaw\dist\extensions\requesty\index.js`, `onboard.js`, `provider-catalog.js`, `provider-models.js`, `dist\provider-models-BiQbACEv.mjs`
  - `C:\Users\sagar\AppData\Roaming\npm\node_modules\openclaw\docs\providers\requesty.md`
  - `C:\Users\sagar\AppData\Roaming\npm\node_modules\openclaw\docs\gateway\openshell.md`, `openshell-workers.md`, `sandboxing\openshell-backend.md`, `plugins\reference\openshell.md`
  - `C:\Users\sagar\AppData\Roaming\npm\node_modules\openclaw\docs\concepts\{soul.md,multi-agent.md,agent-bindings.md,managed-worktrees.md}`
  - `C:\Users\sagar\AppData\Roaming\npm\node_modules\openclaw\docs\plugins\{building-plugins.md,sdk-overview.md,manage-plugins.md}`
  - `C:\Users\sagar\AppData\Roaming\npm\node_modules\openclaw\docs\cli\{cron.md,approvals.md,skills.md,plugins.md,sandbox.md}`
  - `C:\Users\sagar\AppData\Roaming\npm\node_modules\openclaw\docs\platforms\windows.md`, `docs\channels\{discord.md,telegram.md}`, `docs\reference\token-use.md`
- **Cached Official Challenge & Sponsor Snapshots (`2026-12-18`):**
  - OpenClaw Challenge: Round 2 Launch Post & Submission Template (`openclaw_r2_body.md`) · Challenge Page (`oc_r2_challenge.txt`) · Contest Rules (`oc_contest_rules_8592.txt`) · MLH General Rules (`oc_contest_rules_3964.txt`) · Round 1 Winners (`oc_r1_winners.md`, including `@dannwaneri` `$5,600` case study)
  - Live OpenClaw Requesty Docs (`v2026.12.14` snapshot, `oc_requesty_doc.txt`) · Live OpenClaw OpenShell Docs (`oc_openshell_doc.txt`) · NVIDIA OpenShell README (`oc_openshell_readme.md`, `https://github.com/ai-openshell/openshell`)
- **Workspace Cross-Checks & Historical Guardrails:**
  - [research/event-and-rules.md](file:///C:/Users/sagar/Projects/hackathon-agent-orchestrator/workspace/hackathons/openclaw-challenge-round-2/research/event-and-rules.md) (`North Pole Security Award` 32-country eligibility list & India exclusion)
  - [HACKATHON_LOSS_MEMORY.md](file:///C:/Users/sagar/Projects/hackathon-agent-orchestrator/HACKATHON_LOSS_MEMORY.md) & [hypertaps/openclaw_agent.js](file:///C:/Users/sagar/Projects/hackathon-agent-orchestrator/hypertaps/openclaw_agent.js)
- **Live Web References (`2026-12-18`):**
  - Requesty EU router endpoint (`https://router.eu.requesty.ai/v1`), free-tier limits (`~200 req/day`, `~20 RPM`), and spend caps via `requesty.ai` docs (`search_web`)
  - NVIDIA OpenShell `filesystem_policy`, `network_policies`, `openshell policy lint`, and `openshell-prover check ... --boundary ...` CLI/exit codes via `docs.nvidia.com/openshell` & `ai-openshell/openshell` (`search_web`)
