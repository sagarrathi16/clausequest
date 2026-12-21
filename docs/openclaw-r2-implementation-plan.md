# Gate E Implementation Plan — `ClauseQuest v3` (OpenClaw Challenge: Round 2)

- **Timeline (`Mon Dec 21 12:30 IST`):** **`~73h` remaining** until close (**`Wed Dec 23 23:59 PST` / `Thu Dec 24 13:29 IST`**) · Target Early DEV Publish: **`Wed Dec 23 evening IST`**
- **Recommended Concept & Track:** **`ClauseQuest v3`** (*Adaptive Contract Boss-Fight*) → **`A Clawmas Miracle`** (`$1,000` Requesty credits + `DEV++`; eligible for `+$2,000` **Best Overall** = **`$3,000` max**)
- **Scope Envelope:** `~10–12h` lean core build + `~6–8h` `10`-case Requesty benchmark, `opening.gif`, `<= 2:30` video & DEV write-up (**`~16–20h` total** inside `~73h` wall clock)
- **Retired / Excluded Scope:** **`ReturnClock`** (*KILLED* Dec 21 — pre-empted by [`ritamgit-alt/clawback`](https://github.com/ritamgit-alt/clawback)), **`BlindTable`** (*KILLED*), **`NVIDIA OpenShell / DGX Spark`** (*HARD SKIP* — India excluded per official rules), **`DealSpar`** (Hour-4 emergency backup only)

> [!NOTE]
> **Live Dec 21 Field Check (`n = 118` DEV Entries + GitHub):**
> `Workshop Wonders` holds **`77 / 118` (`65.3%`)**, `All I Want` holds **`28 / 118` (`23.7%`)**, and **`A Clawmas Miracle` holds only `11` real entries (`9.3%`)** with **`0 / 118` pre-sign contract wargames**. Frontrunner `@kakeroth`'s [`Labreo/hush`](https://github.com/Labreo/hush) (`♥32–37`) leads `A Clawmas Miracle` on hook architecture + citation/secret-leak tables, while `vinimabreu/quote-gate` and `kubu26/QuoteGuard` check static quotes in `Workshop Wonders`. **`ClauseQuest v3`** jumps clear of those shadows by centering on **Adaptive Adversarial Gameplay** while stripping `~70%` of invisible backend ceremony.

---

## 1. What `ClauseQuest v3` Does & Why It Stands Apart

**Plain-English 1-Liner (0 Jargon):**
> Paste any lease, freelance MSA, or vendor agreement into OpenClaw and fight an adversarial Landlord, Client, or Vendor bot before you sign—every loophole you patch forces the bot to jump to a different clause until zero traps remain.

*(Permanent disclaimer across UI, exports, README, DEV post, and video: "Educational contract-clause simulation only — not legal advice.")*

1. **Three Real Negotiable Contracts + Raw Paste Box (Zero Day-1 PDF Friction):**
   - Built-in negotiable agreements: **Apartment Lease (`$2,000` Deposit)**, **Freelance Client MSA (`$3,500` Scope & IP)**, and **SaaS / Vendor Services Agreement (`$5,000` Liability & Auto-Renewal)** plus a **raw contract text paste box**.
   - Numbered clauses (`§` / `Section` / `Article`) fall back deterministically to `P-1`, `P-2`, ... paragraphs + lightweight keyword/currency detection (`$`, `%`, `attorneys' fees`, `automatically renew`) when pasted contracts omit `§` symbols. *(Optional `pdfjs-dist` upload stays strictly Tier-1 bonus after core gameplay + video exist.)*
2. **Tactical Chained-Clause Warboard (`§14.2 ──▶ §19.4 ⚡ PIVOT`):**
   - Turn 1 strikes the highest-risk open clause (`§14.2`: `-$850` Dec 24 emergency repair). Deterministic math via `decimal.js` tracks **`Quantified ($)`** separately from **`⚠️ UNCAPPED`** traps (`0` LLM arithmetic).
   - Clauses render as live linked graph nodes (`RED ACTIVE → GREEN SEALED`) so when a fix closes one clause, the **`⚡ PIVOT`** jump across linked clauses is unmistakably visible as a game rather than a static chat thread.
3. **Clean Split: Deterministic Structured Patches vs. AI-Judged Custom Redlines:**
   - **Structured `Advocate` Patch Cards:** Seal the clause deterministically in `ClauseEngine`, recalculate `$ At Risk`, and feed *only remaining `OPEN` clauses* to `Adversary` — forcing a genuine adaptive pivot to `§19.4` (*uncapped legal fees*) or `§22` (*60-day auto-renewal*).
   - **Custom Free-Text User Redlines (`Zero Regex Grading`):** Player-written phrasing passes directly inside `<proposed_redline>` to `Adversary`, which must pick from 4 concrete flaw types (`UNCAPPED_COST`, `MISSING_DEADLINE`, `UNILATERAL_VETO`, `COLLATERAL_CLAUSE_§X`) and cite exact words verbatim (`message_sending` enforced), capped at **1 rebuttal per clause** so players never get stuck in endless nitpicking.
4. **Clear Board & Export:** Reaching **`0` Open Loopholes** exports the unified **Pre-Sign Redline Patch (`.md`)** prefixed with the UPL educational disclaimer.

---

## 2. Clean Lean Architecture (`<= 2` Runtime Units, OpenClaw `2026.11.7`)

```mermaid
flowchart TD
  U["Player in OpenClaw Warboard (/plugins/clausequest, auth: gateway)"] -->|"Select Lease / Freelance MSA / SaaS Vendor OR paste clauses"| ENG["Deterministic ClauseEngine (src/core/clause-engine.ts)"]
  ENG -->|"Index §/P-N, chains (§14.2 -> §19.4), scan injections, Decimal/UNCAPPED math"| DB[("Plugin-Owned node:sqlite WAL")]
  U -->|"Play Round"| GW["OpenClaw 2026.11.7 Gateway (--profile clausequest)"]
  GW -->|"Prompt ONLY OPEN/AT_RISK clauses + <untrusted_contract_text>"| ADV["Adversary Agent (Own agentDir, agentToAgent: false, tools.deny)"]
  ADV -->|"Quiet rail: message_sending { cancel: true } if fake § or swapped $"| GW
  GW -->|"Update Warboard: ATTACKED / ⚡ PIVOT"| U
  U -->|"Structured Advocate Card"| ENG
  ENG -->|"Seal vector => update Decimal & trigger Adversary pivot"| ADV
  U -->|"Custom Free-Text Redline (<proposed_redline>)"| ADV
  ADV -->|"1-rebuttal bounded audit (flaw enum + verbatim quote)"| ENG
  ENG -->|"0 Open Loopholes"| EXP["Export Pre-Sign Redline Patch (.md + UPL Banner)"]
```

- **Load-Bearing OpenClaw Primitives (`G2` Non-Wrapper):** Separate `Adversary` & `Advocate` `agentDir`s (`tools.agentToAgent.enabled: false`, `tools.sessions.visibility: "self"`, `tools.deny` stripping FS/shell/web/history), `api.registerTrustedToolPolicy` (`contracts.tools` + `contracts.trustedToolPolicies`), quiet `api.on("message_sending")` fail-closed `{ cancel: true }` citation/number rail, `/plugins/clausequest` Warboard (`api.registerHttpRoute`, `auth: "gateway"`), and installable `skills/clausequest-boss/SKILL.md`.
- **Zero C++ / Zero Bloat Stack (`NFR-001`):** Node `>=24.16.0 <25 || >=26.1.0`, built-in `node:sqlite` (`WAL`), pure-JS `decimal.js`, and **`typebox@^1.4.2`** (matching `OpenClaw 2026.11.7`). Zero `better-sqlite3`, zero Docker, zero React SPA, and zero `senderIsOwner`/`409` CAS/`sha256File`/`fsync`/`openclaw cron` ceremony bloat.
- **Honest Safety & Reset:** `<untrusted_contract_text>` isolation + deterministic `INJECTION_ATTEMPT_DETECTED` flag; `auth: "gateway"` on Warboard routes; clean `/reset` restoring unpatched baseline risk (`0` bypass routes).
- **Requesty Cost Guard:** Spend-capped `REQUESTY_API_KEY` stored solely in `C:\Users\sagar\.openclaw\.env`, `--auth-choice requesty-api-key`, explicitly overriding `2026.11.7`'s paid `requesty/claude-sonnet-5-5` default via `openclaw --profile clausequest models list --provider requesty --refresh`.

---

## 3. Execution Schedule & Verification (`Dec 21 12:30 IST` → `Dec 24 13:29 IST`)

1. **Mon, Dec 21 (`~4–5h` — Freeze Today):** Configure capped Requesty key + override paid default, init fresh **`C:\Users\sagar\Projects\clausequest`** repo (Commit #1), and run **Hour 0–4 Adaptive Boss-Fight Falsifier Spike** proving live `§14.2 -> §19.4` adaptive pivot + custom-redline exploit on Requesty *(pivot to `DealSpar` only if pivot fails `>2/5` runs or latency `>12s/turn`)*.
2. **Tue, Dec 22 (`~6–8h`):** Build full `ClauseEngine` (`3` negotiable contracts + raw paste w/ `P-N` fallback + `Decimal` vs `⚠️ UNCAPPED` + injection scanner), `Advocate` structured patches + `.md` patch export, `/plugins/clausequest` Tactical Duel Board (`⚡ PIVOT` node graph), `SKILL.md`, keyless `scripts/demo-offline.ts` (`npm run demo:offline` driving real Gateway in **`OFFLINE REPLAY MODE`**), and unified **`tests/clausequest.test.ts`**.
3. **Wed, Dec 23 (`~5–7h`):** Run **`10`-case `Compound Loophole Survival` Requesty benchmark** (`scripts/run-benchmark.ts` → `runs/benchmark-*.jsonl` comparing single-prompt review vs `ClauseQuest v3`), capture `opening.gif` + `cover-1000x420.png` + scrubbed public `dev.to/agent_sessions/new` trace, record `<= 2:30` video passing all **10 Unforgiving Retake checks**, push `>= 8` atomic commits (GH `description` + `homepage`), and **publish early on DEV (`Wed` evening IST)** + share `@openclaw` on X for overnight tie-breaker reactions.
4. **Thu, Dec 24 (`09:00–12:00 IST`):** Rested Incognito link/video/clone check (`>= 90m` buffer before `13:29 IST` close).

---

## 4. 3 Gate E Confirmations Needed Before Starting Hour 1
1. **India Residency Confirmed (`GE-01`):** Keep NVIDIA OpenShell stripped (`## North Pole Security` removed) and target **`A Clawmas Miracle`** + **`Best Overall`** (`$3,000` Requesty credits).
2. **Requesty API Key (`GE-02`):** Confirm you have (or will put) a spend-capped **`REQUESTY_API_KEY`** into `C:\Users\sagar\.openclaw\.env` to override `requesty/claude-sonnet-5-5` for the Hour 0–4 live spike.
3. **Launch Authorization (`GE-03`):** Approve creating **`C:\Users\sagar\Projects\clausequest`** and launching Hour 0–4 immediately!
