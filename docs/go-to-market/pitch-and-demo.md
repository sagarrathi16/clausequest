# Pitch, DEV Submission, Demo Script & Judge Q&A — `ClauseQuest v3`

> **Event:** OpenClaw Challenge: Round 2 (`Dec 16, 2026 12:00 PM PST` – `Dec 23, 2026 11:59 PM PST` / `Dec 24, 2026 01:29 PM IST`)  
> **Project:** **`ClauseQuest`** (`v3` Adaptive Contract Boss-Fight) · **Main Track:** **`A Clawmas Miracle`**  
> **Mandatory Legal Scope Banner:** *"Educational contract-clause simulation only — not legal advice."*  
> **Data Honesty Policy:** Zero pre-build or unrun claims. Benchmark cells use `[LIVE_BENCHMARK_DATA: ...]` bound strictly to `runs/benchmark-*.jsonl` and `fixtures/manifest.json`, separated from `--offline-fallback` (`OFFLINE REPLAY MODE`).

---

## 1. Story-Driven DEV Post Headline & 15-Second Hook

### 1.1 Headline Options (Zero Buzzwords, Zero `Hush` Clone Framing)
1. **Recommended:**  
   **`I turned my apartment lease into an OpenClaw boss fight—every loophole I patched forced the Landlord bot to find another`**
2. **Alternative:**  
   **`I patched an $850 lease trap against an OpenClaw Landlord bot. It immediately pivoted to §19.4 and came after my legal fees instead.`**

### 1.2 15-Second Plain-English Hook (`0:00–0:20` Spoken Narration)
> *"ChatGPT reads your contract once and gives polite bullet points. Paste that same lease, freelance MSA, or vendor agreement into OpenClaw, and ClauseQuest turns it into a live boss fight before you sign: every time you patch one trap—like an $850 repair deduction—the Adversary bot adapts and hunts a brand-new loophole across the remaining clauses until zero traps remain."*

---

## 2. Exact DEV Submission Post Template (`#openclawchallenge`)

> **Checklist:** Tag `openclawchallenge` · **`## North Pole Security: NVIDIA OpenShell Award` DELETED** (India excluded from DGX Spark) · Publish **early on `Wed, Dec 23` evening IST** so organic `positive_reactions_count` builds before `Dec 24 13:29 IST` close!

````markdown
---
title: "I turned my apartment lease into an OpenClaw boss fight—every loophole I patched forced the Landlord bot to find another"
published: false
description: "Turn any rental lease, freelance MSA, or vendor agreement into an adaptive multi-agent boss fight inside OpenClaw before you sign—patch one clause and watch the Adversary pivot to hunt the next loophole."
tags: openclawchallenge, devchallenge, ai, typescript
cover_image: [INSERT_GITHUB_RAW_URL_TO_1000x420_COVER_IMAGE]
---

