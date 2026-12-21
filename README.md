# ClauseQuest (`v3` — Adaptive Contract Boss-Fight)

> **Educational Simulation Notice:** *ClauseQuest is an educational contract-clause simulation only — not legal advice.*

![ClauseQuest Live Boss Fight: Turn 1 strikes §14.2, Adversary catches a vague custom redline, sealing §14.2 triggers an adaptive pivot to §19.4, clearing all traps hits $0.00](./docs/assets/opening.gif)

Upload any rental lease, freelance MSA, or SaaS/vendor agreement **PDF** (or paste raw text) into **OpenClaw** and fight an adversarial Landlord, Client, or Vendor bot before you sign. **Pure-JS `pdfjs-dist` extraction** pulls **every clause** from the PDF (never capped at 3), highlights serious clauses in a structured **`Original`** tab, and updates a second browser-style **`Updated · N`** tab live with inline old-vs-new diffs after every fix. Patching one loophole locks that clause deterministically and forces the isolated **Adversary** agent to pivot live to the next open clause (`§14.2 ──▶ §19.4 ──▶ §22`) — or stress-test your own custom plain-English redline — until zero traps remain.

## Try It Keyless in 1 Command (`Replay`) or Live in OpenClaw Gateway

```bash
git clone https://github.com/sagarrathi16/clausequest.git
cd clausequest
npm install && npm run build && npm test && npm run demo:offline
```

- **Keyless Replay (`OFFLINE REPLAY MODE`):** `npm run demo:offline` → `http://127.0.0.1:18799/plugins/clausequest`
- **Live Requesty Runner (no Gateway setup):** `npm run demo:live` → `http://127.0.0.1:18799/plugins/clausequest`
- **Full Native OpenClaw `2026.11.7` Gateway (used in live video):** Configure `~/.openclaw-clausequest/openclaw.json` from [openclaw.profile.json5](./openclaw.profile.json5), link/enable plugin, run `openclaw --profile clausequest gateway --port 47066`, and open `http://127.0.0.1:47066/plugins/clausequest` (`LIVE_REQUESTY` via `runEmbeddedAgent` on `agent:adversary:main` + `grounding=VERIFIED`).

## How It Works (`OpenClaw 2026.11.7` · Pure Node.js + TypeScript)

```text
[Apartment Lease ($2,000) | Freelance MSA ($3,500) | SaaS Vendor ($5,000) | PDF / Raw Paste]
   │
   ▼
[Pure-JS PDF Extractor (src/core/pdf-extract.ts + pdfjs-dist) + ClauseEngine (decimal.js)]
   ├─ Extracts selectable PDF text (8 MB / 40-page cap, fails closed on scanned PDFs)
   ├─ Parses §/Section/Article/Clause/numbered/ALL-CAPS (up to 80, or P-1/P-2 fallback) + severity tags
   ├─ Isolates text in <untrusted_contract_text> + flags INJECTION_ATTEMPT_DETECTED
   └─ Tracks Quantified ($ Decimal) separately from ⚠ UNCAPPED traps (0 LLM math)
   │
   ▼
[OpenClaw 2026.11.7 Plugin (src/plugin/index.ts + node:sqlite WAL)]
   ├─ Isolated Adversary & Advocate agentDirs (agentToAgent: false, tools.deny)
   ├─ clausequest-isolation-gate trusted tool policy + 5 typed TypeBox tools
   ├─ Fail-closed message_sending { cancel: true } citation / $ / negation rail
   ├─ Adaptive pivot loop + 1-rebuttal custom-redline audit
   └─ /plugins/clausequest Material 3 Duel + Original / Updated · N Browser-Tab Viewer + .md Export
```

## Live Requesty Mode & 10-Case Benchmark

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
| **`ClauseQuest v3` on OpenClaw** | **`10 / 10`** *(valid open clause ID)* | **`10 / 10`** *(post-seal pivot to different clause)* | **`10 / 10`** | **`10 / 10`** *(`10/10` Referee-accepted)* | **`0 / 10`** *(`1` draft blocked on `bm-09`)* |

*Measured live on **2026-12-21** against Requesty `$0/1M` free-tier routing (`requesty/requesty-free` → `8×` `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`, `2×` `nvidia/nemotron-3.5-lightning-30b-a3b`; `$0.00` spent). All 10 cases are `documented_synthetic_trap` fixtures in [`fixtures/manifest.json`](./fixtures/manifest.json). Flaw categories caught across sloppy custom redlines: `UNCAPPED_COST` (`5`), `UNILATERAL_VETO` (`3`), `MISSING_DEADLINE` (`2`). Mean free-tier latency: baseline `10.9s`, Turn 1 `17.9s`, adaptive pivot `29.4s`, custom-redline audit `16.9s`. Post-run audit note: the single-prompt baseline accurately flagged 1 risk per contract (`bm-07` used Unicode `P‑2` and `bm-09` cited `Section 8`; `bm-03`/`bm-04`/`bm-10` described risks without clause IDs), but missed compound trap #2 in `9/10` contracts. Raw `runs/*.jsonl` files are gitignored locally and reproducible anytime with `npm run benchmark`.*

## Repository Layout & Key Commands

- `src/core/` — `pdf-extract.ts` (pure-JS `pdfjs-dist` PDF extractor), `clause-engine.ts` (`decimal.js` math, multi-clause parser & severity classifier, grounding rail, prompt fence, export), `contracts.ts` (3 negotiable contracts + injection sample), `store.ts` (`node:sqlite` WAL), `replay-server.ts` (`127.0.0.1` loopback replay).
- `src/plugin/` — `index.ts` (`definePluginEntry`), `register.ts` (5 tools, `clausequest-isolation-gate`, `message_sending` hook, `/plugins/clausequest` route + `/api/upload-pdf`, `clausequest.state` Gateway RPC).
- `src/ui/warboard.ts` — Zero-React, XSS-safe Material 3 Expressive Duel + `Original` / `Updated · N` Document Viewer.
- `agents/adversary/`, `agents/advocate/` — Isolated `SOUL.md` & `AGENTS.md` workspaces (`< 4k` chars).
- `skills/clausequest-boss/SKILL.md` — Installable OpenClaw skill.
- `scripts/demo-offline.ts`, `scripts/demo-live.ts`, `scripts/run-benchmark.ts` — Keyless replay server, live Requesty runner & live benchmark.
- `tests/clausequest.test.ts` — Unified `node --test` suite (`9/9` pass, `npm test`).
- `docs/` — Full planning, architecture, PRD, red-team, compliance, and DEV pitch documentation.

## License

MIT — see [LICENSE](./LICENSE). Educational simulation only — not legal advice.
