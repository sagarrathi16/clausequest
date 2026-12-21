# ClauseQuest (`v3` — Adaptive Contract Boss-Fight)

> **Educational Simulation Notice:** *ClauseQuest is an educational contract-clause simulation only — not legal advice.*

Paste any rental lease, freelance MSA, or SaaS/vendor agreement into **OpenClaw** and fight an adversarial Landlord, Client, or Vendor bot before you sign. Every loophole you patch locks that clause deterministically and forces the isolated **Adversary** agent to pivot live to the next open clause (`§14.2 ──▶ §19.4 ──▶ §22`) — or stress-test your own custom plain-English redline — until zero traps remain.

## Try It Keyless in 1 Command (`OFFLINE REPLAY MODE`)

```bash
git clone https://github.com/sagarrathi16/clausequest.git
cd clausequest
npm install
npm run build
npm test
npm run demo:offline
```

Open `http://127.0.0.1:18799/plugins/clausequest` (runs against a zero-dependency local `127.0.0.1` OpenAI-compatible replay server visibly badged **`OFFLINE REPLAY MODE`**, zero API key required).

## How It Works (`OpenClaw 2026.11.7` · Pure Node.js + TypeScript)

```text
[Apartment Lease ($2,000) | Freelance MSA ($3,500) | SaaS Vendor ($5,000) | Raw Paste]
   │
   ▼
[Deterministic ClauseEngine (src/core/clause-engine.ts + decimal.js)]
   ├─ Parses §/Section/Article (or automatic P-1/P-2 fallback) + chain links
   ├─ Isolates text in <untrusted_contract_text> + flags INJECTION_ATTEMPT_DETECTED
   └─ Tracks Quantified ($ Decimal) separately from ⚠ UNCAPPED traps (0 LLM math)
   │
   ▼
[OpenClaw 2026.11.7 Plugin (src/plugin/index.ts + node:sqlite WAL)]
   ├─ Isolated Adversary & Advocate agentDirs (agentToAgent: false, tools.deny)
   ├─ clausequest-isolation-gate trusted tool policy + 5 typed TypeBox tools
   ├─ Fail-closed message_sending { cancel: true } citation / $ / negation rail
   ├─ Adaptive pivot across remaining OPEN clauses + 1-rebuttal custom redline audit
   └─ /plugins/clausequest Warboard (auth: gateway) + Pre-Sign Redline Patch (.md)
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

| Condition (`10` Multi-Trap Contracts, `fixtures/manifest.json`) | Primary Trap Flagged | Secondary Adaptive Pivot Caught | Custom-Redline Gaps Exposed | Delivered Ungrounded `§` / `$` |
|---|---|---|---|---|
| **Single-Prompt Review Baseline** | `[LIVE_BENCHMARK_DATA: BASE_PRIMARY]` | `[LIVE_BENCHMARK_DATA: BASE_PIVOT]` | `[LIVE_BENCHMARK_DATA: BASE_SLOPPY]` | `[LIVE_BENCHMARK_DATA: BASE_HALLUC]` |
| **`ClauseQuest v3` on OpenClaw** | `[LIVE_BENCHMARK_DATA: CQ_PRIMARY]` | `[LIVE_BENCHMARK_DATA: CQ_PIVOT]` | `[LIVE_BENCHMARK_DATA: CQ_SLOPPY]` | `[LIVE_BENCHMARK_DATA: CQ_HALLUC]` |

*(Run `npm run benchmark` with a live Requesty key to populate measured numbers from `runs/benchmark-*.jsonl`.)*

## Repository Layout & Key Commands

- `src/core/` — `clause-engine.ts` (`decimal.js` math, parser, grounding rail, prompt fence, export), `contracts.ts` (3 negotiable contracts + injection sample), `store.ts` (`node:sqlite` WAL), `replay-server.ts` (`127.0.0.1` loopback replay).
- `src/plugin/` — `index.ts` (`definePluginEntry`), `register.ts` (5 tools, `clausequest-isolation-gate`, `message_sending` hook, `/plugins/clausequest` route, `clausequest.state` Gateway RPC).
- `src/ui/warboard.ts` — Zero-React, XSS-safe Tactical Contract Duel Board.
- `agents/adversary/`, `agents/advocate/` — Isolated `SOUL.md` & `AGENTS.md` workspaces (`< 4k` chars).
- `skills/clausequest-boss/SKILL.md` — Installable OpenClaw skill.
- `scripts/demo-offline.ts`, `scripts/run-benchmark.ts` — Keyless replay server & live Requesty benchmark.
- `tests/clausequest.test.ts` — Unified `node --test` suite (`npm test`).
- `docs/` — Full planning, architecture, PRD, red-team, compliance, and DEV pitch documentation.

## License

MIT — see [LICENSE](./LICENSE). Educational simulation only — not legal advice.
