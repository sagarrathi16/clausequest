---
title: "I turned my apartment lease into an OpenClaw boss fight—every loophole I patched forced the Landlord bot to find another"
published: false
description: "Turn any rental lease, freelance MSA, or SaaS vendor agreement into an adaptive multi-agent boss fight inside OpenClaw before you sign—patch one clause and watch the Adversary pivot to hunt the next loophole."
tags: openclawchallenge, devchallenge, ai, typescript
cover_image: https://raw.githubusercontent.com/sagarrathi16/clausequest/main/docs/assets/cover-1000x420.png
---

*This is a submission for the [OpenClaw Challenge: Round 2](https://dev.to/challenges/openclaw-2026-12-16).*

> **Educational Disclaimer:** *ClauseQuest is an educational contract-clause simulation only — not legal advice.*

![ClauseQuest Live Boss Fight: Turn 1 strikes §14.2, Adversary catches a vague custom redline, sealing §14.2 triggers an adaptive pivot to §19.4, clearing all traps hits $0.00](https://raw.githubusercontent.com/sagarrathi16/clausequest/main/docs/assets/opening.gif)

## What it does

Paste a rental lease, freelance MSA, or SaaS vendor agreement into a single-prompt chatbot, and you get one static warning that stops thinking after the first headline trap. **ClauseQuest** turns your contract into an **adaptive multi-agent boss fight inside OpenClaw** before you sign:

1. **Upload Any Real Contract PDF (or Paste Text):** Pure-JS **`pdfjs-dist`** extraction pulls **all clauses** from your PDF (`1.`, `§`, `Section`, `Article`, `Clause`, `ALL-CAPS`, or vertical-gap `P-N` fallback — up to `80` clauses, never hardcoded to 3) and opens a structured **`Original`** document tab highlighting **Serious** clauses in coral so nothing gets overlooked.
2. **The Adversary Strikes First:** An isolated Landlord, Client, or Vendor agent targets your highest-leverage open loophole (`§14.2` pulls `$850.00` out of a `$2,000.00` deposit for a Dec 24 emergency repair).
3. **Apply a Fix → Live Pivot + `Updated · N` Browser Tab:** Click **Apply fix** on a structured counter-redline from **Advocate** (your isolated defender agent). Sealing `§14.2` locks it deterministically, updates the second browser-style **`Updated · N`** tab live with inline old-vs-new diffs stage by stage, and sends only the *remaining* `OPEN` clauses back to **Adversary** — forcing a live pivot across chained clauses (`§14.2 ──▶ §19.4` *uncapped legal fees* `──▶ §22` *60-day auto-renewal*).
4. **Your Custom Phrasing Gets Stress-Tested Directly:** Type your own plain-English edit (*"Landlord handles emergency repairs fairly."*), and **Adversary** inspects your wording inside `<proposed_redline>` and exploits concrete flaws (`UNCAPPED_COST`, `MISSING_DEADLINE`, `UNILATERAL_VETO`, or `COLLATERAL_CLAUSE_§19.4`) with verbatim quotes — capped at 1 rebuttal per clause so you never hit endless nitpicking.
5. **Clear the Board, Export Your Patch:** Seal every open loophole (`0` open, `$0.00` quantified exposure, `0` uncapped traps) and download a clean **Pre-Sign Redline Patch (`.md`)** prefixed with the educational disclaimer.

## How it works

ClauseQuest runs natively on **OpenClaw `2026.11.7`**, **Requesty**, and Node's built-in **`node:sqlite`** (`<= 2` runtime units; zero React SPA, zero Docker, zero native C++ addons):

```text
[Apartment Lease ($2,000) | Freelance MSA ($3,500) | SaaS Vendor ($5,000) | PDF / Raw Paste]
   │
   ▼
[Pure-JS PDF Extractor (src/core/pdf-extract.ts + pdfjs-dist) + ClauseEngine (decimal.js)]
   ├─ Extracts selectable PDF text (8 MB / 40-page cap, fails closed on scanned PDFs)
   ├─ Parses §/Section/Article/Clause/numbered/ALL-CAPS (up to 80, or P-1/P-2 fallback) + severity tags
   ├─ Wraps untrusted text in <untrusted_contract_text> + flags INJECTION_ATTEMPT_DETECTED
   └─ Tracks Quantified ($ Decimal) separately from ⚠ UNCAPPED traps (zero LLM math)
   │
   ▼
[OpenClaw 2026.11.7 Plugin (src/plugin/index.ts + node:sqlite WAL)]
   ├─ Isolated Adversary & Advocate agentDirs (agents.ownership="explicit", agentToAgent: false, tools.deny)
   ├─ clausequest-isolation-gate trusted tool policy + 5 typed TypeBox tools
   ├─ Fail-closed message_sending { cancel: true } citation / $ / negation rail
   ├─ Adaptive pivot loop + 1-rebuttal custom-redline audit
   └─ /plugins/clausequest Material 3 Duel + Original / Updated · N Browser-Tab Viewer + .md Export
```

### Measured 10-Case Compound Loophole Benchmark (Live Requesty, `$0.00` Free Tier)

Evaluated on `10` documented multi-clause negotiable contracts (`fixtures/manifest.json`, all tagged `documented_synthetic_trap`) on **2026-12-21** using **`requesty/requesty-free`** (dynamically routed to `8×` `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning` and `2×` `nvidia/nemotron-3.5-lightning-30b-a3b`; `$0.00` spent):

| Condition (`n = 10` Multi-Trap Contracts) | Single-Turn / Turn-1 Trap | Secondary Adaptive Pivot | Both Traps Covered | Sloppy Custom-Redline Exploits Caught | Delivered Ungrounded Claims |
|---|---|---|---|---|---|
| **Single-Prompt Review Baseline** | `10 / 10` *(concept; `7 / 10` exact ID cited)* | `1 / 10` | `1 / 10` | `0 / 10` *(no rebuttal loop)* | `0 / 10` *(1 quote-comma false positive on `bm-07`)* |
| **`ClauseQuest v3` on OpenClaw** | **`10 / 10`** *(valid open clause ID)* | **`10 / 10`** *(post-seal pivot)* | **`10 / 10`** | **`10 / 10`** *(`10/10` Referee-accepted)* | **`0 / 10`** *(`1` draft blocked on `bm-09`)* |

- **Flaw categories caught on sloppy custom redlines:** `UNCAPPED_COST` (`5`), `UNILATERAL_VETO` (`3`), `MISSING_DEADLINE` (`2`).
- **Mean free-tier latency:** baseline `10.9s`, Turn 1 `17.9s`, adaptive pivot `29.4s`, custom-redline audit `16.9s`.
- **Bonus live spike finding:** `google/gemma-4-31b-it` caught a real cross-clause loophole (`COLLATERAL_CLAUSE_§19.4`: capping repairs at `$150` while `§19.4` left legal fees uncapped), which led to supporting concrete `COLLATERAL_CLAUSE_<id>` enums in `validateCustomRedlineAudit`.

### Try It Yourself (Keyless 1-Command Replay or Live Requesty)

- **Keyless Replay (No API Key Needed):**
  ```bash
  git clone https://github.com/sagarrathi16/clausequest.git
  cd clausequest
  npm install && npm run build && npm test && npm run demo:offline
  ```
  Open `http://127.0.0.1:18799/plugins/clausequest` (runs a local `127.0.0.1` OpenAI-compatible replay server visibly badged **`OFFLINE REPLAY MODE`**).
- **Live Requesty Mode:** Store a spend-capped `REQUESTY_API_KEY` in `~/.openclaw-clausequest/.env` (never commit `.env`), merge [openclaw.profile.json5](https://github.com/sagarrathi16/clausequest/blob/main/openclaw.profile.json5) (`agents.ownership: "explicit"`, `models.providers.requesty` with `requesty-free` overriding OpenClaw `2026.11.7`'s paid `requesty/claude-sonnet-5-5` default), link/enable the plugin, and run `npm run benchmark` to reproduce the `runs/benchmark-*.jsonl` table.

## Demo

{% youtube [REPLACE_WITH_YOUR_YOUTUBE_VIDEO_ID_UNDER_2M30S] %}

## Track

**Main Track:** **`A Clawmas Miracle`**

ClauseQuest turns static contract review into an **adaptive multi-agent simulation game** built natively on OpenClaw workspace isolation (`adversary` / `advocate` separate `agentDir`s, `agentToAgent: false`, `tools.deny`), `clausequest-isolation-gate` trusted tool policy, `message_sending` `{ cancel: true }` citation/math grounding, `/plugins/clausequest` Gateway HTTP Warboard (`auth: "gateway"`), and the installable `clausequest-boss` skill.

## Setup

- **GitHub Repository:** https://github.com/sagarrathi16/clausequest
- **Installable Skill (`openclaw skills check`):** `skills/clausequest-boss/SKILL.md`
- **Tests Verified:** `npm test` (`10/10` pass, including 4/5/6/10/12-clause multi-format + PDF extraction + `/api/upload-pdf` checks), clean-room clone with `REQUESTY_API_KEY` unset (`build` + `test` exit `0`), Playwright headless Chromium QA (`0` console/page errors, `0` mobile overflow, `Original`/`Updated` PDF tab diff verified).

## Agent Session

{% agent_session [REPLACE_WITH_PUBLIC_DEV_TO_AGENT_SESSION_URL] %}

*(Upload `docs/assets/agent-session-scrubbed.md` at `https://dev.to/agent_sessions/new`, click **Make Public**, and paste the URL above.)*

## Disclosures

- **Model Provider:** Live runs call **Requesty** (`https://router.requesty.ai/v1/`) via `requesty/requesty-free` (`$0/1M` managed pool: `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`, `nvidia/nemotron-3.5-lightning-30b-a3b`, `google/gemma-4-31b-it`). Keyless preview runs locally in `OFFLINE REPLAY MODE`.
- **Third-Party Libraries:** **OpenClaw `2026.11.7`**, **`pdfjs-dist`** (Apache-2.0, pure-JS PDF extraction), **`decimal.js`** (MIT), **`typebox`** `^1.4.2` (MIT), TypeScript (Apache-2.0), and Node.js built-in `node:sqlite`.
- **Pre-Existing Work & AI Tools:** Created fresh for OpenClaw Challenge: Round 2 (`>= Dec 16, 2026 12:00 PM PST`). Built with AI coding assistance (Google Antigravity). All 10 benchmark contracts and 3 built-in interactive agreements are labeled `documented_synthetic_trap` in `fixtures/manifest.json`.
- **Paid Services:** Zero required paid subscriptions (`$0.00` spent on Requesty free tier).
- **Legal Scope:** *Educational contract-clause simulation only — not legal advice.*
