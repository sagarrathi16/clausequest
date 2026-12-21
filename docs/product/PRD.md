# Product Requirements Document — ClauseQuest v3

- **Event / Edition:** OpenClaw Challenge: Round 2 (`DEV Community` / `MLH`, `Dec 16, 2026 12:00 PM PST` – `Dec 23, 2026 11:59 PM PST` / `Dec 24, 2026 01:29 PM IST`)
- **Product Name:** **`ClauseQuest`** *(exact 2-word name; `v3` Adaptive Contract Boss-Fight)*
- **Plain-English One-Liner (15-Second Owner Test):** Paste any lease, freelance MSA, or vendor agreement into OpenClaw and fight an adversarial Landlord or Client bot before you sign—every loophole you patch forces the bot to hunt a different clause until zero traps remain.
- **Permanent UPL Framing:** *"Educational contract-clause simulation only — not legal advice."*
- **Target Main Track & Prize Scope:** **`A Clawmas Miracle`** (`$1,000` Requesty credits + `DEV++` + Winner Badge, eligible for `+$2,000` **Best Overall** = **`$3,000` total Requesty credits**). **India residency excludes `North Pole Security Award` (`NVIDIA DGX Spark`)** — OpenShell stripped by default.
- **Status:** `updated-for-gate-e` (`2026-12-21 12:30 IST`, `~73h` remaining)

---

## 1. Executive Summary & Differentiation (`n = 118` Live Cohort)

### 1.1 Why `ClauseQuest v3` Beats `v2` and Stands Out From `Hush` & `QuoteGuard`
- **Problem With `v2`:** `v2` framed Gateway outbound hook cancellation (`message_sending -> { cancel: true }`) and a 30-case citation ablation as the headline—echoing `A Clawmas Miracle` leader `@kakeroth/hush` (`♥32–37`) and colliding with `Workshop Wonders` quote checkers (`QuoteGate`, `QuoteGuard`). Meanwhile, non-negotiable adhesion examples ("Travel Insurance"), fragile free-text regex checks, and single-player `CAS`/`TOCTOU`/`fsync` ceremony bloated build scope.
- **The `v3` Upgrade (`A Clawmas Miracle` Focus):**
  1. **Three Real Negotiable Contracts + Paste Box (Zero Day-1 PDF Friction):** Built-in **Apartment Lease (`$2,000` Deposit)**, **Freelance Client MSA (`$3,500` Scope & IP)**, and **SaaS / Vendor Services Agreement (`$5,000` Liability & Auto-Renewal)** plus a **raw contract text paste box** (`pdfjs-dist` stays strictly optional post-MVP polish after core gameplay + video are complete).
  2. **Adaptive Chained-Clause Pivot:** Clauses model real chain triggers (`§14.2 ──▶ §19.4`). When `Advocate`'s structured patch seals `§14.2`, `ClauseEngine` locks `§14.2` as **`SEALED`** (`$850` restored) and passes only remaining open vectors to **`Adversary`**, which **adapts live** to strike `§19.4` (*Uncapped Legal Fee Shifting*) or `§22` (*60-Day Automatic Renewal*).
  3. **AI-Native Custom-Redline Counter-Attack (Zero Brittle Regex Grading):** Structured `Advocate` patches close vectors deterministically in `ClauseEngine`. **Custom free-text user redlines pass straight to `Adversary` to attempt a genuine exploit** (bounded by exact quoting + typed flaw categories and a 1-rebuttal round cap so `Adversary` cannot invent nitpicks or deadlock the player).
  4. **Load-Bearing OpenClaw Without Bloat (`G2`):** Isolated `Adversary` and `Advocate` `agentDir`s (`tools.agentToAgent.enabled: false`, `tools.deny`), Gateway Warboard via `api.registerHttpRoute({ path: "/plugins/clausequest", auth: "gateway" })`, `api.registerTrustedToolPolicy`, quiet `message_sending` quote/dollar rail (`{ cancel: true }`), `SKILL.md` (`clausequest-boss`), keyless `--offline-fallback`, and a scrubbed public `dev.to/agent_sessions/new` trace.

