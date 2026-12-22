# ClauseQuest (`v4` — Dual-Chat Contract Debate Desk)

> **Educational Simulation Notice:** *Educational contract-clause simulation only — not legal advice.*

Upload any rental lease, freelance MSA, or SaaS/vendor agreement **PDF**, **TXT**, **MD** (or paste raw text) into **OpenClaw** and debate an isolated virtual **Landlord**, **Client**, or **Vendor** counterparty before you sign — backed by an on-demand private **Advocate** coach and a strict mutual-agreement gate.

![ClauseQuest v4 Live Slideshow: Upload PDF/TXT/MD, dependency-first §22 start, SVG bezier debate link (#1 ↔ #R2), private Advocate coach, §22 Agreed pivot to §19.4, §14.2 formal draft, Original red vs Track changes green splice](./docs/assets/opening.gif)

![Full-document Track changes view from the live cq-bfe9d0cd walkthrough showing red strikethrough original §19.4 spliced inline into the agreed green replacement](./docs/submission/screenshots/19-doc-track-changes.png)

## What Changed in `v4`

- **Dual Scrollable Debate Windows + Thread Connectors:** Your side (**You and Advocate**) sits on the left and the counterparty (**Landlord** / **Client** / **Vendor**) sits on the right, connected across a `44px` live SVG bezier curve gutter with clickable `Replying to #N` chips, hover/click pair highlighting, `More` (`...`) message menus, and safe HTML-escaped rich formatting (bold, italic, bullet/numbered lists, blockquotes, clickable inline `§X` chips).
- **Private On-Demand `Ask Advocate` Coach:** Request private feedback whenever you want (`D3` — zero unsolicited spam and gentle on `$0` free-tier concurrency). **Advocate** notes stay strictly in `channel: "private_coach"` and never leak into Adversary prompts or exports. Each coach card lets you click **Send as my argument**, **Edit in composer**, **Propose clause**, or **Edit wording**.
- **Strict Mutual-Agreement Gate:** Arguing never alters the agreement, vague proposals return **Gap found** with zero auto-sealing, and **Advocate edits the agreement only after the counterparty explicitly agrees** (`exploitFound === false`). Even preset proposals route through Adversary review.
- **Dependency-First Clause Order:** Standalone clauses appear first and clauses that reference others appear last (`§22` → `§19.4` → `§14.2` on Apartment Lease; `§15.2` → `§11.3` → `§7.1` on Freelance MSA; `§18.3` → `§12.1` → `§8.4` on SaaS Vendor) so prerequisite traps close cleanly first.
- **Full-Document Red → Green Highlighter Viewer:** Switch to **Document** to read the complete agreement on continuous serif paper — **Original** highlights open traps inline with red `<mark>` highlighters plus a slim outline rail; **Updated** splices agreed replacements inline in green `<mark>` highlighters with a **Clean highlight** | **Track changes** toggle (red strikethrough + green replacement).
- **Minimal, Zero-Emoji Material 3 Expressive UI:** Inline monochrome SVG icons only, plain-English labels, keyboard-accessible `i` tooltips, and a `?` **How this debate works** dialog.

| Upload PDF / TXT / MD or Paste | Live `§22` Agreed → `§19.4` Switch | Private `Ask Advocate` Coach |
|---|---|---|
| ![Upload PDF, TXT, or MD modal with Load injection test and Extract and start](./docs/submission/screenshots/00-upload-contract.png) | ![§22 agreed with exposure dropped to $850 and live focus switched to §19.4](./docs/submission/screenshots/07-22-agreed-pivot-19-4.png) | ![Private Advocate coach card invisible to Landlord with formal draft ready](./docs/submission/screenshots/06-22-advocate-coach.png) |

## Try It Keyless in 1 Command (`Replay`) or Live in OpenClaw Gateway

```bash
git clone https://github.com/sagarrathi16/clausequest.git
cd clausequest
npm install && npm run build && npm test && npm run demo:offline
```

- **Keyless Replay (`OFFLINE REPLAY MODE`):** `npm run demo:offline` → `http://127.0.0.1:18799/plugins/clausequest`
- **Live Requesty Runner (no Gateway setup):** `npm run demo:live` → `http://127.0.0.1:18799/plugins/clausequest`
- **Full Native OpenClaw `2026.11.7` Gateway:** Configure `~/.openclaw-clausequest/openclaw.json` from [openclaw.profile.json5](./openclaw.profile.json5), link/enable plugin with `--accept-capabilities`, run `openclaw --profile clausequest gateway --port 47066`, and open `http://127.0.0.1:47066/plugins/clausequest`.

## How It Works (`OpenClaw 2026.11.7` · Pure Node.js + TypeScript)

```text
[Apartment Lease ($2,000) | Freelance MSA ($3,500) | SaaS Vendor ($5,000) | PDF / TXT / MD / Paste]
   │
   ▼
[Pure-JS PDF Extractor (pdfjs-dist) + ClauseEngine (decimal.js)]
   ├─ Lossless fullText segmenter + Kahn dependency-order sort (independent first, linked last)
   ├─ Parses §/Section/Article/Clause/numbered/ALL-CAPS (up to 80, or P-1/P-2 fallback)
   ├─ Isolates text in <untrusted_contract_text> + flags INJECTION_ATTEMPT_DETECTED
   └─ Tracks Quantified ($ Decimal) separately from uncapped traps (0 LLM math)
   │
   ▼
[OpenClaw 2026.11.7 Plugin (src/plugin/index.ts + node:sqlite WAL + additive v3→v4 migration)]
   ├─ Isolated Adversary & Advocate agentDirs (agentToAgent: false, private_coach never sent to Adversary)
   ├─ clausequest-isolation-gate trusted tool policy + 6 typed TypeBox tools (incl. clausequest_draft_clause)
   ├─ Fail-closed message_sending { cancel: true } citation / $ / negation rail
   ├─ Strict mutual-agreement gate: single write path only after exploitFound === false
   └─ /plugins/clausequest Dual-Chat Debate Desk + Full-Document Paper Viewer + .md Export
```

## Live Requesty Mode & Logged Benchmark Baseline

1. Create a spend-capped `REQUESTY_API_KEY` at `https://app.requesty.ai` and save it ONLY in `~/.openclaw/.env` (`C:\Users\<you>\.openclaw\.env` on Windows). Never commit `.env`.
2. Override OpenClaw `2026.11.7`'s paid `requesty/claude-sonnet-5-5` default by pinning a verified free/low-cost Requesty policy:
   ```bash
   openclaw --profile clausequest onboard --auth-choice requesty-api-key
   openclaw --profile clausequest models list --provider requesty --refresh
   ```
3. Run the 10-case Compound Loophole Survival benchmark (writes `runs/benchmark-*.jsonl`, throttled `< 15 RPM`):
   ```bash
   CLAUSEQUEST_MODEL=requesty/<pinned-model> npm run benchmark
   ```

| Condition (`fixtures/manifest.json`, `requesty/requesty-free`) | Turn-1 Trap Identified | Secondary Adaptive Pivot | Both Traps Covered | Sloppy Custom-Redline Exploits Caught | Delivered Ungrounded Claims |
|---|---|---|---|---|---|
| **`v4` Single-Prompt Baseline (`n = 8` live, `bm-01`–`bm-08`)** | `5 / 8` | `5 / 8` | `3 / 8` | `0 / 8` *(no rebuttal loop)* | `2 / 8` *(non-verbatim quotes on `bm-01`, `bm-04`)* |
| **`ClauseQuest v4` (`n = 8` live, `bm-01`–`bm-08`, w/ `c226285` rail)** | **`8 / 8`** *(valid open clause ID)* | **`8 / 8`** *(post-seal pivot)* | **`8 / 8`** | **`8 / 8`** *(`8/8` Referee + `attackLine` grounded)* | **`0 / 8`** *(`0` blocked drafts)* |
| **`ClauseQuest v3` Full Reference (`n = 10` live, prior run)** | `10 / 10` | `10 / 10` | `10 / 10` | `10 / 10` | `0 / 10` *(`1` draft blocked on `bm-09`)* |

*`v4` partial run recorded live on **2026-12-22** against Requesty `$0/1M` free-tier routing (`requesty/requesty-free` → `4×` `nvidia/nemotron-3-ultra-550b-a55b`, `4×` `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`; `$0.00` spent). `bm-09` and `bm-10` paused cleanly when Requesty's rolling free-model rate limit returned HTTP `429`; resume anytime with `node scripts/run-benchmark.ts --resume runs/benchmark-2026-12-22T05-14-50-384Z.jsonl`. Flaws caught across `bm-01`–`bm-08`: `UNCAPPED_COST` (`5`), `UNILATERAL_VETO` (`2`), `MISSING_DEADLINE` (`1`). Mean `v4` free-tier latency: baseline `7.2s`, Turn 1 `22.4s`, adaptive pivot `20.3s`, custom-redline audit `10.3s`. Post-run note: `bm-01` baseline wrote `"prevailing party"` (hyphenated `"Prevailing-Party"` in heading) and `bm-04` wrote `"contractor materials"` (paraphrased quote). Prior `v3` full 10-case reference recorded **2026-12-21** (`$0.00` spent; baseline `10/10` concept / `7/10` exact ID, `1/10` pivot, `1/10` both). Raw `runs/*.jsonl` files are gitignored locally and reproducible with `npm run benchmark`.*

## Verification Status (`v4`)

- `npm run build` (`tsc -p tsconfig.json`) — green.
- `npm test` (`node --test tests/**/*.test.ts`) — **`20 / 20` pass**, covering decimal math, dependency-first ordering, strict mutual-agreement gate, private Advocate prompt isolation, shared public debate memory, full-document lossless segmentation, additive v3→v4 SQLite migration, inline `<script>` JS syntax & zero-emoji check, PDF extraction (4/5/6/10/12+ clause formats + `P-N` title/preamble filtering), Markdown normalization, embedded 429/timeout handling, AI clause problem caching, and full loopback replay HTTP loop.
- `node scripts/demo-offline.ts --smoke` — green (`Order=§22->§19.4->§14.2`, debate linkage `#1<->#R2`, private coach staging, vague rejection, agreed draft edit, `§22->§19.4`, `emojis=0`).
- `openclaw --profile clausequest plugins inspect clausequest --runtime --json` — `status: "loaded"`, `6` tools incl. `clausequest_draft_clause`, `diagnostics: []`, `httpRouteCount: 1`, `hookCount: 1`.
- `openclaw --profile clausequest skills check --agent advocate` — `clausequest-boss` eligible and visible to model.
- Headless Playwright visual QA against `127.0.0.1:18799/plugins/clausequest` — `0` console errors, `0` page errors, `0` emojis, `0` horizontal overflow at `1440px` and `900px`.

## Repository Layout

- `src/core/` — `pdf-extract.ts`, `clause-engine.ts`, `contracts.ts` (full realistic agreements + embedded clause text + injection sample), `store.ts` (`node:sqlite` WAL + additive migrations), `replay-server.ts`, `types.ts`.
- `src/plugin/` — `index.ts` (`definePluginEntry`), `register.ts` (6 tools, `clausequest-isolation-gate`, `message_sending` rail, `/api/debate`, `/api/coach`, `/api/patch`, `/api/redline`, `/api/upload-pdf`, `/api/export`, `clausequest.state` RPC).
- `src/ui/warboard.ts` — Zero-React, XSS-safe, emoji-free Material 3 Expressive Dual-Chat Debate Desk + Full-Document Paper Viewer.
- `agents/adversary/`, `agents/advocate/` — Isolated `SOUL.md` & `AGENTS.md` workspaces (`< 4k` chars).
- `skills/clausequest-boss/SKILL.md` — Installable OpenClaw skill.
- `scripts/demo-offline.ts`, `scripts/demo-live.ts`, `scripts/run-benchmark.ts` — Keyless replay server, live Requesty runner & benchmark.
- `tests/clausequest.test.ts` — Unified `node --test` suite (`20 / 20`).

## License

MIT — see [LICENSE](./LICENSE). Educational contract-clause simulation only — not legal advice.
