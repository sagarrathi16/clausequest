---
title: "Before I sign a lease, I make two AIs argue over it—and neither can change a word alone"
published: false
description: "Why one-shot contract summaries leave you unprepared—and how ClauseQuest uses two isolated OpenClaw agents to let you rehearse real pushback before signing."
tags: openclawchallenge, devchallenge, ai, typescript
cover_image: https://raw.githubusercontent.com/sagarrathi16/clausequest/main/docs/assets/cover-1000x420.png
---

*This is a submission for the [OpenClaw Challenge: Round 2](https://dev.to/challenges/openclaw-2026-12-16).*

> *Educational contract-clause simulation only — not legal advice.*

## What it does

Everyone has been here: you get a 4-page PDF at 11 PM before move-in day, or a freelance client sends a "standard" contract right before kickoff. You drop it into a chatbot. It highlights a scary paragraph, hands you three generic bullet points, and says *"consider asking for a cap."*

Then you actually write back — *"can we keep this fair?"* — and the chatbot immediately tells you your reply looks great. **A real landlord, client, or vendor never reacts like that.**

That is **ClauseQuest**. Instead of reading a passive checklist, you step into a live two-sided negotiation inside OpenClaw. One AI defends the contract like a stubborn counterparty. A completely separate AI sits privately on your side as your **Advocate** — spotting weak spots in the other side's argument and drafting clean replacement wording when you are ready.

Neither side can silently rewrite the document. Arguing in chat never touches the contract. A clause only turns from red to green after the counterparty explicitly agrees to your exact replacement wording.

![ClauseQuest v4 live walkthrough: upload a lease, start on standalone §22, debate the Landlord across linked replies, ask your private Advocate coach, switch to §19.4 once agreed, draft §14.2 from your chat, and compare original red text against green Track changes](https://raw.githubusercontent.com/sagarrathi16/clausequest/main/docs/assets/opening.gif)

![Full-document Track changes view from the live cq-bfe9d0cd walkthrough showing red strikethrough original §19.4 spliced inline into the agreed green replacement](https://raw.githubusercontent.com/sagarrathi16/clausequest/main/docs/submission/screenshots/19-doc-track-changes.png)

## Why this matters (and who actually needs it)

Most contract tools solve the wrong moment. Enterprise platforms like Ironclad or DocuSign are built for legal teams paying thousands a year. Ordinary chatbots behave like an overly polite friend — they summarize a PDF once, then rubber-stamp whatever edit you type.

**ClauseQuest is built for the awkward hour before you hit Send:**

- **You rehearse real pushback, not generic advice.** Try writing *"just handle emergency repairs fairly"* and watch the Landlord bot immediately reject it for missing a dollar cap and a deadline. By the time you email the real counterparty, your wording has already survived a tough counter-argument.
- **Your strategy stays private.** In a single chat window, role-playing both sides leaks context. Here, your **Advocate** lives in a separate OpenClaw workspace (`agentToAgent: false`) — the counterparty never sees your coaching notes or early drafts.
- **Neither AI can bluff or invent numbers.** Every clause ID, dollar figure, and quoted phrase is checked against the actual contract text before it appears on screen. If a model hallucinates a section or swaps a dollar amount, the reply is blocked instead of shown.
- **Fixes close backdoors in the right order.** Contracts chain together — uncapped legal fees in one section can quietly undo a cap in another. ClauseQuest starts on standalone clauses first so closing one trap never leaves a side door open.
- **Clean language goes into your contract — never chat slang.** Your plain-English debate stays in the thread; only formal drafted clauses ever splice into the **Updated** document and downloadable redline addendum.

### Who would actually open this?
- **Renters** checking a lease the night before move-in (deposit deductions, 60-day auto-renewals, emergency repair traps).
- **Freelancers & indie developers** pushing back on a first client MSA (unlimited revisions, Net-90 holdbacks, IP grabs over pre-existing tools).
- **Small founders** reviewing a SaaS vendor agreement (one-way indemnities, weak uptime credits, surprise renewal penalties).

## What happened on a $2,000 apartment lease

Rather than building a toy demo, I tested the full flow live on a sample `$2,000` lease (`cq-bfe9d0cd`, `26` real turns on Requesty's `$0.00` free tier):

- It started on standalone **`§22`** (60-day certified-mail auto-renewal, 12% hike, `$1,150` penalty). After three turns of pushback and one private **Advocate** tip, the Landlord agreed to 30-day notice, a 3% rent cap, and `$0` penalty — dropping exposure from **`$2,000`** to **`$850`**.
- The moment `§22` locked in green, the Landlord shifted straight to uncapped legal fees in **`§19.4`** — closed with a mutual `$500` cap and a 15-day cure window.
- Finally, debating **`§14.2`** (emergency plumbing repairs) directly without calling the coach first pushed the Landlord into naming concrete compromise terms (`$850` cap, 24-hour notice, 14-day itemized receipts). Advocate turned those terms into formal prose that also blocked double-dipping under `§19.4` — bringing the entire lease to **`$0` at risk** and **`$2,000.00` protected**.

## Does it actually beat a one-shot chatbot summary?

I ran both against the same free Requesty model pool on our multi-trap test contracts (`fixtures/manifest.json`, all tagged `documented_synthetic_trap`):

| Same free model pool, same contracts | Caught both hidden traps | Pushed back on vague edits | Ungrounded quotes shown |
|---|---|---|---|
| One-shot contract summary (`n = 8`) | `3 of 8` | `0 of 8` | `2 of 8` |
| **ClauseQuest `v4` (`n = 8`, live Requesty)** | **`8 of 8`** | **`8 of 8`** | **`0 of 8`** |

A single summary usually catches the loudest warning and misses the second one — and never stress-tests your proposed fix. ClauseQuest caught vague wording on **`8 of 8`** contracts (`UNCAPPED_COST`: 5, `UNILATERAL_VETO`: 2, `MISSING_DEADLINE`: 1) and delivered **`0`** unverified quotes or fabricated dollar figures.

*(Measured **2026-12-22** on `requesty/requesty-free` → `4×` `nvidia/nemotron-3-ultra-550b-a55b`, `4×` `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`; `$0.00` spent. Cases `bm-09`–`bm-10` paused on Requesty's rolling free-model HTTP `429` limit and can resume via `node scripts/run-benchmark.ts --resume runs/benchmark-2026-12-22T05-14-50-384Z.jsonl`. Prior full 10-case `v3` reference run on **2026-12-21**: `10/10` pivots, `10/10` sloppy edits caught, `0/10` delivered hallucinations.)*

## What OpenClaw actually enforces

Keeping two AIs honest on opposite sides of a contract only works when the walls live **outside the prompt**:

| OpenClaw piece | Job it does |
|---|---|
| Isolated `adversary` & `advocate` agents | Separate workspaces with `agentToAgent: false` so coaching stays strictly private |
| `clausequest-isolation-gate` + 6 typed tools | Blocks shell, file, web, and cross-agent reads; scopes each side to its own tools |
| `message_sending` guardrail | Cancels replies with fake clause IDs, mismatched dollars, or non-verbatim quotes |
| Pure-JS PDF reader + exact decimal math | Pulls all clauses (up to 80, titles/preambles skipped) and splits dollar risk from uncapped risk |
| Built-in SQLite + `/plugins/clausequest` UI | Saves full debates, green replacements, cached plain-English problem notes, and `.md` exports |

## Demo

{% youtube [REPLACE_WITH_YOUR_YOUTUBE_VIDEO_ID] %}

Key moments: **`0:00`** intro & upload · **`0:10`** `§22` start (`$2,000` at risk) · **`0:31`** live linked debate · **`0:38`** OpenClaw isolation & quote check · **`0:45`** `§22` agreed → `§19.4` · **`1:19`** negotiating `§14.2` · **`1:50`** red vs. green **Track changes**.

*(Recorded from live Requesty game `cq-bfe9d0cd` on OpenClaw `2026.11.7` — `$0.00` spent on the free tier.)*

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

A contract shouldn't rewrite itself after one scary warning. ClauseQuest turns fine print into an honest, two-sided rehearsal where neither AI can bluff, leak, or sign off for you.

## Setup

- **Repository:** https://github.com/sagarrathi16/clausequest
- **Installable Skill:** `skills/clausequest-boss/SKILL.md`
- **Verified:** `npm test` (`20 / 20` pass), keyless replay smoke test (`§22 → §19.4 → §14.2`, `0` emojis), OpenClaw runtime inspect (`status: "loaded"`, `6` tools, `0` diagnostics), live walkthrough (`cq-bfe9d0cd`, `26` turns, `0` page errors).

## Agent Session

{% agent_session [REPLACE_WITH_NUMERIC_ID_ONLY_OR_DELETE_THIS_LINE] %}

*(Optional — if using DEV's beta uploader, upload `docs/assets/session-clausequest-v4-build.json`, make it public, and paste **only the ID** after `/agent_sessions/`. Full scrubbed live `v4` OpenClaw runtime transcript: [`docs/assets/agent-session-scrubbed.md`](https://github.com/sagarrathi16/clausequest/blob/main/docs/assets/agent-session-scrubbed.md).)*

## Disclosures

- **Model Provider:** Live runs use **Requesty** (`https://router.requesty.ai/v1/`) on `requesty/requesty-free` (`$0/1M` pool). Keyless preview runs locally in `Replay` mode (`OFFLINE REPLAY MODE`).
- **Libraries:** **OpenClaw `2026.11.7`**, `pdfjs-dist` (Apache-2.0), `decimal.js` (MIT), `typebox` (MIT), TypeScript (Apache-2.0), and Node.js `node:sqlite`.
- **Pre-Existing Work & AI Assistance:** Built fresh for OpenClaw Challenge: Round 2 (`>= Dec 16, 2026 12:00 PM PST`) with AI coding assistance (Google Antigravity). All 10 benchmark contracts and 3 built-in agreements are tagged `documented_synthetic_trap` in `fixtures/manifest.json`.
- **Paid Services:** None required (`$0.00` spent).
- **Legal Scope:** *Educational contract-clause simulation only — not legal advice.*
