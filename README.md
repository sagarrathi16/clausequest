# ClauseQuest (`v4` — Dual-Chat Contract Debate Desk)

> **Educational Simulation Notice:** *Educational contract-clause simulation only — not legal advice.*

Upload any rental lease, freelance MSA, or SaaS/vendor agreement **PDF**, **TXT**, **MD** (or paste raw text) into **OpenClaw** and debate an isolated virtual **Landlord**, **Client**, or **Vendor** counterparty before you sign — backed by an on-demand private **Advocate** coach and a strict mutual-agreement gate.

![ClauseQuest v4 Dual-Chat Debate Desk showing #1 linked to Landlord reply #R2 across the center SVG bezier connector with formatted bullets](./docs/assets/v4-02-debate-thread-svg.png)

## What Changed in `v4`

- **Dual Scrollable Debate Windows + Thread Connectors:** Your side (**You and Advocate**) sits on the left and the counterparty (**Landlord** / **Client** / **Vendor**) sits on the right, connected across a `44px` live SVG bezier curve gutter with clickable `Replying to #N` chips, hover/click pair highlighting, `More` (`...`) message menus, and safe HTML-escaped rich formatting (bold, italic, bullet/numbered lists, blockquotes, clickable inline `§X` chips).
- **Private On-Demand `Ask Advocate` Coach:** Request private feedback whenever you want (`D3` — zero unsolicited spam and gentle on `$0` free-tier concurrency). **Advocate** notes stay strictly in `channel: "private_coach"` and never leak into Adversary prompts or exports. Each coach card lets you click **Send as my argument**, **Edit in composer**, **Propose clause**, or **Edit wording**.
- **Strict Mutual-Agreement Gate:** Arguing never alters the agreement, vague proposals return **Gap found** with zero auto-sealing, and **Advocate edits the agreement only after the counterparty explicitly agrees** (`exploitFound === false`). Even preset proposals route through Adversary review.
- **Dependency-First Clause Order:** Standalone clauses appear first and clauses that reference others appear last (`§22` → `§19.4` → `§14.2` on Apartment Lease; `§15.2` → `§11.3` → `§7.1` on Freelance MSA; `§18.3` → `§12.1` → `§8.4` on SaaS Vendor) so prerequisite traps close cleanly first.
- **Full-Document Red → Green Highlighter Viewer:** Switch to **Document** to read the complete agreement on continuous serif paper — **Original** highlights open traps inline with red `<mark>` highlighters plus a slim outline rail; **Updated** splices agreed replacements inline in green `<mark>` highlighters with a **Clean highlight** | **Track changes** toggle (red strikethrough + green replacement).
- **Minimal, Zero-Emoji Material 3 Expressive UI:** Inline monochrome SVG icons only, plain-English labels, keyboard-accessible `i` tooltips, and a `?` **How this debate works** dialog.

| Private Advocate Coach + More Menu | Original Full-Document Red Highlighters | Updated Green Highlighters (`Track changes`) |
|---|---|---|
| ![Private Advocate coach card with Send as my argument and Propose clause plus More menu](./docs/assets/v4-03-coach-and-more-menu.png) | ![Full agreement Original view with red inline highlighters on risky clauses](./docs/assets/v4-05-doc-original-paper.png) | ![Full agreement Updated view with Track changes red strikethrough and green replacement text](./docs/assets/v4-07-doc-track-changes.png) |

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

| Condition (`10` Multi-Trap Contracts, `fixtures/manifest.json`, `requesty/requesty-free`) | Single-Turn / Turn-1 Trap Identified | Secondary Adaptive Pivot Trap Exposed | Both Traps Covered | Sloppy Custom-Redline Exploits Caught | Delivered Ungrounded Claims |
|---|---|---|---|---|---|
| **Single-Prompt Review Baseline** | `10 / 10` *(concept; `7 / 10` exact clause ID cited)* | `1 / 10` | `1 / 10` | `0 / 10` *(no rebuttal loop)* | `0 / 10` *(1 quote-comma false positive on `bm-07`)* |
| **`ClauseQuest v3` Baseline on OpenClaw** | **`10 / 10`** *(valid open clause ID)* | **`10 / 10`** *(post-seal pivot to different clause)* | **`10 / 10`** | **`10 / 10`** *(`10/10` Referee-accepted)* | **`0 / 10`** *(`1` draft blocked on `bm-09`)* |

*Measured live on **2026-12-21** against the **`v3` build** on Requesty `$0/1M` free-tier routing (`requesty/requesty-free` → `8×` `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`, `2×` `nvidia/nemotron-3.5-lightning-30b-a3b`; `$0.00` spent). All 10 cases are `documented_synthetic_trap` fixtures in [`fixtures/manifest.json`](./fixtures/manifest.json). Mean free-tier latency: baseline `10.9s`, Turn 1 `17.9s`, adaptive pivot `29.4s`, custom-redline audit `16.9s`. Raw `runs/*.jsonl` files are gitignored locally and reproducible anytime with `npm run benchmark`.*

## Verification Status (`v4`)

- `npm run build` (`tsc -p tsconfig.json`) — green.
- `npm test` (`node --test tests/**/*.test.ts`) — **`15 / 15` pass**, covering decimal math, dependency-first ordering, strict mutual-agreement gate, private Advocate prompt isolation, shared public debate memory, full-document lossless segmentation, additive v3→v4 SQLite migration, inline `<script>` JS syntax & zero-emoji check, PDF extraction, and full loopback replay HTTP loop.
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
- `tests/clausequest.test.ts` — Unified `node --test` suite (`15 / 15`).

## License

MIT — see [LICENSE](./LICENSE). Educational contract-clause simulation only — not legal advice.