### 1.2 Top-4 Saturated Round 2 Clichés Rejected
1. **OpenShell / Bash & Approval Cages (`65/118` cite OpenShell/security):** Avoids crowded `DGX Spark` chase (India excluded) and `GuardrailPilot` fatigue.
2. **Ops / Log / Issue Triage Briefs:** Avoids `SentinelOps` SRE ChatOps clichés.
3. **CI / Dep / Static Quote Checkers (`QuoteGate`, `QuoteGuard`):** Avoids static table/citation comparison; delivers dynamic multi-turn adversary adaptation.
4. **Holiday Gift / Toy-Drive / Passive Deadline Trackers (`Clawback`):** Avoids `ReturnClock` collision and decorative holiday wrappers; competes in wide-open **`A Clawmas Miracle` (`11/118` entries)**.

---

## 2. Core User Journey & State Machine

1. **Select or Paste Contract (`5s` Start):** Open `/plugins/clausequest` inside OpenClaw Control UI (`ws://127.0.0.1:18789`). Pick 1 of 3 negotiable built-in contracts (Apartment Lease, Freelance MSA, SaaS/Vendor Agreement) or paste raw contract clauses. Deterministic `ClauseEngine` indexes clauses (`§1`–`§N`), detects override strings (`INJECTION_ATTEMPT_DETECTED`) inside `<untrusted_contract_text>`, maps open attack vectors + chain triggers (`§14.2 ──▶ §19.4`), and computes **`Quantified ($ Decimal)`** + **`⚠️ UNCAPPED`** exposure (`decimal.js`).
2. **Turn 1 — `Adversary` Strikes:** `Adversary` (`SOUL.md` Landlord / Client / Vendor) picks the highest-damage `OPEN` vector (`§14.2`, `-$850` Dec 24 emergency repair). Quiet `message_sending` verification ensures cited `§` ID, verbatim span, and numbers match real contract text.
3. **Player + `Advocate` Counter-Move:** Player either clicks **`Advocate`'s structured counter-redline** OR writes a **custom plain-English redline**.
4. **Deterministic Structured Patch vs. `Adversary` Custom-Redline Challenge:**
   - **Structured `Advocate` Patch:** `ClauseEngine` applies the pre-verified delta deterministically, sets `§14.2` to **`SEALED`**, drops `$ At Risk`, and triggers **`Adversary` Turn 2** against remaining `OPEN` clauses (`§19.4` / `§22`!).
   - **Custom Free-Text User Redline:** No fragile regex rules! `ClauseReferee` wraps `<proposed_redline>` cleanly and asks `Adversary` to audit it against concrete loophole types (`MISSING_CAP`, `MISSING_TIMELINE`, `UNILATERAL_VETO`, `COLLATERAL_CLAUSE_§X`) citing exact words from the text. If `Adversary` lands a valid exploit (`exploit_found: true` + verified span), `§14.2` stays `AT_RISK` for a targeted follow-up edit (`max 1` rebuttal before sealing on player revision); if `Adversary` finds zero valid exploits, `§14.2` transitions cleanly to **`SEALED`** and `decimal.js` updates `$ At Risk` deterministically!
5. **Victory & Pre-Sign Redline Patch Export:** Once `Open Loopholes === 0`, clicking `[Export Redline Patch]` (served behind `auth: "gateway"`, with `/reset` strictly restoring unpatched baseline exposure — zero bypasses) emits a clean `.md` negotiation addendum prefixed with the UPL disclaimer.

---

## 3. Lean Functional & Non-Functional Requirements

