# Execution Plan — OpenClaw Challenge: Round 2 (`ClauseQuest v3`, `73h` Sprint)

> **Planning Timestamp:** `Mon, Dec 21, 2026 12:30 IST` (`~73h` remaining until close at **`Thu, Dec 24, 2026 13:29 IST`** / `Dec 23 23:59 PST`)  
> **Target Project:** **`ClauseQuest v3`** (*Adaptive Contract Boss-Fight* · Track: **`A Clawmas Miracle`** · Eligible: `$1,000` Track + `+$2,000` Best Overall = **`$3,000` Requesty credits** + `DEV++`)  
> **Lean Scope:** `~10–12h` focused build + `~6–8h` `10`-case benchmark, `opening.gif`, `<= 2:30` video, early DEV publish & clean-room verification = **`~16–20h` total execution** inside `~73h` wall clock.  
> **Mandatory Concept Freeze (`>= 72h` Gate):** Lock `ClauseQuest v3` concept **today (`Dec 21`)** — zero feature creep after Hour 4.

---

## 1. Phase-by-Phase Execution Schedule (`Dec 21` → `Dec 24 13:29 IST`)

### Phase 1 — `Mon, Dec 21` (`~4–5h` focused): Key Lockdown + Hour 0–4 Adaptive Boss-Fight Spike
- **Hours `0.0–1.0` — Requesty & Repo Setup (Commit #1):**
  1. Provision dedicated `REQUESTY_API_KEY` at `app.requesty.ai` with hard spend cap; write strictly to `C:\Users\sagar\.openclaw\.env` (never committed, never exposed in transcripts).
  2. Configure isolated `--profile clausequest`: `openclaw --profile clausequest onboard --auth-choice requesty-api-key`, `openclaw --profile clausequest gateway restart`, run `openclaw --profile clausequest models list --provider requesty --refresh`, and **explicitly override paid `requesty/claude-sonnet-5-5` default** to a verified free/low-cost fast text model (`openclaw --profile clausequest models status`).
  3. Initialize fresh git repo (`C:\Users\sagar\Projects\clausequest`, MIT `LICENSE`, `.gitignore`, `.gitattributes`, ESM `package.json` with `"node": ">=24.16.0 <25 || >=26.1.0"`, pure-JS deps **`decimal.js`**, **`typebox` `^1.4.2`** — zero `better-sqlite3`, zero `pdfjs-dist` blocker). **Commit #1.**
- **Hours `1.0–4.0` — HARD 4-HOUR FALSIFIER SPIKE (Commits #2–3):**
  1. Scaffold `openclaw.plugin.json`, isolated `Adversary` & `Advocate` `agentDir`s (`tools.agentToAgent.enabled: false`, `sessions.visibility: "self"`, `tools.deny`), deterministic clause-vector engine (`src/core/clause-engine.ts`), and `api.registerHttpRoute({ path: "/plugins/clausequest", auth: "gateway", match: "prefix" })`.
  2. Verify live adaptive 2-turn gameplay on Requesty:
     - **Turn 1:** `Adversary` strikes `§14.2` (`-$850` repair deduction from `$2,000` deposit).
     - **Structured Patch + Adaptive Pivot:** Applying `Advocate`'s structured patch seals `§14.2` in `ClauseEngine`, and `Adversary` **adapts live** along linked clauses (`§14.2 ──▶ §19.4`) to attack `§19.4` (uncapped legal fees) or `§22` (60-day auto-renewal).
     - **Custom Free-Text Redline Exploit Test:** Pass a deliberately vague user redline (*"landlord handles emergencies"*) **directly to `Adversary`** inside `<proposed_redline>` (zero brittle TypeScript regex rules!) bounded to `4` typed flaw categories (`UNCAPPED_COST`, `MISSING_DEADLINE`, `UNILATERAL_VETO`, `COLLATERAL_CLAUSE_§X`), exact verbatim quotes, and a **`1`-rebuttal cap per clause** so players cannot hit infinite nitpicking loops; verify an airtight custom redline seals cleanly.
  3. **Falsifier Pivot Rule:** Pivot to backup `DealSpar` at Hour 4 ONLY if `Adversary` fails to pivot around a sealed clause in `> 2/5` live runs OR Requesty turn latency exceeds `12s/turn`.

### Phase 2 — `Tue, Dec 22` (`~6–8h` focused): Tactical Warboard, Safety Rails, Offline Replay & Unified Tests
- **Morning (`~3.5h`, Commits #4–6) — Full Core Game Loop & Tactical Duel Board:**
  1. Load **3 realistic bilaterally negotiated contracts** (**Apartment Lease `$2,000`**, **Freelance Client MSA `$3,500`**, **SaaS / Vendor Services Agreement `$5,000`**) + **Raw Contract Text Paste Box** (`<untrusted_contract_text>` isolation wrapper + override-phrase injection alert `INJECTION_ATTEMPT_DETECTED`).
  2. Complete `ClauseEngine` (`decimal.js` integer cents separating **`Quantified Exposure ($)`** vs **`⚠️ UNCAPPED Traps`**, open/sealed clause nodes + `Chain Trigger` links like `§14.2 ──▶ §19.4`, plus deterministic `P-1`/`P-2` paragraph fallback + keyword/currency scan for pasted contracts lacking `§` symbols).
  3. Wire quiet `api.on("message_sending")` `{ cancel: true }` quote/dollar grounding rail + `api.registerTrustedToolPolicy` (`clausequest-isolation-gate`) + `Advocate` structured counter-redline generator + unified **Pre-Sign Redline Patch (`.md`)** export (with permanent UPL banner).
  4. Polish `/plugins/clausequest` as a crisp **Tactical Contract Duel Board** (Boss HP `$ At Risk` bar, clickable clause nodes flipping `RED → AMBER → GREEN`, live `⚡ PIVOT` animation across chained clauses, custom redline box, and clean `[New Round]` reset restoring baseline risk — zero `/reset`-to-win routes and zero concurrent CAS `409` ceremony!).
- **Afternoon/Evening (`~3–4h`, Commits #7–9) — `SKILL.md`, `--offline-fallback` & Unified Test Suite:**
  1. Add `skills/clausequest-boss/SKILL.md` passing `openclaw --profile clausequest skills check` (also playable directly through OpenClaw agent chat/skill tools).
  2. Build `scripts/demo-offline.ts` (`npm run demo:offline`): starts a zero-dependency `127.0.0.1` loopback OpenAI-compatible replay server wired to isolated `--profile clausequest-demo` so judges with `REQUESTY_API_KEY` unset run the **real Gateway, real isolated agents, real Warboard, and real `ClauseEngine`** (`OFFLINE REPLAY MODE` banner visible).
  3. Write and pass **`tests/clausequest.test.ts`** (single lean unified suite): deterministic `Decimal` & `⚠️ UNCAPPED` math, structured patch vector sealing (`SEALED` excluded from `Adversary` targets), bounded `Adversary` exploit contract for custom redlines, `message_sending` fake-`§` cancellation, prompt-injection detection + `tools.deny`, `auth: "gateway"` + `/reset` integrity, and `--offline-fallback` smoke check.
  4. *(Optional Tier-1 Bonus ONLY if all above is green cleanly)*: Add optional `.txt`/`.md` drag-drop file import or clean searchable-PDF drop behind fail-closed fallback. Never jeopardize Phase 3 for PDF edge cases.

### Phase 3 — `Wed, Dec 23` (`~5–7h` focused): Live `10`-Case Benchmark, Visuals, `<= 2:30` Video & EARLY DEV Publish
- **Morning (`~1.5h`, Commit #10) — `10`-Case Compound Loophole Benchmark (`scripts/run-benchmark.ts`):**
  - Run `10` documented multi-clause trap contracts (`fixtures/manifest.json`: `public_real_sample` + `documented_synthetic_trap`, throttled `< 15 RPM` across `~40–60` Requesty calls) comparing **Single-Prompt Review** vs **`ClauseQuest v3`** (`runs/benchmark-*.jsonl`).
  - Publish **only** exact observed logged metrics (Primary Trap Found, Secondary Adaptive Pivot Found, Custom-Redline Gap Exploits, Invented `§` / Guessed `$`).
- **Midday (`~3h`) — Visuals, `Agent Session` & `<= 2:30` Video (Retake Gate):**
  1. Capture **`docs/assets/opening.gif`** (`$2,000` Boss HP bar -> `§14.2` patched -> `⚡ PIVOT` to `§19.4` -> all sealed to `$0`) + **`docs/assets/cover-1000x420.png`**.
  2. Export & scrub one live session showing the `§14.2 -> §19.4` adaptive pivot + custom-redline exploit to `https://dev.to/agent_sessions/new` (**Make Public**; confirm `0` API keys or local paths).
  3. Record **`<= 2:30`** demo video and pass all **10 Unforgiving Retake Gate checks (§3)**.
- **Late Afternoon / Evening (`~1.5h`, Commit #11+) — Push & EARLY DEV Publish (`>= 14h` Before Deadline):**
  1. Push clean public repo (`>= 8` atomic commits), set GitHub **`description`** and **`homepage`**, verify top-20-line visual `README.md` + clean-room `git clone && npm install && npm test && npm run demo:offline`.
  2. **Publish DEV post on `Wed, Dec 23` evening IST** (`#openclawchallenge`, Main Track **`A Clawmas Miracle`**, **`## North Pole Security` deleted**), share on X tagging `@openclaw` so organic `positive_reactions_count` builds overnight (`oc_contest_rules_8592.txt:83`).

### Phase 4 — `Thu, Dec 24` (`09:00–12:00 IST`, `~1.5h` buffer): Rested Final Verification
- Incognito browser audit of DEV post, embedded video, GitHub links, public `Agent Session`, and clean-room clone (`>= 90m` buffer before **`13:29 IST`** hard close).

---

## 2. Scope-Cut Ladder (`8–12h` Core Protection)

| Tier | Features | Policy |
|---|---|---|
| **Tier 0 (Never Cut)** | 3 negotiable built-in contracts (Lease, Freelance MSA, SaaS/Vendor Agreement) + raw paste box; `ClauseEngine` (`Quantified $` vs `⚠️ UNCAPPED`, chained vector state, structured patch sealing); isolated `Adversary`/`Advocate` `agentDir`s (`tools.deny`, `agentToAgent: false`); **adaptive loophole pivot** + **LLM-judged custom-redline exploit**; quiet `message_sending` quote/math rail; `/plugins/clausequest` Tactical Duel Board (`auth: "gateway"`); `SKILL.md`; `--offline-fallback`; unified `tests/clausequest.test.ts`; live `10`-case benchmark; `<= 2:30` video + UPL banner. | Non-negotiable core. |
| **Tier 1 (Only If Tier 0 + Tests Green Early)** | Drag-drop `.txt`/`.md` upload; clean searchable-PDF upload (`pdfjs-dist` with fail-closed `<100 chars/page`); animated `opening.gif` (static side-by-side PNG fallback if tight). | Add only after Tier 0 works cleanly. |
| **Tier 2 (Explicitly Banned Bloat)** | Travel insurance / adhesion contracts, regex grading of free-text user redlines, `senderIsOwner`/`assertOwnerCurrent`/`409` CAS double-patch locks, `sha256File` disk TOCTOU ceremony, `.tmp`/`fsync`/`rename`, hash-chained `audit_log`, `openclaw cron` alerts, React SPA, `better-sqlite3`, Docker, NVIDIA OpenShell. | **Deleted permanently.** |

---

## 3. Unforgiving 10-Item Video Retake Gate (`<= 2:30` Hard Target)

> **Policy (`HACKATHON_LOSS_MEMORY.md` §5 Gate 6):** Retake immediately if **any** item fails:
1. **Zero Empty / `0/N` Counters** on Boss HP, Open Loopholes, or Benchmark Table.
2. **Audio-Screen Sync (`<= 1.0s`)** between voice narration and screen clicks/pivots.
3. **Every Mentioned Proof Panel Clicked Open (`>= 3s`)** (live Warboard pivot, Gateway terminal/log proof, `npm run demo:offline`, benchmark table, public `Agent Session`).
4. **Zero On-Camera Errors or Red Key Walls** (`"API key missing"` / unhandled errors).
5. **Crisp Pronunciation** of **`ClauseQuest`**, **`OpenClaw`**, **`Requesty`**, and section IDs (`§14.2`, `§19.4`).
6. **Zero Overlays or Popups** (Incognito, bookmarks hidden, Windows Do Not Disturb ON, terminal font `>= 16pt`).
7. **Duration `<= 2:30`** (`ffprobe` verified, crisp 20s hook, clear OpenClaw runtime proof).
8. **Zero Leaked Secrets / Honest Replay Labeling** (`~/.openclaw/.env` hidden; `--offline-fallback` visibly badged `OFFLINE REPLAY MODE`).
9. **Exact URLs & Zero Placement Claims** (`0` `"Top X"` / `"#1"` claims).
10. **First-20s Plain-English & 720p Readability** (zero backend jargon in `0:00–0:20`).
