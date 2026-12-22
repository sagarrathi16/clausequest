# ClauseQuest

**Your lease looks fine. ClauseQuest still finds the clause that bites back.**

A dual-chat contract negotiation desk built on **OpenClaw** that pits an isolated virtual **Landlord** (Client or Vendor) against a private **Advocate** coach on your side, checks every quote and dollar figure outside the model, **refuses to edit a word until the other side explicitly agrees**, and hands you a red-to-green **Track changes** addendum before you sign.

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE) [![Node 24%2B](https://img.shields.io/badge/node-%3E%3D24.16-339933.svg)](./package.json) [![OpenClaw 2026.11.7](https://img.shields.io/badge/OpenClaw-2026.11.7-0B57D0.svg)](https://openclaw.ai) [![Requesty Free Tier](https://img.shields.io/badge/Requesty-%240%20free%20tier-0f766e.svg)](https://requesty.ai) [![Tests 20/20](https://img.shields.io/badge/tests-20%2F20%20pass-137333.svg)](./tests/clausequest.test.ts)

**[Demo Video (`2:09`)](https://www.youtube.com/watch?v=ock7TL1pons)** · **[Live Run Transcript (`26` turns)](./docs/assets/agent-session-scrubbed.md)** · **[Track Changes View](./docs/submission/screenshots/19-doc-track-changes.png)** · **[OpenClaw Profile](./openclaw.profile.json5)**

> *Educational contract-clause simulation only — not legal advice.*

![ClauseQuest v4 live walkthrough: upload a lease, start on standalone §22, debate the Landlord across linked replies, ask your private Advocate coach, switch to §19.4 once agreed, draft §14.2 from your chat, and compare original red text against green Track changes](./docs/assets/opening.gif)

---

## Why People Actually Use ClauseQuest

Most contract chatbots chase one scary bullet list. Real people close the tab after five seconds because nobody knows what to email back — and the moment a Landlord pushes back, a polite summary falls apart.

ClauseQuest is built around the opposite rule: **one clause you actually win under pushback beats ten chatbot warnings you never send.**

| What goes wrong with typical contract chatbots | What ClauseQuest does instead |
|---|---|
| Flags the loudest clause and stops thinking | **Follows the chain.** Close `§22` and the Landlord pivots straight to `§19.4` (uncapped fees), then `§14.2` (emergency repairs). |
| Tells you *"negotiate this"* — leaves you alone | **Rehearses pushback live.** Argue in plain English against an in-character counterparty before you email the real one. |
| Praises vague fixes like *"make fees reasonable"* | **Breaks sloppy wording first.** Rejects missing deadlines, uncapped costs, unilateral vetoes, and cross-clause loopholes. |
| Quietly rewrites the contract even if nobody would sign it | **Locked until both sides agree.** Arguing never changes the lease; only accepted formal wording turns green. |
| One prompt role-plays both sides (leaks hints, invents quotes) | **Real wall between agents.** Two isolated OpenClaw workspaces (`agentToAgent: false`) plus a fail-closed quote and dollar check. |
| Silently truncates long PDFs to a fixed few clauses | **Reads the whole document.** Pure-JS `pdfjs-dist` extracts up to 80 clauses and skips titles and preambles as fake traps. |

---

## How It Works (4 Simple Steps)

```mermaid
flowchart LR
  A["1. Drop In Any Contract<br/>PDF, TXT, MD, or paste<br/>(up to 80 clauses, order by link)"] --> B["2. Debate & Coach<br/>Argue Landlord right side;<br/>Ask Advocate privately left"]
  B --> C["3. Verify Outside the Prompt<br/>Check § IDs, exact $ math,<br/>quotes & mutual agreement"]
  C --> D["4. Red → Green Addendum<br/>Track changes inline +<br/>export pre-sign .md"]
```

If a clause isn't agreed, it stays red. If a Landlord reply invents a clause number or swaps a dollar figure, the guardrail cancels it before it renders.

---

## What Happened on a Live `$2,000` Lease (`26` Turns)

Target: Built-in **Apartment Lease** (`$2,000.00` security deposit, `3` chained traps; tagged `documented_synthetic_trap` in [`fixtures/manifest.json`](./fixtures/manifest.json)).  
Run: Live OpenClaw `2026.11.7` Gateway (`cq-bfe9d0cd`) on `requesty/requesty-free` (**`$0.00` spent**, `2026-12-21T17:32Z → 18:20Z`, `0` page errors, `0` canned fallbacks).

| Outcome | Result | What happened |
|---|---:|---|
| **Agreed Clauses** | **`3 / 3`** | Dependency-first order: **`§22` → `§19.4` → `§14.2`** (`$2,000.00` → **`$0.00`** at risk) |
| **Protected Value** | **`$2,000.00`** | Replaced `$1,150` rollover penalty, uncapped legal fees, and open-ended repair deductions |
| **Private Coach Turns** | **`3`** | Hidden from Landlord (`channel: "private_coach"`); converted chat terms into formal prose |
| **Quote & Dollar Checks** | **`100%`** | Every `adversary` and `advocate` model turn passed (`groundingStatus: "VERIFIED"`) |

- **`§22` (Auto-Renewal, standalone):** Debated 3 turns until Landlord admitted the penalty floor; private Advocate flagged it as disproportionate; formal draft (`30`-day notice, `3%` cap, `$0` penalty) passed sign-off and cut risk from **`$2,000`** to **`$850`**.
- **`§19.4` (Uncapped Legal Fees, linked to `§22`):** Direct **Draft formal clause** proposed a mutual `$500` cap with `15`-day cure notice and minor-claim exclusion. Agreed on turn 1; uncapped traps dropped **`1 → 0`**.
- **`§14.2` (Emergency Repairs, dependent on `§19.4`):** Debated directly without Advocate first until Landlord named concrete terms (`$850` cap, `24h` notice, `14`-day itemized receipts); formal draft blocked `§19.4` double-dipping and closed the lease at **`$0.00`**.
- **Honest rough edges from the live free-tier run:** One transient HTTP `503` occurred during `§19.4` pivot recovery and cleared on retry; `requesty-free` echoed `"Section XX"` on the `§22` draft header and `"uncapped $0.00 fee shift"` on the `§19.4` opening. Left unedited rather than polished over.

| Upload PDF, TXT, or MD | `§22` Agreed → `§19.4` Switch | Private Advocate Coach |
|---|---|---|
| ![Upload PDF, TXT, or MD modal with paste box and Load injection test](./docs/submission/screenshots/00-upload-contract.png) | ![§22 agreed with risk dropped to $850 and live focus switched to §19.4](./docs/submission/screenshots/07-22-agreed-pivot-19-4.png) | ![Private Advocate coach card invisible to Landlord with formal draft ready](./docs/submission/screenshots/06-22-advocate-coach.png) |

---

## Does It Beat a One-Shot Chatbot Summary?

Same free Requesty model pool, same multi-trap contracts (`fixtures/manifest.json`, `documented_synthetic_trap`):

| Same free models, same contracts | Caught both traps | Pushed back on vague edits | Ungrounded quotes shown |
|---|---:|---:|---:|
| One-shot contract summary (`n = 8`, `bm-01`–`bm-08`) | `3 / 8` | `0 / 8` | `2 / 8` |
| **ClauseQuest `v4` (`n = 8`, live Requesty)** | **`8 / 8`** | **`8 / 8`** | **`0 / 8`** |

*Measured live on **2026-12-22** against `requesty/requesty-free` (`4×` `nvidia/nemotron-3-ultra-550b-a55b`, `4×` `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`; `$0.00` spent). Includes commit `c226285`'s full `attackLine` grounding check. Cases `bm-09` and `bm-10` paused cleanly on Requesty's rolling free-model HTTP `429` limit (resume: `node scripts/run-benchmark.ts --resume runs/benchmark-2026-12-22T05-14-50-384Z.jsonl`). Raw `runs/*.jsonl` files stay gitignored locally. Earlier full 10-case `v3` reference run (**2026-12-21**): `10/10` pivots, `10/10` sloppy edits caught, `0/10` delivered ungrounded claims.*

---

## Verify in 2 Minutes (No API Key Needed)

1. **Clone, build, and run all `20 / 20` tests:**
   ```bash
   git clone https://github.com/sagarrathi16/clausequest.git
   cd clausequest
   npm install && npm run build && npm test
   ```
2. **Run the offline replay smoke test (`§22 → §19.4 → §14.2`, `0` emojis):**
   ```bash
   node scripts/demo-offline.ts --smoke
   ```
3. **Launch the full interactive Dual-Chat Desk in `Replay` mode:**
   ```bash
   npm run demo:offline
   ```
   Open `http://127.0.0.1:18799/plugins/clausequest` — visibly badged **`Replay`** (`DETERMINISTIC`, never disguised as `VERIFIED`).
4. **Read the full redacted live `v4` transcript:** [`docs/assets/agent-session-scrubbed.md`](./docs/assets/agent-session-scrubbed.md) (all `26` turns, `bm-01`–`bm-08` summary, and CLI prompt-injection check).

---

## Run It Live on Requesty / OpenClaw

Requires **Node.js `>= 24.16` (or `>= 26.1`)**. Zero Docker, zero native C++ addons.

| Command | What it does |
|---|---|
| `npm run demo:offline` | Keyless local replay server at `http://127.0.0.1:18799/plugins/clausequest` |
| `npm run demo:live` | Hits Requesty directly with `REQUESTY_API_KEY` (no Gateway setup) |
| `openclaw --profile clausequest gateway --port 47066` | Full native OpenClaw `2026.11.7` Gateway (`openclaw.profile.json5`) |
| `npm run benchmark` | Runs the 10-case live Requesty survival benchmark (`runs/benchmark-*.jsonl`) |
| `npm test` | Runs all `20 / 20` `node --test` unit, isolation, PDF, SQLite & UI checks |

*Store a spend-capped `REQUESTY_API_KEY` only in `~/.openclaw-clausequest/.env` (never commit `.env`). Free-tier `requesty/requesty-free` overrides OpenClaw's paid `claude-sonnet-5-5` default.*

---

## Built for OpenClaw Challenge: Round 2 (`A Clawmas Miracle`)

- **Two isolated OpenClaw agents (`adversary` / `advocate`):** separate `agentDir`s, `agents.ownership: "explicit"`, `agentToAgent: false`, and `tools.deny` so the Landlord never reads your private coaching.
- **`clausequest-isolation-gate` + `6` typed TypeBox tools:** blocks shell, file, web, and cross-agent reads; only `advocate` edits agreed clauses (`clausequest_draft_clause`, `clausequest_apply_patch`).
- **`message_sending` guardrail:** cancels ungrounded clause IDs, swapped `$` amounts, non-verbatim quotes, and flipped negations fail-closed.
- **Disclosures:** Live runs use **Requesty** (`requesty/requesty-free`, `$0.00` spent). Libraries: `openclaw 2026.11.7`, `pdfjs-dist`, `decimal.js`, `typebox`, `node:sqlite`. Google Antigravity assisted with coding and debugging. All 3 built-in contracts and 10 benchmark cases are tagged `documented_synthetic_trap`.

---

<details>
<summary><strong>Technical details (for reviewers who want to dig deeper)</strong></summary>

### Cross-Clause Surprise Catch (`gemma-4-31b-it` Discovery)
On a `§14.2`-only redline capping emergency repairs at `$150` with 24-hour notice and receipts, Requesty's `google/gemma-4-31b-it` rejected the seal and cited `§19.4`: *"While the repair cost is capped at $150, §19.4 allows me to charge unlimited legal and collection fees to enforce any dispute."* That drove support for concrete `COLLATERAL_CLAUSE_<real id>` flaw categories in `validateCustomRedlineAudit`.

### Parser, Grounding & State Hardening
- **Multi-format PDF & text parser (`src/core/pdf-extract.ts`, `src/core/clause-engine.ts`):** `8 MB` / `40`-page cap, fails closed on `< 80` selectable chars (image-only scans), supports `§`, `Section`, `Article`, `Clause`, `1. / 1.1`, `ALL-CAPS`, and vertical-gap `P-N` fallback up to **`80` clauses**; strips Markdown headings/escapes and excludes short titles and party-intro preambles from fake risk cards while keeping them losslessly in `fullText`.
- **Dependency-first ordering (Kahn topological sort):** Independent clauses come first; linked clauses come last (`§22 → §19.4 → §14.2`, `§15.2 → §11.3 → §7.1`, `§18.3 → §12.1 → §8.4`).
- **Strict mutual-agreement gate (`src/plugin/register.ts`):** Zero auto-sealing on vague rebuttals; single write path runs only when `exploitFound === false` AND full `attackLine` prose passes `verifyAdversaryMessage` (`c226285`).
- **Fail-closed API error handling:** HTTP `429`/timeout surfaces explicit `RATE_LIMITED` / `CONNECTION_FAILED` errors — zero duplicate turns, zero canned replies, zero fake `VERIFIED` badges.
- **Persistence & verification:** Additive `v3 → v4` `node:sqlite` WAL migration, zero-React XSS-safe emoji-free UI (`1440px` / `900px` zero overflow), `openclaw --profile clausequest plugins inspect clausequest --runtime --json` (`status: "loaded"`, `6` tools, `diagnostics: []`).

### Key Repository Files
- `src/core/` — `pdf-extract.ts`, `clause-engine.ts`, `contracts.ts`, `store.ts`, `replay-server.ts`, `types.ts`
- `src/plugin/` — `index.ts`, `register.ts` (`6` tools, `clausequest-isolation-gate`, `message_sending` rail, `/api/debate`, `/api/coach`, `/api/patch`, `/api/redline`, `/api/upload-pdf`, `/api/explain-clause`, `/api/export`)
- `src/ui/warboard.ts` — Dual-Chat Debate Desk + Full-Document Paper Viewer
- `agents/adversary/`, `agents/advocate/` — Isolated `SOUL.md` & `AGENTS.md` workspaces
- `skills/clausequest-boss/SKILL.md` — Installable OpenClaw skill
- `docs/submission/` — [`dev-post-draft.md`](./docs/submission/dev-post-draft.md), [`video-script.md`](./docs/submission/video-script.md), [`clausequest-v4-demo.mp4`](./docs/submission/clausequest-v4-demo.mp4)

</details>

## License

MIT — see [LICENSE](./LICENSE). Educational contract-clause simulation only — not legal advice.
