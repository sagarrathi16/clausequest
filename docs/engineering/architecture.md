# Technical Architecture — `ClauseQuest v3` (Adaptive Contract Boss-Fight)

> **Primary Concept:** **`ClauseQuest v3`** (*Track:* `A Clawmas Miracle`) — Paste or select a real negotiable contract inside OpenClaw and fight an adaptive Landlord/Client/Vendor bot: sealing one clause forces `Adversary` to jump to a *different* open loophole, while custom free-text user redlines are stress-tested live by `Adversary` directly.  
> **Host & Runtime Baseline:** Windows 11 · `Node v26.13.1` (`engines: >=24.16.0 <25 || >=26.1.0`) · `OpenClaw 2026.11.7 (e31bbf0)` (`ws://127.0.0.1:18789`) · Bundled `@openclaw/requesty-provider`.  
> **Design Discipline:** `<= 2` runtime units (`OpenClaw Gateway + TypeScript Plugin` and `node:sqlite`), zero React SPA, zero Docker, zero native `node-gyp` addons, zero brittle regex grading of user prose, zero CAS `409`/`senderIsOwner`/`sha256File`/`fsync` ceremony, and **zero LLM arithmetic**.

---

## 1. Stack Budget (`<= 2` Runtime Units)

| Layer | Component | Purpose | Explicitly Excluded (`Removed Bloat`) |
|---|---|---|---|
| **Unit 1** | **OpenClaw `2026.11.7` Gateway** (`--profile clausequest`, `ws://127.0.0.1:18789`) + **TS ESM Plugin (`clausequest`)** | Hosts isolated `adversary` & `advocate` agents (`SOUL.md`, `AGENTS.md`, distinct `agentDir`s), `ClauseEngine` deterministic attack-vector graph + structured patch state, quiet `message_sending` quote/dollar verification rail, `registerTrustedToolPolicy`, `registerHttpRoute` Tactical Warboard (`/plugins/clausequest`, `auth: "gateway"`), and `clausequest-boss` `SKILL.md`. | React/Vite SPA, experimental widget builders, `openclaw cron` post-sign alerts, `senderIsOwner`/`assertOwnerCurrent` ceremony, NVIDIA OpenShell (`India` DQ). |
| **Unit 2** | **Built-in `node:sqlite`** (`DatabaseSync`, `WAL`) + JSON fixtures | Persists contracts, indexed clauses, chain triggers, open/sealed vector states, turn log, and exported redline patch outside both agent `agentDir`s. | `better-sqlite3`, Postgres/Redis, `BEGIN IMMEDIATE` CAS `changes === 1` (`409` races), `sha256File` TOCTOU ceremony, `.tmp/fsync/rename`, hash-chained `audit_log`. |
| **Pure-JS Deps** | `decimal.js`, `typebox` (`^1.4.2` matching OpenClaw `2026.11.7`) | Exact integer-cent / `Decimal` risk ledger + TypeBox tool schemas (`contracts.tools`). | `pdfjs-dist` (strictly optional post-MVP polish *after* video is done), `canvas`, `poppler`, `node-gyp`. |
| **Model Router** | **Requesty** (`https://router.requesty.ai/v1/`, `@openclaw/requesty-provider`) | Key in `C:\Users\sagar\.openclaw\.env` (`--auth-choice requesty-api-key`); explicitly pins free/low-cost policy via `openclaw models list --provider requesty` (overriding paid `requesty/claude-sonnet-5-5`). | Direct REST wrappers bypassing Gateway (`HyperTPS` trap). |
| **Keyless Demo** | **Loopback Replay Server** (`scripts/demo-offline.ts`, `127.0.0.1`) | Drives the **real** OpenClaw Gateway, agents, hooks, Warboard, and `ClauseEngine` with `REQUESTY_API_KEY` unset (`OFFLINE REPLAY MODE`). | Hardcoded fake brains in primary path (`ShadowTwin` trap). |

---

## 2. Adaptive Multi-Agent Boss-Fight Flow

