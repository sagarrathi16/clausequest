---
title: "Your lease looks fine. ClauseQuest still finds the clause that bites back."
published: true
description: "Most contract chatbots hand you one warning and stop. ClauseQuest puts two isolated OpenClaw agents on opposite sides of your lease — and refuses to change a word until the other side agrees."
tags: openclawchallenge, devchallenge, ai, typescript
cover_image: https://raw.githubusercontent.com/sagarrathi16/clausequest/main/docs/assets/cover-1000x420.png
---

*This is a submission for the [OpenClaw Challenge: Round 2](https://dev.to/challenges/openclaw-2026-12-16).*

> *Educational contract-clause simulation only — not legal advice.*

## Why I built this — and why anyone would actually use it

Nobody wants to spend `$400` on a lawyer just to double-check a `$2,000` apartment lease or a `$3,500` freelance contract. So most people do the exact same thing: paste the PDF into ChatGPT, skim a polite bullet list (*"consider asking for a fee cap"*), and close the tab.

Then they open their email to ask the Landlord for a change — and freeze.

Because **knowing a clause is bad isn't the same as winning it.** The moment you reply, the other side pushes back (*"That penalty protects me if you break the lease"*). Or you propose something that *sounds* fair (*"Landlord handles repairs reasonably"*) — not realizing you left yourself completely exposed.

**ClauseQuest** is built around one rule: **one clause you actually win under pushback beats ten chatbot warnings you never send.**

Drop in any rental lease, freelance MSA, or vendor agreement (PDF, TXT, MD, or raw paste). One isolated OpenClaw agent plays a stubborn **Landlord** (Client or Vendor) defending every trap. A completely separate agent sits privately on your side as your **Advocate** — spotting weak spots and turning your plain-English points into formal contract wording. **The Landlord never sees your Advocate's notes. Arguing never edits the lease. And a clause only turns green once the Landlord explicitly agrees to your exact wording.**

Who actually gets value from this before hitting Send:
- **Renters** testing security deposit deductions, emergency repair clauses, and surprise auto-renewals.
- **Freelancers & solo builders** stress-testing client MSAs for scope creep, IP grabs, and Net-90 lock-ins.
- **Small founders** checking vendor agreements before signing up for uncapped indemnity or sneaky renewal penalties.

![ClauseQuest v4 live walkthrough: upload a lease, start on standalone §22, debate the Landlord across linked replies, ask your private Advocate coach, switch to §19.4 once agreed, draft §14.2 from your chat, and compare original red text against green Track changes](https://raw.githubusercontent.com/sagarrathi16/clausequest/main/docs/assets/opening.gif)

---

## Why This Isn't Just Pasting a PDF Into ChatGPT

| What goes wrong with typical contract chatbots | What ClauseQuest does instead |
|---|---|
| Flags the loudest clause and stops thinking | **Follows the chain.** Close `§22` and the Landlord pivots straight to `§19.4` (uncapped fees), then `§14.2` (emergency repairs). |
| Tells you *"negotiate this"* — leaves you alone | **Rehearses pushback live.** Argue in plain English and hear how the other side defends the clause before emailing the real one. |
| Praises vague edits like *"make fees reasonable"* | **Catches sloppy wording first.** Rejects missing deadlines, uncapped costs, unilateral vetoes, and cross-clause loopholes. |
| Rewrites the contract even if nobody would sign it | **Locked until both sides agree.** Arguing never edits the lease; only accepted formal prose turns green in **Track changes**. |
| One prompt role-plays both sides (leaks hints, invents quotes) | **Real wall between agents.** Two isolated OpenClaw workspaces (`agentToAgent: false`) plus a fail-closed quote and dollar check. |
| Silently skips clauses in long PDFs | **Reads the whole document.** Pure-JS `pdfjs-dist` extracts up to 80 clauses and keeps titles/preambles out of the risk queue. |

### The moment that proved multi-clause negotiation matters

While testing a live model (`google/gemma-4-31b-it`) on a `§14.2` repair cap that looked airtight — *$150 cap, 24-hour notice, itemized receipts* — the Landlord bot still refused to sign off. It caught a **cross-clause loophole**:

> *"Sure, repairs are capped at $150 — but §19.4 still lets me charge you unlimited legal fees if we argue over whether the leak was negligence."*

No single-clause rewrite catches that. That is why ClauseQuest keeps every open clause live and sorts standalone prerequisites first (**`§22 → §19.4 → §14.2`** on the sample lease).

---

## What Happened on a Live `$2,000` Lease (`26` Turns)

I ran the built-in **Apartment Lease** (`$2,000.00` deposit, `3` chained traps; `documented_synthetic_trap`) end-to-end on a live OpenClaw `2026.11.7` Gateway (`cq-bfe9d0cd`, `requesty/requesty-free`, **`$0.00` spent**, `0` page errors, `0` canned fallbacks):

- **`§22` (Auto-Renewal, standalone):** Debated 3 turns until the Landlord admitted the `$1,150` penalty floor. My private **Advocate** flagged it as disproportionate and drafted formal terms (`30`-day notice, `3%` cap, `$0` penalty). Once Landlord agreed, **`§22` turned green** and risk dropped from **`$2,000` → `$850`**.
- **`§19.4` (Uncapped Legal Fees, linked to `§22`):** Used **Draft formal clause** directly to propose a mutual `$500` cap with a `15`-day cure window. Agreed on turn 1; uncapped traps dropped **`1 → 0`**.
- **`§14.2` (Emergency Repairs, dependent on `§19.4`):** Debated without Advocate first until the Landlord named concrete compromise terms (`$850` cap, `24h` notice, `14`-day itemized receipts). Advocate converted those exact terms into formal prose that blocked `§19.4` double-dipping — closing the lease at **`$0.00` at risk** and **`$2,000.00` protected**.

*Honest live notes (kept unedited):* one transient HTTP `503` hit during the `§19.4` pivot and recovered cleanly on retry; `requesty-free` also wrote `"Section XX"` as a header on `§22` and `"uncapped $0.00 fee shift"` on the `§19.4` opening. Every `adversary` and `advocate` model turn still passed quote/dollar grounding (`groundingStatus: "VERIFIED"`). Full redacted log: [`docs/assets/agent-session-scrubbed.md`](https://github.com/sagarrathi16/clausequest/blob/main/docs/assets/agent-session-scrubbed.md).

---

## Does It Beat a One-Shot Chatbot Summary?

Same free Requesty model pool, same multi-trap contracts (`fixtures/manifest.json`, all tagged `documented_synthetic_trap`):

| Same free models, same contracts | Caught both traps | Pushed back on vague edits | Ungrounded quotes shown |
|---|---:|---:|---:|
| One-shot contract summary (`n = 8`, `bm-01`–`bm-08`) | `3 / 8` | `0 / 8` | `2 / 8` |
| **ClauseQuest `v4` (`n = 8`, live Requesty)** | **`8 / 8`** | **`8 / 8`** | **`0 / 8`** |

A single summary catches the loudest warning and walks right past the second trap — and never tests whether *your* proposed fix actually holds up. In the live `v4` run, ClauseQuest caught vague wording on **`8 / 8`** contracts (`UNCAPPED_COST`: 5, `UNILATERAL_VETO`: 2, `MISSING_DEADLINE`: 1) and let **`0 / 8`** ungrounded quotes reach the screen.

*(Measured **2026-12-22** on `requesty/requesty-free` → `4×` `nvidia/nemotron-3-ultra-550b-a55b`, `4×` `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`; `$0.00` spent. Cases `bm-09` and `bm-10` paused cleanly on Requesty's rolling free-model HTTP `429` limit and resume via `node scripts/run-benchmark.ts --resume runs/benchmark-2026-12-22T05-14-50-384Z.jsonl`. Earlier full 10-case `v3` reference run on **2026-12-21**: `10/10` pivots, `10/10` sloppy edits caught, `0/10` delivered hallucinations.)*

---

## What OpenClaw Does

Keeping two AIs on opposite sides of a lease only works if the walls between them are real — not polite sentences in a prompt:

| Part | Used for |
|---|---|
| Two isolated agents (`adversary` / `advocate`) | Separate workspaces with `agentToAgent: false` so the Landlord never sees your private coach |
| `clausequest-isolation-gate` + `6` tools | Blocks shell, file, web, and cross-agent reads; lets each side call only its own tools |
| `message_sending` guardrail | Checks every `§` ID, exact dollar figure, and verbatim quote before a reply renders — cancelling hallucinations |
| Pure-JS PDF reader + `decimal.js` math | Extracts up to 80 clauses, skips titles/preambles as fake traps, and tracks uncapped risk separately from dollar risk |
| Built-in `node:sqlite` store | Persists debates, agreed replacements, and cached plain-English problem notes across restarts |
| `/plugins/clausequest` web UI + `.md` export | Dual-chat debate desk, full-document red-to-green **Track changes**, and pre-sign addendum export |

---

## Demo

{% youtube ock7TL1pons %}

| Time | What to watch for |
|---|---|
| `0:00` | Why one chatbot warning isn't enough & uploading any lease |
| `0:10` | Dependency-first start on standalone `§22` (`$2,000` at risk + `1` uncapped) |
| `0:20` | On-demand **AI analysis** explaining `§22` in plain English |
| `0:31` | Dual-chat debate desk with live linked replies (`#1 ↔ #R2`) |
| `0:38` | How OpenClaw isolates both agents and checks every quote & dollar |
| `0:45` | `§22` agreed → risk drops to `$850`, switches to `§19.4` (+ green `Updated` preview) |
| `1:00` | Drafting a mutual `$500` cap + `15`-day cure for `§19.4` |
| `1:08` | `§19.4` agreed (`2/3`) → live pivot to dependent `§14.2` |
| `1:19` | Debating `§14.2` directly into `$850` cap, `24h` notice, and `14`-day receipts |
| `1:31` | Drafting formal `§14.2` prose blocking `§19.4` double-dipping |
| `1:41` | `$0` at risk, `$2,000.00` protected, `.md` addendum ready |
| `1:50` | **Original** red traps vs **Track changes** (red strikethrough → green replacement) |
| `1:57` | `20/20` tests, `8/8` live `v4` benchmark pivots, keyless offline replay |

*(Built from real live Requesty game `cq-bfe9d0cd` on OpenClaw `2026.11.7` — `$0.00` spent on the free tier.)*

---

## Verify in 2 Minutes (No API Key Needed)

```bash
git clone https://github.com/sagarrathi16/clausequest.git
cd clausequest
npm install && npm run build && npm test && npm run demo:offline
```

Open `http://127.0.0.1:18799/plugins/clausequest` (runs locally in **`Replay`** mode — clearly marked `DETERMINISTIC` rather than `VERIFIED`).

- **Live Requesty:** Put a spend-capped `REQUESTY_API_KEY` in `~/.openclaw-clausequest/.env` (never commit `.env`), load [`openclaw.profile.json5`](https://github.com/sagarrathi16/clausequest/blob/main/openclaw.profile.json5), run `openclaw --profile clausequest gateway --port 47066`, and open `http://127.0.0.1:47066/plugins/clausequest`.

---

## Track

**Main Track:** **`A Clawmas Miracle`**

A contract shouldn't rewrite itself after one scary warning. ClauseQuest turns fine print into an honest, two-sided simulation where neither AI can bluff, leak, or sign off for you.

## Setup

- **GitHub Repository:** https://github.com/sagarrathi16/clausequest
- **Installable Skill:** `skills/clausequest-boss/SKILL.md`
- **Verified locally:** `npm test` (`20 / 20` pass), `node scripts/demo-offline.ts --smoke` (`§22 → §19.4 → §14.2`, `0` emojis), `openclaw --profile clausequest plugins inspect clausequest --runtime --json` (`status: "loaded"`, `6` tools, `diagnostics: []`), and live Requesty run `cq-bfe9d0cd` (`26` turns, `0` page errors).

## Disclosures

- **Model Provider:** Live runs use **Requesty** (`https://router.requesty.ai/v1/`) on `requesty/requesty-free` (`$0/1M` free-tier pool). Keyless preview runs locally in `Replay` mode (`OFFLINE REPLAY MODE`).
- **Libraries:** **OpenClaw `2026.11.7`**, `pdfjs-dist` (Apache-2.0), `decimal.js` (MIT), `typebox` (MIT), TypeScript (Apache-2.0), and Node.js built-in `node:sqlite`.
- **Pre-Existing Work & AI Assistance:** Built fresh for OpenClaw Challenge: Round 2 (`>= Dec 16, 2026 12:00 PM PST`) with AI coding assistance (Google Antigravity). All 10 benchmark contracts and 3 built-in agreements are tagged `documented_synthetic_trap` in `fixtures/manifest.json`.
- **Paid Services:** None required (`$0.00` spent).
- **Legal Scope:** *Educational contract-clause simulation only — not legal advice.*
