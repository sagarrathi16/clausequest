---
title: "I turned my apartment lease into a dual-chat OpenClaw debate desk—you only update a clause after the Landlord agrees"
published: false
description: "Upload any lease, MSA, or SaaS contract PDF into OpenClaw and debate an isolated virtual counterparty with a private Advocate coach—every clause stays locked behind a strict mutual-agreement gate and full-document Track changes viewer."
tags: openclawchallenge, devchallenge, ai, typescript
cover_image: https://raw.githubusercontent.com/sagarrathi16/clausequest/main/docs/assets/cover-1000x420.png
---

*This is a submission for the [OpenClaw Challenge: Round 2](https://dev.to/challenges/openclaw-2026-12-16).*

> **Educational Disclaimer:** *Educational contract-clause simulation only — not legal advice.*

![ClauseQuest v4 Live Slideshow: Upload PDF/TXT/MD, dependency-first §22 start, SVG bezier debate link (#1 ↔ #R2), private Advocate coach, §22 Agreed pivot to §19.4, §14.2 formal draft, Original red vs Track changes green splice](https://raw.githubusercontent.com/sagarrathi16/clausequest/main/docs/assets/opening.gif)

![Full-document Track changes view from the live cq-bfe9d0cd walkthrough showing red strikethrough original §19.4 spliced inline into the agreed green replacement](https://raw.githubusercontent.com/sagarrathi16/clausequest/main/docs/submission/screenshots/19-doc-track-changes.png)

## What it does

Single-prompt contract chatbots hand you one static list of warnings and stop thinking. **ClauseQuest `v4`** turns any rental lease, freelance MSA, or SaaS/vendor agreement into a **Dual-Chat Contract Debate Desk** inside **OpenClaw**, with **two isolated agents** (`Adversary` counterparty vs. your private on-demand `Advocate` coach) and a **strict mutual-agreement gate**:

1. **Upload Any Real Contract PDF, TXT, MD (or Paste Text):** Pure-JS **`pdfjs-dist`** extraction pulls **all clauses** (`§`, `Section`, `Article`, `Clause`, `1.`, `ALL-CAPS`, or vertical-gap `P-N` fallback — up to `80` clauses, never capped at 3). Markdown headings/escaped `$` are normalized losslessly, and document titles/party preambles stay in the full document viewer without turning into fake risk clauses.
2. **Dependency-First Negotiation Order:** Standalone clauses appear first and clauses that reference others appear last (**`§22 → §19.4 → §14.2`** on Apartment Lease; **`§15.2 → §11.3 → §7.1`** on Freelance MSA; **`§18.3 → §12.1 → §8.4`** on SaaS Vendor) so prerequisite traps close before downstream clauses.
3. **Dual Scrollable Debate Desk + SVG Thread Links:** Your side (**You and Advocate**) sits on the left and the counterparty (**Landlord** / **Client** / **Vendor**) sits on the right, linked across a live `44px` SVG bezier connector gutter with clickable `Replying to #N` chips, hover/click pair highlighting, plain-English `i` tooltips, and an on-demand **AI analysis** modal (`View problem`, cached in SQLite).
4. **Private On-Demand `Ask Advocate` Coach:** Request private coaching or **Draft formal clause** anytime. **Advocate** notes stay strictly in `channel: "private_coach"` (`agentToAgent: false`) — **Adversary** never sees them and exports omit them. Drafts convert your live debated points into clean formal contract wording rather than pasting raw chat slang into the lease.
5. **Strict Mutual-Agreement Gate (Zero Auto-Sealing):** Arguing never alters the agreement. Vague proposals return **Gap found** with concrete flaw categories (`UNCAPPED_COST`, `MISSING_DEADLINE`, `UNILATERAL_VETO`, or `COLLATERAL_CLAUSE_§X`) and verbatim quotes. **Advocate writes to the agreement only after the counterparty explicitly agrees (`exploitFound === false`).** Outbound prose is checked fail-closed by the citation/`$`/negation grounding rail (`c226285`), and HTTP `429`/timeout errors fail closed transparently with zero canned fallbacks or fake `VERIFIED` badges.
6. **Full-Document Paper Viewer (`Original` | `Updated` · `Track changes`):** Switch to **Document** to read the entire agreement on continuous serif paper — **Original** highlights risky clauses inline in red, while **Updated** splices agreed replacements inline in green with a **Clean highlight** | **Track changes** toggle (red strikethrough → green replacement) and `.md` export.

| Upload PDF / TXT / MD or Paste | Live `§22` Agreed → `§19.4` Switch | Private `Ask Advocate` Coach |
|---|---|---|
| ![Upload PDF, TXT, or MD modal with Load injection test and Extract and start](https://raw.githubusercontent.com/sagarrathi16/clausequest/main/docs/submission/screenshots/00-upload-contract.png) | ![§22 agreed with exposure dropped to $850 and live focus switched to §19.4](https://raw.githubusercontent.com/sagarrathi16/clausequest/main/docs/submission/screenshots/07-22-agreed-pivot-19-4.png) | ![Private Advocate coach card invisible to Landlord with formal draft ready](https://raw.githubusercontent.com/sagarrathi16/clausequest/main/docs/submission/screenshots/06-22-advocate-coach.png) |

## How it works

ClauseQuest runs natively on **OpenClaw `2026.11.7`**, **Requesty**, and Node's built-in **`node:sqlite`** (zero React SPA, zero Docker, zero native C++ addons):

```text
[Apartment Lease ($2,000) | Freelance MSA ($3,500) | SaaS Vendor ($5,000) | PDF / TXT / MD / Paste]
   │
   ▼
[Pure-JS PDF Extractor (pdfjs-dist) + ClauseEngine (decimal.js)]
   ├─ Lossless fullText segmenter + Kahn dependency-order sort (independent first, linked last)
   ├─ Parses §/Section/Article/Clause/numbered/ALL-CAPS (up to 80, or filtered P-1/P-2 fallback)
   ├─ Isolates text in <untrusted_contract_text> + flags INJECTION_ATTEMPT_DETECTED
   └─ Tracks Quantified ($ Decimal) separately from uncapped traps (0 LLM math)
   │
   ▼
[OpenClaw 2026.11.7 Plugin (src/plugin/index.ts + node:sqlite WAL + additive v3→v4 migration)]
   ├─ Isolated Adversary & Advocate agentDirs (agents.ownership="explicit", agentToAgent: false, private_coach hidden)
   ├─ clausequest-isolation-gate trusted tool policy + 6 typed TypeBox tools (incl. clausequest_draft_clause)
   ├─ Fail-closed message_sending { cancel: true } citation / $ / negation rail (full attackLine prose verified)
   ├─ Strict mutual-agreement gate: single write path only after exploitFound === false
   └─ /plugins/clausequest Dual-Chat Debate Desk + Full-Document Paper Viewer + .md Export
```

### Measured Compound Loophole Benchmark (Live Requesty, `$0.00` Free Tier)

Evaluated on `documented_synthetic_trap` contracts from `fixtures/manifest.json` using **`requesty/requesty-free`** (`$0.00` spent). The **`v4` run** (`2026-12-22`, `4×` `nvidia/nemotron-3-ultra-550b-a55b` and `4×` `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`) includes commit `c226285`'s full `attackLine` grounding check and completed **`bm-01`–`bm-08` (`8 / 10`)** before hitting Requesty's rolling free-model HTTP `429` cooldown (`bm-09`–`bm-10` pending `--resume`):

| Condition (`fixtures/manifest.json`, `requesty/requesty-free`) | Turn-1 Trap | Secondary Adaptive Pivot | Both Traps Covered | Sloppy Exploits Caught | Delivered Ungrounded Claims |
|---|---|---|---|---|---|
| **`v4` Single-Prompt Baseline (`n = 8`, `bm-01`–`bm-08`)** | `5 / 8` | `5 / 8` | `3 / 8` | `0 / 8` *(no rebuttal loop)* | `2 / 8` *(non-verbatim quotes on `bm-01`, `bm-04`)* |
| **`ClauseQuest v4` (`n = 8`, `bm-01`–`bm-08`, w/ `c226285` rail)** | **`8 / 8`** | **`8 / 8`** | **`8 / 8`** | **`8 / 8`** *(`8/8` Referee + `attackLine` grounded)* | **`0 / 8`** *(`0` blocked drafts)* |
| **`ClauseQuest v3` Full Reference (`n = 10`, `2026-12-21`)** | `10 / 10` | `10 / 10` | `10 / 10` | `10 / 10` | `0 / 10` *(`1` draft blocked on `bm-09`)* |

- **Flaws caught across `v4` `bm-01`–`bm-08`:** `UNCAPPED_COST` (`5`), `UNILATERAL_VETO` (`2`), `MISSING_DEADLINE` (`1`).
- **Mean `v4` free-tier latency:** baseline `7.2s`, Turn 1 `22.4s`, adaptive pivot `20.3s`, custom-redline audit `10.3s`.
- **Honest quote note:** `bm-01` baseline wrote `"prevailing party"` (hyphenated `"Prevailing-Party"` in heading) and `bm-04` wrote `"contractor materials"` (paraphrase inside quotes). Resume command for `bm-09`–`bm-10`: `node scripts/run-benchmark.ts --resume runs/benchmark-2026-12-22T05-14-50-384Z.jsonl`.

### Try It Yourself (Keyless 1-Command Replay or Live Requesty)

- **Keyless Replay (No API Key Needed):**
  ```bash
  git clone https://github.com/sagarrathi16/clausequest.git
  cd clausequest
  npm install && npm run build && npm test && npm run demo:offline
  ```
  Open `http://127.0.0.1:18799/plugins/clausequest` (runs a local `127.0.0.1` OpenAI-compatible replay server visibly badged **`Replay`**, stamping `DETERMINISTIC` rather than `VERIFIED`).
- **Live Requesty Mode:** Store a spend-capped `REQUESTY_API_KEY` in `~/.openclaw-clausequest/.env` (never commit `.env`), merge [openclaw.profile.json5](https://github.com/sagarrathi16/clausequest/blob/main/openclaw.profile.json5) (`agents.ownership: "explicit"`, `models.providers.requesty` with `requesty-free` overriding OpenClaw `2026.11.7`'s paid `requesty/claude-sonnet-5-5` default), link/enable the plugin with `--accept-capabilities`, run `openclaw --profile clausequest gateway --port 47066`, and open `http://127.0.0.1:47066/plugins/clausequest`.

## Demo

{% youtube [REPLACE_WITH_YOUR_YOUTUBE_VIDEO_ID_UNDER_2M30S] %}

## Track

**Main Track:** **`A Clawmas Miracle`**

ClauseQuest turns static contract review into a **dual-chat, multi-agent negotiation desk** built natively on OpenClaw workspace isolation (`adversary` / `advocate` separate `agentDir`s, `agentToAgent: false`, `tools.deny`), `clausequest-isolation-gate` trusted tool policy, `message_sending` `{ cancel: true }` citation/math grounding, `/plugins/clausequest` Gateway HTTP UI (`auth: "gateway"`), and the installable `clausequest-boss` skill.

## Setup

- **GitHub Repository:** https://github.com/sagarrathi16/clausequest
- **Installable Skill (`openclaw skills check --agent advocate`):** `skills/clausequest-boss/SKILL.md`
- **Tests Verified:** `npm test` (`20/20` pass), `node scripts/demo-offline.ts --smoke` (`Order=§22->§19.4->§14.2`, `emojis=0`), `openclaw --profile clausequest plugins inspect clausequest --runtime --json` (`status: "loaded"`, `6` tools, `diagnostics: []`), and live end-to-end Requesty Gateway walkthrough (`cq-bfe9d0cd`: `VICTORY`, `3/3` agreed, `26` turns, `0` page errors, `$2,000.00` protected).

## Agent Session

{% agent_session [REPLACE_WITH_PUBLIC_DEV_TO_AGENT_SESSION_URL] %}

*(Upload `docs/assets/agent-session-scrubbed.md` at `https://dev.to/agent_sessions/new`, click **Make Public**, and paste the URL above.)*

## Disclosures

- **Model Provider:** Live runs call **Requesty** (`https://router.requesty.ai/v1/`) via `requesty/requesty-free` (`$0/1M` managed pool). Keyless preview runs locally in `OFFLINE REPLAY MODE`.
- **Third-Party Libraries:** **OpenClaw `2026.11.7`**, **`pdfjs-dist`** (Apache-2.0, pure-JS PDF extraction), **`decimal.js`** (MIT), **`typebox`** `^1.4.2` (MIT), TypeScript (Apache-2.0), and Node.js built-in `node:sqlite`.
- **Pre-Existing Work & AI Tools:** Created fresh for OpenClaw Challenge: Round 2 (`>= Dec 16, 2026 12:00 PM PST`). Built with AI coding assistance (Google Antigravity). All 10 benchmark contracts and 3 built-in interactive agreements are labeled `documented_synthetic_trap` in `fixtures/manifest.json`.
- **Paid Services:** Zero required paid subscriptions (`$0.00` spent on Requesty free tier).
- **Legal Scope:** *Educational contract-clause simulation only — not legal advice.*