```mermaid
flowchart TD
  U["Player in OpenClaw Warboard (/plugins/clausequest, auth: gateway)"] -->|"Select Lease / Freelance MSA / SaaS Vendor OR paste clauses"| ENG["Deterministic ClauseEngine (src/core/clause-engine.ts)"]
  ENG -->|"Index §1..§N, chain triggers (§14.2 -> §19.4), scan injections, compute Decimal/UNCAPPED risk"| DB[("Plugin-Owned node:sqlite WAL")]

  U -->|"Play Round (Attack Open Vectors)"| GW["OpenClaw 2026.11.7 Gateway (--profile clausequest)"]
  GW -->|"Prompt ONLY OPEN/AT_RISK clauses + <untrusted_contract_text>"| ADV["Adversary Agent (isolated agentDir, agentToAgent: false, tools.deny)"]
  ADV -->|"Quiet guardrail: message_sending { cancel: true } if fake § or swapped $"| GW
  GW -->|"Update Warboard: §14.2 ATTACKED (-$850)"| U

  U -->|"Option A: Apply Structured Advocate Patch"| ENG
  ENG -->|"Deterministic seal => §14.2 SEALED ($850 -> $0) & pivot Adversary to NEXT OPEN vector!"| ADV

  U -->|"Option B: Submit Custom Free-Text Redline (<proposed_redline>)"| ADV
  ADV -->|"Audits user phrasing directly (bounded by concrete flaw type + verbatim quote; max 1 rebuttal)"| ENG
  ENG -->|"Exploit verified => keep AT_RISK | No exploit found => SEAL §14.2 & recalculate Decimal!"| U
  ENG -->|"0 Open Loopholes remaining"| EXP["Export Pre-Sign Redline Patch (.md + UPL Banner)"]
```

---

## 3. Clean Repo File Layout (`C:\Users\sagar\Projects\clausequest\`)

```text
clausequest/
├── openclaw.plugin.json          # id="clausequest", onStartup+tool/hook activation, contracts.tools + trustedToolPolicies
├── openclaw.profile.json5        # --profile clausequest: agentToAgent: false, visibility: "self", strict tools.deny, pinned Requesty model
├── package.json                  # "type": "module", engines >=24.16.0 <25 || >=26.1.0, deps: decimal.js, typebox ^1.4.2
├── tsconfig.json                 # Strict ESM NodeNext -> dist/
├── agents/
│   ├── adversary/{SOUL.md,AGENTS.md}  # Adaptive Landlord/Client/Vendor hunting OPEN vectors & auditing custom redlines (<4k chars)
│   └── advocate/{SOUL.md,AGENTS.md}   # Corner-coach generating structured counter-redlines (<4k chars)
├── skills/
│   └── clausequest-boss/SKILL.md      # Installable skill passing `openclaw skills check`
├── src/
│   ├── plugin/index.ts           # definePluginEntry: tools, trustedToolPolicy, quiet message_sending gate, RPCs, /plugins/clausequest route
│   ├── core/clause-engine.ts     # Deterministic § parser, chain map, injection scan, structured-patch seals, Decimal vs ⚠️ UNCAPPED math
│   ├── core/store.ts             # Clean node:sqlite WAL persistence (contracts, clauses, turns, patches)
│   └── ui/warboard.ts            # Self-contained HTML/CSS/vanilla-JS Tactical Duel Board served on /plugins/clausequest (zero React)
├── fixtures/
│   ├── manifest.json             # 3 negotiable contracts (Apartment Lease, Freelance MSA, SaaS/Vendor Agreement) + 10 benchmark contracts
│   └── replay/demo-turns.json    # Recorded replay responses for keyless `npm run demo:offline`
├── scripts/
│   ├── demo-offline.ts           # Keyless 127.0.0.1 loopback server + isolated Gateway runner (OFFLINE REPLAY MODE)
│   └── run-benchmark.ts          # 10-case Requesty comparison: single-prompt review vs ClauseQuest adaptive boss-fight -> runs/benchmark-*.jsonl
└── tests/
    └── clausequest.test.ts       # Single unified suite: Decimal/UNCAPPED math, structured patch vector lock, custom-redline Adversary audit flow, message_sending cancel, injection + tools.deny, auth: gateway + /reset safety, offline smoke
```

