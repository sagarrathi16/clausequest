---
title: "Before I sign a lease, I make two AIs argue over it—and neither can change a word alone"
published: false
description: "Most contract chatbots hand you one warning and stop. ClauseQuest lets you debate a stubborn virtual Landlord inside OpenClaw with a private Advocate coach—updating the lease only after both sides agree."
tags: openclawchallenge, devchallenge, ai, typescript
cover_image: https://raw.githubusercontent.com/sagarrathi16/clausequest/main/docs/assets/cover-1000x420.png
---

*This is a submission for the [OpenClaw Challenge: Round 2](https://dev.to/challenges/openclaw-2026-12-16).*

> *Educational contract-clause simulation only — not legal advice.*

## What it does

You paste a rental lease into an ordinary chatbot. It flags one scary paragraph, tells you to "negotiate this," and stops thinking.

A real Landlord doesn't stop there. Fix one bad line, and the next trap waits two pages later—uncapped legal fees, or a 60-day auto-renewal penalty that quietly rolls the whole year over.

That is **ClauseQuest**. You drop in an apartment lease, freelance contract, or vendor agreement—PDF, TXT, MD, or raw paste. Inside OpenClaw, one AI plays a stubborn **Landlord** defending every clause. A completely separate AI sits privately on your side as your **Advocate**—reading the Landlord's pushback, spotting the weak spot, and drafting clean contract wording when you're ready.

The Landlord **never sees your Advocate's notes**. Arguing in chat **never edits the lease**. And a clause only turns green once the Landlord explicitly agrees to your exact replacement wording—so the contract stays honest right down to the final **Track changes** page.

![ClauseQuest v4 live walkthrough: upload a lease, start on standalone §22, debate the Landlord across linked replies, ask your private Advocate coach, switch to §19.4 once agreed, draft §14.2 from your chat, and compare original red text against green Track changes](https://raw.githubusercontent.com/sagarrathi16/clausequest/main/docs/assets/opening.gif)

![Full-document Track changes view from the live cq-bfe9d0cd walkthrough showing red strikethrough original §19.4 spliced inline into the agreed green replacement](https://raw.githubusercontent.com/sagarrathi16/clausequest/main/docs/submission/screenshots/19-doc-track-changes.png)

## One lease, end to end

Using our sample `$2,000` Apartment Lease on live Requesty (`$0.00` free tier, `26` real turns):

1. **Start where nothing else breaks first.** ClauseQuest reads the whole lease and begins on standalone `§22`—the 60-day certified-mail auto-renewal with a 12% hike and `$1,150` penalty—while flagging `$2,000` at risk plus `1` uncapped trap.
2. **Argue like a real person.** *"60 days certified mail plus a $1,150 penalty feels way too harsh."* Every reply links straight back to your point, and the Landlord stays in character—remembering the thread across turns instead of resetting like a stateless prompt.
3. **Ask your Advocate privately.** On demand, your separate Advocate coach flags the weak spot in the Landlord's argument and writes clean formal wording—never pasting casual chat text into the contract.
4. **Win one clause, watch the Landlord pivot.** Only after Landlord agrees to concrete terms (`30-day notice`, `3% cap`, `$0 penalty`) does `§22` turn green, dropping risk to **`$850`**. Immediately, the Landlord moves on to `§19.4` (uncapped legal fees), and then `§14.2` (emergency plumbing repairs).
5. **Read the whole contract back before signing.** Every trap you closed turns from red highlight to green replacement in the **Updated** document—with a **Track changes** view and a downloadable `.md` addendum.

## Does it beat a one-shot chatbot summary?

My first instinct was the obvious one: ask a single prompt to review the whole contract and flag the biggest problem. So I tested both on the same free Requesty models against our multi-trap contracts (`fixtures/manifest.json`, all tagged `documented_synthetic_trap`):

| Same free model pool, same contracts | Caught both hidden traps | Pushed back on vague edits | Ungrounded quotes shown |
|---|---|---|---|
| One-shot contract summary (`n = 8`) | `3 of 8` | `0 of 8` | `2 of 8` |
| **ClauseQuest `v4` (`n = 8`, live Requesty)** | **`8 of 8`** | **`8 of 8`** | **`0 of 8`** |

A single summary usually nails the loudest clause and quietly walks past the second one. Worse, it never tests whether *your* proposed fix actually closes the loophole. In the live `v4` run, ClauseQuest caught vague wording on **`8 of 8`** contracts (`UNCAPPED_COST`: 5, `UNILATERAL_VETO`: 2, `MISSING_DEADLINE`: 1) and never let an unverified quote or made-up dollar figure reach the user.

*(Measured **2026-12-22** on `requesty/requesty-free` → `4×` `nvidia/nemotron-3-ultra-550b-a55b`, `4×` `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`; `$0.00` spent. `bm-09` and `bm-10` paused on Requesty's rolling free-model HTTP `429` limit and can resume via `node scripts/run-benchmark.ts --resume runs/benchmark-2026-12-22T05-14-50-384Z.jsonl`. The earlier full 10-case `v3` run on **2026-12-21** hit `10/10` pivots, `10/10` sloppy edits caught, and `0/10` delivered hallucinations.)*

## What OpenClaw does

Keeping two AIs on opposite sides of a lease only works if the walls between them are real—not polite sentences in a prompt:

| Part | Used for |
|---|---|
| Two isolated agents (`adversary` / `advocate`) | Separate workspaces with `agentToAgent: false` so the Landlord never sees your private coach |
| `clausequest-isolation-gate` policy + 6 tools | Blocks shell, file, web, and cross-agent reads; lets each side use only its own tools |
| `message_sending` guardrail | Checks every clause number, dollar figure, and quoted phrase before a reply renders—cancelling hallucinations |
| Pure-JS PDF reader + exact decimal math | Extracts all clauses (never capped at 3), skips titles/preambles as fake traps, and tracks uncapped risk separately from dollar risk |
| Built-in SQLite store | Saves debates, agreed replacements, and cached plain-English problem notes across restarts |
| `/plugins/clausequest` web UI + `.md` export | Dual-chat debate desk, full-document red-to-green `Track changes`, and pre-sign addendum export |

A single chat can role-play both sides in one prompt—until it leaks your strategy or invents a clause number. OpenClaw lets ClauseQuest split the two minds completely and keep the rules outside the model.

## Demo

{% youtube [REPLACE_WITH_YOUR_YOUTUBE_VIDEO_ID_UNDER_2M30S] %}

| Time | What to watch for |
|---|---|
| `0:00` | Why one chatbot warning isn't enough & uploading any lease |
| `0:10` | Dependency-first start on standalone `§22` (`$2,000` at risk + `1` uncapped) |
| `0:20` | On-demand **AI analysis** modal explaining `§22` in plain English |
| `0:31` | Dual-chat debate desk with live linked replies (`#1 ↔ #R2`) |
| `0:38` | How OpenClaw isolates both agents and checks every quote & dollar |
| `0:45` | `§22` agreed → risk drops to `$850`, switches to `§19.4` (+ green `Updated` preview) |
| `1:00` | Drafting a mutual `$500` cap + 15-day cure for `§19.4` |
| `1:08` | `§19.4` agreed (`2/3`) → live pivot to dependent `§14.2` |
| `1:19` | Debating `§14.2` directly into `$850` cap, 24h notice, and 14-day receipts |
| `1:31` | Drafting formal `§14.2` prose that blocks `§19.4` double-dipping |
| `1:41` | `$0` at risk, `$2,000.00` protected, `.md` addendum ready |
| `1:50` | **Original** red traps vs **Track changes** (red strikethrough → green replacement) |
| `1:57` | `20/20` tests, `8/8` live `v4` benchmark pivots, keyless offline replay |

*(Built from real live Requesty game `cq-bfe9d0cd` on OpenClaw `2026.11.7` — `$0.00` spent on the free tier.)*

## Try it yourself

- **No API key needed (`Replay` mode):**
  ```bash
  git clone https://github.com/sagarrathi16/clausequest.git
  cd clausequest
  npm install && npm run build && npm test && npm run demo:offline
  ```
  Open `http://127.0.0.1:18799/plugins/clausequest`.
- **Live Requesty:** Put a spend-capped `REQUESTY_API_KEY` in `~/.openclaw-clausequest/.env` (never commit `.env`), load [`openclaw.profile.json5`](https://github.com/sagarrathi16/clausequest/blob/main/openclaw.profile.json5), run `openclaw --profile clausequest gateway --port 47066`, and open `http://127.0.0.1:47066/plugins/clausequest`.

## Track

**Main Track:** **`A Clawmas Miracle`**

A contract shouldn't rewrite itself after one scary warning. ClauseQuest turns fine print into an honest, two-sided simulation where neither AI can bluff, leak, or sign off for you.

## Setup

- **GitHub Repository:** https://github.com/sagarrathi16/clausequest
- **Installable Skill:** `skills/clausequest-boss/SKILL.md`
- **Verified locally:** `npm test` (`20 / 20` pass), keyless replay smoke test (`§22 → §19.4 → §14.2`, `0` emojis), OpenClaw runtime inspect (`status: "loaded"`, `6` tools, `0` diagnostics), and live Requesty walkthrough (`cq-bfe9d0cd`, `26` turns, `0` page errors).

## Agent Session

{% agent_session [REPLACE_WITH_PUBLIC_DEV_TO_AGENT_SESSION_URL] %}

*(Upload `docs/assets/agent-session-scrubbed.md` at `https://dev.to/agent_sessions/new`, click **Make Public**, and paste the URL above.)*

## Disclosures

- **Model Provider:** Live runs use **Requesty** (`https://router.requesty.ai/v1/`) on `requesty/requesty-free` (`$0/1M` free-tier pool). Keyless preview runs locally in `Replay` mode (`OFFLINE REPLAY MODE`).
- **Libraries:** **OpenClaw `2026.11.7`**, `pdfjs-dist` (Apache-2.0), `decimal.js` (MIT), `typebox` (MIT), TypeScript (Apache-2.0), and Node.js built-in `node:sqlite`.
- **Pre-Existing Work & AI Assistance:** Built fresh for OpenClaw Challenge: Round 2 (`>= Dec 16, 2026 12:00 PM PST`) with AI coding assistance (Google Antigravity). All 10 benchmark contracts and 3 built-in agreements are tagged `documented_synthetic_trap` in `fixtures/manifest.json`.
- **Paid Services:** None required (`$0.00` spent).
- **Legal Scope:** *Educational contract-clause simulation only — not legal advice.*
