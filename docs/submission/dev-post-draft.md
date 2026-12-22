---
title: "Before I sign a lease, I make two AIs argue over it—and neither can change a word alone"
published: false
description: "Most contract chatbots hand you one warning and stop. ClauseQuest lets you debate a stubborn virtual Landlord inside OpenClaw with a private Advocate coach—updating the lease only after both sides agree."
tags: openclawchallenge, devchallenge, ai, typescript
cover_image: https://raw.githubusercontent.com/sagarrathi16/clausequest/main/docs/assets/cover-1000x420.png
---

*This is a submission for the [OpenClaw Challenge: Round 2](https://dev.to/challenges/openclaw-2026-12-16).*

> *Educational contract-clause simulation only — not legal advice.*

## Why I built this — and why anyone would use it

Nobody wants to spend $400 on a lawyer just to double-check a $2,000 apartment lease or a $3,500 freelance contract. So most people do the same thing: paste the PDF into ChatGPT, skim a polite bullet list (*"consider asking for a fee cap"*), and close the tab.

Then they open their email to ask the Landlord for a change—and freeze.

Because **knowing a clause is bad isn't the same as knowing how to negotiate it.** The moment you reply, the other side pushes back: *"That penalty protects me if you break the lease."* Or you propose a sentence that *sounds* fair—*"Landlord handles repairs reasonably"*—not realizing you still left yourself completely exposed.

I built **ClauseQuest** so you can rehearse the hard conversation *before* you hit Send on the real one. You drop in a lease, freelance contract, or vendor agreement, argue with a stubborn virtual counterparty, pull in a private coach when you're stuck, and watch whether your actual wording survives pushback—all before a single word of the agreement changes.

Who this is genuinely useful for:
- **First-time renters** checking security deposit deductions, emergency repair rules, and surprise auto-renewals.
- **Freelancers & solo builders** stress-testing client MSAs for scope creep, unpaid revisions, IP grabs, and Net-90 lock-ins.
- **Small founders** reading vendor contracts before signing up for uncapped indemnity or sneaky renewal penalties.

## What's actually different from pasting a PDF into ChatGPT

| What you normally get | What makes ClauseQuest different |
|---|---|
| One static summary that flags the loudest trap and stops | **Adaptive follow-through:** close one clause and the counterparty immediately moves to the next hidden trap (`§22 → §19.4 → §14.2`) |
| Tells you *"negotiate this"* — leaves you to figure out how | **Rehearsal under pushback:** argue in plain English, hear how the other side defends the clause, and test concrete compromises |
| Praises vague edits like *"make fees reasonable"* | **Catches sloppy wording before the real counterparty does:** flags missing deadlines, uncapped costs, unilateral vetoes, and cross-clause loopholes |
| Quietly rewrites the contract even if nobody would sign it | **Locked until both sides agree:** arguing never changes the lease; only formal wording accepted by the counterparty turns green in **Track changes** |
| One prompt role-playing both sides (leaks hints, invents quotes) | **Two isolated OpenClaw agents + quote guardrail:** your private Advocate never leaks to the Landlord, and ungrounded dollar figures or fake quotes are cancelled before they render |

## What it does

![ClauseQuest v4 live walkthrough: upload a lease, start on standalone §22, debate the Landlord across linked replies, ask your private Advocate coach, switch to §19.4 once agreed, draft §14.2 from your chat, and compare original red text against green Track changes](https://raw.githubusercontent.com/sagarrathi16/clausequest/main/docs/assets/opening.gif)

You upload a PDF, TXT, MD, or paste raw text (every clause is pulled in—never capped at three). Inside OpenClaw, **ClauseQuest** opens a dual-chat desk:

- **Your side (left):** argue naturally, or click **Ask Advocate** privately whenever you want backup. Your Advocate spots weak points in the other side's argument and turns your plain-English terms into clean formal contract wording—never pasting casual chat text into the lease.
- **Counterparty's side (right):** an isolated **Landlord**, **Client**, or **Vendor** agent stays in character across turns, links each reply directly back to your point, and tests every formal clause you propose for real remaining loopholes.
- **Full document view (`Original` / `Updated`):** watch red-highlighted traps turn into green agreed replacements inside the full agreement, with a **Track changes** toggle and a downloadable `.md` addendum when you're done.

### One moment that surprised me while building this

When I tested a live model (`google/gemma-4-31b-it`) on a `§14.2` repair cap that looked completely solid—*$150 cap, 24-hour notice, itemized receipts*—the Landlord bot still refused to fold. It caught a **cross-clause loophole**: *"Sure, repairs are capped at $150—but §19.4 still lets me charge you unlimited legal fees if we argue over whether the leak was negligence."*

That is the exact kind of trap a single-clause rewrite misses, and it's why ClauseQuest keeps every open clause visible to the counterparty and sorts standalone prerequisites first (`§22 → §19.4 → §14.2` on the sample `$2,000` Apartment Lease).

## Does it beat a one-shot chatbot summary?

I ran both on the same free Requesty models against our multi-trap test contracts (`fixtures/manifest.json`, all tagged `documented_synthetic_trap`):

| Same free model pool, same contracts | Caught both hidden traps | Pushed back on vague edits | Ungrounded quotes shown |
|---|---|---|---|
| One-shot contract summary (`n = 8`) | `3 of 8` | `0 of 8` | `2 of 8` |
| **ClauseQuest `v4` (`n = 8`, live Requesty)** | **`8 of 8`** | **`8 of 8`** | **`0 of 8`** |

A single summary usually catches the loudest warning and walks right past the second one—and never checks whether *your* proposed edit actually closes the gap. In the live `v4` run, ClauseQuest caught vague wording on **`8 of 8`** contracts (`UNCAPPED_COST`: 5, `UNILATERAL_VETO`: 2, `MISSING_DEADLINE`: 1) and let **`0 of 8`** ungrounded quotes through.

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

## Demo

{% youtube ock7TL1pons %}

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

{% agent_session building-clausequest-v4-dual-chat-contract-debate-desk-on-openclaw-hdb06n %}

*(Runtime `v4` 26-turn OpenClaw transcript also available on GitHub: [agent-session-scrubbed.md](https://github.com/sagarrathi16/clausequest/blob/main/docs/assets/agent-session-scrubbed.md).)*

## Disclosures

- **Model Provider:** Live runs use **Requesty** (`https://router.requesty.ai/v1/`) on `requesty/requesty-free` (`$0/1M` free-tier pool). Keyless preview runs locally in `Replay` mode (`OFFLINE REPLAY MODE`).
- **Libraries:** **OpenClaw `2026.11.7`**, `pdfjs-dist` (Apache-2.0), `decimal.js` (MIT), `typebox` (MIT), TypeScript (Apache-2.0), and Node.js built-in `node:sqlite`.
- **Pre-Existing Work & AI Assistance:** Built fresh for OpenClaw Challenge: Round 2 (`>= Dec 16, 2026 12:00 PM PST`) with AI coding assistance (Google Antigravity). All 10 benchmark contracts and 3 built-in agreements are tagged `documented_synthetic_trap` in `fixtures/manifest.json`.
- **Paid Services:** None required (`$0.00` spent).
- **Legal Scope:** *Educational contract-clause simulation only — not legal advice.*