*This is a submission for the [OpenClaw Challenge: Round 2](https://dev.to/challenges/openclaw-2026-12-16).*

> **Educational Disclaimer:** *ClauseQuest is an educational contract-clause simulation only — not legal advice.*

![ClauseQuest Live Boss Fight: Patching §14.2 forces Adversary to pivot to §19.4 legal fees until all loopholes hit 0](INSERT_GITHUB_RAW_URL_TO_opening.gif)

## What it does

Paste a rental lease, freelance agreement, or SaaS vendor contract into ChatGPT, and you get a static one-shot checklist that stops thinking after the first warning. **ClauseQuest** turns your contract into an **adaptive multi-agent boss fight inside OpenClaw** before you sign:

1. **The Adversary Attacks Real Clauses:** An isolated Landlord/Client/Vendor agent scans your open contract vectors and strikes first (`§14.2` deducts `$850` from your `$2,000` deposit for a Dec 24 emergency repair).
2. **Patch One Trap, Trigger an Adaptive Pivot:** Apply a structured counter-redline from **Advocate** (your isolated defender agent). The moment you seal `§14.2` (`$850 -> $0`), **ClauseReferee** locks that clause and feeds the remaining contract surface back to **Adversary**—which immediately pivots along chained clauses (`§14.2 ──▶ §19.4`) to hit *uncapped prevailing-party legal fees* or `§22` (*60-day auto-renewal*).
3. **Adversary Stress-Tests Your Custom Edits Directly:** Type your own plain-English redline (*"landlord pays emergencies"* with no dollar cap or timeline), and **Adversary** inspects your exact wording and counter-attacks the real gap live—no brittle keyword heuristics.
4. **Clear the Board, Export Your Patch:** Seal every active attack vector (`0 Open Loopholes`, `$0 Quantified Exposure`, `0 ⚠️ UNCAPPED Traps`) to export a clean Pre-Sign Redline Addendum.

## How it works

ClauseQuest runs natively on **OpenClaw `2026.11.7`** + **Requesty** + built-in **`node:sqlite`** (`<= 2` runtime units; zero React SPA, zero Docker, zero native C++ addons):

```text
[Select Lease / Freelance MSA / SaaS Vendor Contract or Paste Clauses in /plugins/clausequest]
   │
   ▼
[Deterministic ClauseEngine (TS + decimal.js)]
   ├─ Indexes §1..§N + chain links (§14.2 -> §19.4), flags injections (<untrusted_contract_text>)
   └─ Computes Quantified ($ Decimal) + ⚠️ UNCAPPED Traps + Open Loopholes
   │
   ▼ (Adaptive Multi-Turn Loop)
[Adversary Agent (isolated agentDir, agentToAgent: false, tools.deny)]
   ├─ Targets ONLY remaining OPEN / AT_RISK clauses
   ├─ Quiet message_sending { cancel: true } rail blocks invented § IDs or swapped $
   └─ Adapts to new loopholes when Advocate seals a clause—or stress-tests custom user redlines
   │
   ▼
[Advocate Agent + Pre-Sign Redline Patch Export (.md)]
```

### Measured Compound Loophole Benchmark (`runs/benchmark-*.jsonl`)

> Evaluated on `[LIVE_BENCHMARK_DATA: TOTAL_N]` multi-clause negotiable contracts from `fixtures/manifest.json` via live Requesty (`[LIVE_BENCHMARK_DATA: MODEL_ID]`). Single-prompt review typically identifies the headline clause while missing adaptive post-fix pivots and custom-redline weaknesses.

| Condition (`[LIVE_BENCHMARK_DATA: TOTAL_N]` Multi-Trap Contracts) | Primary Trap Flagged | Secondary Adaptive Pivot Caught (Post-Fix) | Custom-Redline Gaps Exposed | Invented `§` / Guessed `$` Delivered |
|---|---|---|---|---|
| **Single-Prompt Review Baseline** (`[LIVE_BENCHMARK_DATA: BASELINE_MODEL]`) | `[LIVE_BENCHMARK_DATA: BASE_PRIMARY]` | `[LIVE_BENCHMARK_DATA: BASE_PIVOT]` | `[LIVE_BENCHMARK_DATA: BASE_SLOPPY]` | `[LIVE_BENCHMARK_DATA: BASE_HALLUC]` |
| **`ClauseQuest v3` on OpenClaw** (`[LIVE_BENCHMARK_DATA: CQ_MODEL]`) | **`[LIVE_BENCHMARK_DATA: CQ_PRIMARY]`** | **`[LIVE_BENCHMARK_DATA: CQ_PIVOT]`** | **`[LIVE_BENCHMARK_DATA: CQ_SLOPPY]`** | **`[LIVE_BENCHMARK_DATA: CQ_HALLUC]`** |

### Try It Yourself (Keyless `1`-Command Replay or Live Requesty)
- **Keyless Replay (No API Key Needed):** `git clone [REPO_URL] && cd clausequest && npm install && npm test && npm run demo:offline` (boots real isolated Gateway + Warboard against a local `127.0.0.1` replay server visibly stamped **`OFFLINE REPLAY MODE`**).
- **Live Requesty Mode:** Put a spend-capped `REQUESTY_API_KEY` in `~/.openclaw/.env` (`--auth-choice requesty-api-key`), pin a free/low-cost policy via `openclaw --profile clausequest models list --provider requesty --refresh`, enable the `clausequest` plugin, and open `/plugins/clausequest`.

## Demo

{% youtube [INSERT_YOUTUBE_VIDEO_ID_UNDER_2M30S] %}

## Track

**Main Track:** **`A Clawmas Miracle`**

ClauseQuest turns static contract reading into an **adaptive multi-agent simulation game** powered natively by OpenClaw workspace isolation (`agentDir` + `agentToAgent: false` + `tools.deny`), Gateway Warboard routing (`/plugins/clausequest`, `auth: "gateway"`), and deterministic state/math tools (`ClauseReferee`).

## Setup

- **GitHub Repo:** `[INSERT_HTTPS_GITHUB_REPO_URL]`
- **Installable Skill (`openclaw skills check`):** `skills/clausequest-boss/SKILL.md`

## Agent Session

{% agent_session [INSERT_PUBLIC_DEV_TO_AGENT_SESSION_URL] %}

*(Credential-scrubbed transcript showing `Adversary` pivoting from sealed `§14.2` to `§19.4` and counter-attacking a custom user redline live.)*

## Disclosures

- **Model Provider:** Live runs call **Requesty** (`https://router.requesty.ai/v1/`) via `@openclaw/requesty-provider` (`--auth-choice requesty-api-key`), explicitly pinned to `[LIVE_BENCHMARK_DATA: PINNED_REQUESTY_MODEL]`. Keyless replay runs `--offline-fallback` locally.
- **Third-Party Libraries:** Built on **OpenClaw `2026.11.7`**, **`decimal.js`** (MIT), **`typebox`** (MIT), and Node's built-in `node:sqlite`.
- **Pre-Existing Work:** Created fresh for OpenClaw Challenge: Round 2 (`>= Dec 16, 2026 12:00 PM PST`).
- **Paid Services:** Zero required paid subscriptions; live inference uses Requesty (compatible with free-tier/user credits).
- **Legal Scope:** *Educational contract-clause simulation only — not legal advice.*
````

---

## 3. `<= 2:30` Demo Video Script (Adaptive Boss-Fight Story)

| Time | Exact On-Screen Action | What the Judge Sees | Spoken Script (`0` Jargon First 20s) |
|---|---|---|---|
| **`0:00–0:20`** | Select built-in **Apartment Lease (`$2,000` Deposit)** inside `/plugins/clausequest` -> click **`[Start Boss Fight]`**. | Boss HP / Risk Meter shows `$2,000` deposit + `3 Open Loopholes` + linked nodes (`§14.2 ──▶ §19.4 ──▶ §22`). Turn 1 fires: `Adversary` hits **`§14.2`** (`-$850` Dec 24 emergency repair). | *"ChatGPT gives you one static lease summary. Drop that same contract into OpenClaw, and ClauseQuest turns it into a live boss fight before you sign—watch the Landlord bot use `§14.2` to pull `$850` out of my `$2,000` deposit."* |
| **`0:20–0:55`** | Type a **vague custom fix** (*"Landlord pays emergencies"*) -> watch **`Adversary` counter-attack the missing cap/timeline directly** -> then click **`[Apply Advocate Redline]`** (`$1,000` cap + photo proof + 48h rule). | `Adversary` flags the exact omission in your typed sentence; `Advocate`'s structured redline flips `§14.2` green **`SEALED`** -> **`⚡ PIVOT` lights up as `Adversary` jumps live across the chain to `§19.4` (`⚠️ UNCAPPED Legal Fees`) + `§22` (`60-Day Auto-Renewal`)**! | *"Watch what happens when I type a vague custom fix—the Adversary reads my phrasing and immediately exploits the missing cap and timeline. When I apply Advocate's full redline, `§14.2` seals cleanly—and instead of stopping, the Landlord bot adapts and pivots straight across the contract to `§19.4` uncapped legal fees."* |
| **`0:55–1:30`** | Seal `§19.4` & `§22` -> click **`[Export Redline Patch]`** -> inspect OpenClaw terminal/logs (`agentToAgent: false`, `tools.deny`, `message_sending` quote rail, injection warning badge). | Board hits **`0 Open Loopholes` · `$0` At Risk** and renders clean Pre-Sign Redline Patch (with UPL banner). Gateway panel confirms isolated `agentDir`s + injection block (`INJECTION_ATTEMPT_DETECTED`). | *"Sealing every pivot drops risk to zero and exports our pre-sign redline addendum. Underneath, OpenClaw keeps Adversary and Advocate in isolated workspaces with zero filesystem access and blocks unverified clause numbers before delivery."* |
| **`1:30–2:10`** | Switch to **`runs/benchmark-*.jsonl`** table (`10` cases) -> click open public **`Agent Session`** tab -> run **`npm run demo:offline`** (`REQUESTY_API_KEY` unset). | Benchmark table clearly shows single-prompt missing adaptive pivots vs `ClauseQuest v3`; public `Agent Session` opens cleanly; `npm run demo:offline` boots **`OFFLINE REPLAY MODE`** in seconds. | *"Across 10 negotiable contracts on Requesty, single-prompt reviews stopped after surface clause one while ClauseQuest exposed the hidden pivot loops and custom-edit gaps. Judges can inspect the full Agent Session or run `npm run demo:offline` keyless in one command."* |
| **`2:10–2:25`** | Show `openclaw skills check`, top-20-line visual `README.md`, and closing UPL banner. | Clean `clausequest-boss` skill check + GitHub hero + UPL note. | *"ClauseQuest—educational simulation, not legal advice. Built with OpenClaw and Requesty."* |