---

## 4. Key Implementation Details (`OpenClaw 2026.11.7` Verified)

1. **Cross-Agent Isolation (`docs/concepts/multi-agent.md`):** Explicitly configure `tools.agentToAgent.enabled: false`, `tools.sessions.visibility: "self"`, distinct `agentDir`s (`adversary` vs `advocate`), and `tools.deny: ["exec","process","read","write","edit","apply_patch","web_fetch","web_search","browser","sessions_history","sessions_send"]`, backed by `api.registerTrustedToolPolicy` (`id: "clausequest-isolation-gate"` declared in `openclaw.plugin.json`).
2. **Adaptive Attack-Vector Loop (`src/core/clause-engine.ts`) & Custom-Redline Split:**
   - Built-in contracts and pasted text split deterministically into numbered sections (`§\s*\d+(\.\d+)*`, `Section\s+\d+`, `Article\s+[IVX0-9]+`), falling back deterministically to `P-1`, `P-2`, ... paragraph chunks plus lightweight currency/keyword detection (`$`, `%`, `attorneys' fees`, `automatically renew`) when pasted text omits `§` markers.
   - Each risky clause maps deterministically to typed vectors (`DEPOSIT_TRAP`, `FEE_SHIFTING`, `AUTO_RENEWAL`, `INDEMNITY_UNCAPPED`, `IP_GRAB`, `SLA_CARVE_OUT`) + chain edges (`§14.2 ──▶ §19.4`), with `quantified_cents` (`decimal.js`) or `uncapped_flag` (`⚠️ UNCAPPED`).
   - **Structured `Advocate` Patches:** Deterministic! Selecting an `Advocate` structured patch updates `clause.status = 'SEALED'` and zeroes its quantified/uncapped exposure in `ClauseEngine`, causing `Adversary`'s next turn prompt to receive **only remaining `OPEN` clauses**.
   - **Custom Free-Text User Redlines (`Zero Regex Grading`):** We do **NOT** run keyword/regex rules over arbitrary user prose (`MISSING_CAP_OR_TIMELINE` deleted from `ClauseEngine`). Instead, `<proposed_redline>` passes directly to `Adversary`, which evaluates whether a concrete exploit exists (`UNCAPPED_COST`, `MISSING_DEADLINE`, `UNILATERAL_VETO`, `COLLATERAL_CLAUSE_§X`) citing exact words from `<proposed_redline>` or an `OPEN` clause. Capping custom rebuttal challenges at `1` follow-up revision prevents endless nitpicking while preserving real adversarial drama!
3. **Quiet Outbound Grounding Rail (`api.on("message_sending")`):** Wrapped in fail-closed `try/catch` checking `ctx.sessionKey?.startsWith("agent:adversary:")`. Cancels delivery (`{ cancel: true }`) if `Adversary` references a non-existent `§`, swaps dollar amounts (`$250` ↔ `$2,500`), or flips negations (`not`/`unless`). *(Silent safety rail supporting the Adaptive Boss-Fight headline.)*
4. **Simple Local Security & Clean Reset (Zero Ceremony Bloat):** `/plugins/clausequest` runs behind `api.registerHttpRoute({ path: "/plugins/clausequest", auth: "gateway", match: "prefix" })`; `/reset` restores initial unpatched contract exposure cleanly (zero `--skip` or `/reset`-to-win routes). No `senderIsOwner`, `assertOwnerCurrent`, or CAS `409` concurrency boilerplate.
5. **Requesty Setup & Free-Tier Discipline (`2026.11.7`):** Store capped `REQUESTY_API_KEY` in `C:\Users\sagar\.openclaw\.env`, onboard with `--auth-choice requesty-api-key` (`requesty-oauth` absent in `2026.11.7`), run `openclaw --profile clausequest models list --provider requesty --refresh`, and pin a fast free/low-cost text policy instead of paid `requesty/claude-sonnet-5-5`.