| ID | Requirement | Rubric / Anti-Loss Tie | Verification |
|---|---|---|---|
| **`FR-001`** | **Isolated Dual-Agent Arena:** `Adversary` and `Advocate` run in separate `agentDir`s (`tools.agentToAgent.enabled: false`, `tools.sessions.visibility: "self"`, `tools.deny` stripping shell/FS/web/history tools) + `registerTrustedToolPolicy`. | Meaningful OpenClaw (`G2`), Injection safety | `tests/clausequest.test.ts` + live Gateway |
| **`FR-002`** | **Adaptive Loophole Pivot & AI-Judged Custom Redlines:** Structured `Advocate` patches seal vectors deterministically in `ClauseEngine` and force `Adversary` to pivot along remaining/chained clauses; free-text custom user redlines pass straight to `Adversary` for bounded, quote-verified exploit evaluation (zero fragile regex heuristics on user English). | `A Clawmas Miracle` novelty & `"wow"` factor | `tests/clausequest.test.ts` + live Requesty demo |
| **`FR-003`** | **Quiet Gateway Quote & Math Guardrail (`message_sending`):** `api.on("message_sending")` returns `{ cancel: true }` if `Adversary` fabricates a `§` ID, swaps digits (`$250` ↔ `$2,500`), or flips negations (`not`/`unless`). | Meaningful OpenClaw (`G2`), Citation grounding | `tests/clausequest.test.ts` |
| **`FR-004`** | **Deterministic `Decimal` Two-Tier Risk Meter:** `decimal.js` / integer cents tracks `Quantified ($)` separately from `⚠️ UNCAPPED` traps (`0` LLM arithmetic) + `Open Loopholes` count. | `Mandi Nyay` math honesty | `tests/clausequest.test.ts` |
| **`FR-005`** | **3 Negotiable Built-In Contracts + Raw Paste Box + Prompt-Injection Scanner:** Pre-loaded Apartment Lease, Freelance MSA, and SaaS/Vendor Agreement + raw paste input wrapped in `<untrusted_contract_text>` flagging override attempts (`INJECTION_ATTEMPT_DETECTED`). | Practical realism, zero `pdfjs-dist` Day-1 trap | `tests/clausequest.test.ts` |
| **`FR-006`** | **Native Tactical Warboard (`api.registerHttpRoute`), Gateway Auth & Clean Reset:** Self-contained UI at `/plugins/clausequest` (`auth: "gateway"`), clean `/reset` restoring unpatched baseline exposure (zero CAS `409` or `assertOwnerCurrent` ceremony, zero `/reset`-to-win shortcuts), permanent UPL banner. | Zero React SPA (`G5`), lean scope | `tests/clausequest.test.ts` |
| **`FR-007`** | **Installable `SKILL.md` + Keyless `--offline-fallback` + `10`-Case Benchmark:** `skills/clausequest-boss/SKILL.md` passes `openclaw skills check`; `npm run demo:offline` runs real Gateway + loopback replay (`OFFLINE REPLAY MODE`); `scripts/run-benchmark.ts` logs `10`-case live Requesty comparison (`runs/benchmark-*.jsonl`). | Reproducibility, honest metrics | `npm test`, `npm run demo:offline`, `runs/benchmark-*.jsonl` |
| **`NFR-001`** | **Zero Native Addons & Requesty Cost Safety:** Node `>=24.16.0 <25 || >=26.1.0` (`node:sqlite`, `decimal.js`, `typebox ^1.4.2` only — zero `node-gyp`/Docker); `REQUESTY_API_KEY` in `~/.openclaw/.env` pinned to free/low-cost policy (explicitly overriding `2026.11.7` paid `claude-sonnet-5-5` default). | Cost safety (`RT-10`), clean-room install | `openclaw models status` + clean clone check |

---

## 4. Benchmark Target & Explicit Day-1 4-Hour Falsifier

- **10-Case Compound Loophole Benchmark (`scripts/run-benchmark.ts`, `ASSUMPTION` prior to execution):**
  Evaluates **Single-Prompt Review** vs **`ClauseQuest v3`** across `10` documented multi-clause negotiable contracts (`fixtures/manifest.json` separating `public_real_sample` vs `documented_synthetic_trap`). Records exact observed counts for **Primary Trap Found**, **Secondary Adaptive Pivot Found (`§19.4` / `§22` post-fix)**, **Custom-Redline Gap Exploits**, and **Invented `§` / Guessed `$` Claims** — publishing **only** logged `runs/benchmark-*.jsonl` numbers.
- **Hour 0–4 Falsifier Trigger:** Pivot to backup `DealSpar` at Hour 4 ONLY if `Adversary` fails to pivot around a newly `SEALED` clause in `> 2/5` live Requesty turns OR live Requesty turn latency exceeds `12s/turn`.
