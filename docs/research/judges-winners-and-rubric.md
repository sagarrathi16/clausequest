# Judges, Past Winners & Rubric Analysis — OpenClaw Challenge: Round 2

- **Verified Access Date:** `2026-12-18`
- **Epistemic Standard:** Claims are tagged `FACT` (directly observed in local snapshots of official DEV/MLH pages, API JSON, or repo loss memory), `INFERENCE` (reasoned synthesis across verified evidence), or `ASSUMPTION` (planning hypothesis requiring confirmation). All Round 1 and Round 2 entry observations are from **`metadata/write-up`** snapshots only — **no demo videos were `watched`**.
- **Placement Restraint:** Per `HACKATHON_LOSS_MEMORY.md` §5, this report makes **zero optimistic placement predictions** (`"Top X"`, `"#1"`, `"Guaranteed Winner"`).

---

## 1. Official Contest Rules, Track Mechanics & Compliance Gates (`FACT`)

Source snapshots: `oc_r2_challenge.txt`, `oc_contest_rules_8592.txt`, `oc_official_rules.txt`, `openclaw_r2_body.md`, `oc_survey.txt` (accessed `2026-12-18`).

| Rule / Parameter | Official Specification (`FACT`) | Strategic & Compliance Implication |
|---|---|---|
| **Organizer / Sponsor** | **Major League Hacking PBC Inc.** (`dev.to`), partnering with **OpenClaw**, **Requesty**, and **NVIDIA** (OpenShell / DGX Spark). | MLH + DEV editorial engineering standards govern review; entries are evaluated through the published DEV post, demo video, and repo/ClawHub skill. |
| **Timeline** | **Start:** `Dec 16, 2026 12:00 PM PST` · **Deadline:** `Dec 23, 2026 11:59 PM PST` · **Winners Announced:** `Jan 7, 2027`. | As of `2026-12-18`, ~5.5 days remain. Concept lock (`>=72h` before submission per loss memory) must happen immediately. |
| **Team & Entry Limit** | `18+`, solo or team up to `4` members (all DEV handles listed in one post). **Max `1` entry per participant** (only first submission counts). Projects built for April 2026 Round 1 are ineligible; development must start during Entry Period (`oc_official_rules.txt` §Entry Requirements a.(iv)). | No multi-shot spamming; all effort must go into one unmistakable, reproducible build started fresh for Round 2. |
| **Language** | Non-English posts qualify only for completion badge, **not** prizes (`oc_r2_challenge.txt` line 190). | Write DEV post, UI labels, and demo captions/narration in crisp, jargon-free English. |
| **Main Tracks (`1` per entry)** | 1. **All I Want for Clawmas** (everyday headache, personal admin, household, shopping, scheduling, travel, holiday stress)<br>2. **Workshop Wonders** (automations, skills, plugins for dev, research, ops, knowledge management, BI, complex workflows)<br>3. **A Clawmas Miracle** (experimental multi-agent systems, unconventional interfaces, simulations, games, creative experiences, ambitious automations) | Pick **one** main track in `## Track`. Holiday theming is **encouraged, not required** (3 of top 6 early Round 2 leaders skip holiday wrapping or use light framing). |
| **Best Overall** | Awarded to `1` of the `3` Main Track winners (`+$2,000` Requesty credits on top of `$1,000` track prize = `$3,000` total). | Winning a track puts you directly in contention for `$3,000` if the story + technical ingenuity scale beyond a narrow niche. |
| **Sponsor Track: North Pole Security Award** | **Best Implementation of NVIDIA OpenShell** (`1× NVIDIA DGX Spark` + `DEV++` + Badge). Stackable on top of a Main Track or Best Overall prize. Requires: (1) explicit opt-in in template, (2) video showing OpenShell completing a real task **while blocking actions outside approved permissions**, (3) submitting the **OpenShell feedback survey** (`dev.to/survey/openshell-feedback-survey-9c7dbf60`), and (4) **strict residency eligibility**. | **CRITICAL ELIGIBILITY GATE (`FACT`, `oc_contest_rules_8592.txt` line 35):** Open **ONLY** to legal residents of 32 named jurisdictions (`AU, AT, BE, CA excl. Quebec, CO, HR, CZ, DK, FI, FR, DE, GR, HK, HU, IE, JP, MX, NZ, NO, PE, PL, RO, SG, KR, ES, SE, CH, TW, NL, TR, UK, US excl. PR/territories`). **India (`IN`) is NOT on the North Pole Security eligibility list**, whereas India *is* eligible for all 3 Main Tracks + Best Overall (`oc_official_rules.txt` line 34). Verify entrant residency before investing build budget in OpenShell for the DGX Spark prize. |
| **Mandatory Disqualification Rule** | *"OpenClaw must perform a meaningful part of the project, such as using tools, managing state or context, coordinating steps, or executing a workflow. A chatbot or wrapper that uses OpenClaw only to write code is not a valid Entry."* | OpenClaw cannot be an afterthought or coding assistant. OpenClaw primitives (`SKILL.md`, `SOUL.md`/`IDENTITY.md`, Gateway agent bindings, `cron`, channel adapters, tool execution, state/memory) must drive the runtime workflow. |
| **Mandatory Artifacts** | DEV post with `#openclawchallenge` + template sections + **short demo video** (running with mock data or in a sandbox, explaining where OpenClaw fits & how to try it) + disclosures (model provider, 3rd-party code, pre-existing work, paid services). Public repo or ClawHub skill is *"strongly encouraged, but not required"*; testing credentials required if login-gated. | Treat public GitHub repo + 1-command local mock/sandbox reproduction + cover image + embedded video + optional public DEV `Agent Session` transcript (`dev.to/agent_sessions/new`) as mandatory in practice. |
| **Official Tie-Breaker** | *"In the event of a tie in scoring between judges, the judges will select the entry that received the highest number of positive reactions on their DEV post to determine the winner."* (`oc_contest_rules_8592.txt` line 83) | DEV community readability (`title`, `cover_image`, first-screen GIF/table, plain-English hook) is an **official tie-break weapon**, not optional polish. |

---

## 2. Judging Panel Profile & Rubric Weight Calibration

### 2.1 Public Panel Identity & Domain Lens
- **Named Judges:** **`[Not publicly indexed]`** (`oc_official_rules.txt` line 58 states entries are judged by *"a panel of judges as selected by Sponsor"* [Major League Hacking PBC Inc.]; no individual judge names, titles, or bios appear in the Round 2 announcement, rules, or FAQ).
- **Inferred Judge Domain Lens (`INFERENCE` from `oc_r2_challenge.txt`, `oc_r1_winners.md`, `oc_survey.txt`):**
  1. **DEV Community / MLH Technical Editors:** Review high volumes of DEV posts and short videos under deadline pressure. They reward concise problem-first storytelling, clean architecture diagrams, honest disclosures, and immediate comprehension within 15–20 seconds.
  2. **OpenClaw Ecosystem Reviewers:** Test whether OpenClaw is genuinely load-bearing (`SKILL.md`, `SOUL.md`, `IDENTITY.md`, multi-agent Gateway routing, `cron`, Discord/Telegram/WhatsApp channels) vs. an LLM wrapper wearing an OpenClaw label.
  3. **Sponsor Lens (Requesty / NVIDIA for OpenShell):** For `North Pole Security`, the survey (`oc_survey.txt`) asks specifically what worked well and where friction occurred in OpenShell—indicating developer-experience and real policy-enforcement scrutiny (not mocked denial logs).

### 2.2 Official Judging Criteria & Track Emphases (`FACT`)
All entries are scored on three universal criteria (`openclaw_r2_body.md` lines 63–68):
1. **Meaningful use of OpenClaw:** Uses tools, manages state or context, coordinates steps, or executes a workflow (non-wrapper).
2. **Practical usefulness:** Solves a real problem for real people.
3. **Clarity of the demo and write-up:** Reader can follow the demo and understand where OpenClaw fits.

Each track layers an explicit judging emphasis (`openclaw_r2_body.md` lines 71–75):
- **All I Want for Clawmas:** Practical usefulness, time saved, ease of adoption.
- **Workshop Wonders:** Complexity of the problem solved, productivity gains, *"how good this makes you look to your boss."*
- **A Clawmas Miracle:** Novelty, technical ingenuity, ambition, and `"wow"` factor.
- **North Pole Security (Sponsor Track):** Meaningful use of OpenShell, creative security implementations, practical usefulness.

### 2.3 Provisional Scoring Weights (`INFERENCE` via `docs/quality-model.md`)
Because DEV/MLH did not publish numeric percentage weights, we apply `docs/quality-model.md` §3 directly calibrated to OpenClaw Round 2 (`INFERENCE`):

| Dimension (`docs/quality-model.md`) | Weight | Mapping to Official Round 2 Criteria | Principal-Bar Proof Required |
|---|---:|---|---|
| **Sponsor Indispensability & Native Depth** | **25** | `Meaningful use of OpenClaw` (+ `OpenShell` if opted in) | Native OpenClaw primitives (`SKILL.md`, `SOUL.md`/`IDENTITY.md`, multi-agent binding, `cron`, messaging channels) perform load-bearing state, isolation, or workflow coordination. |
| **Insight Sharpness & Anti-Cliché Angle** | **20** | Track Fit + `A Clawmas Miracle` / `All I Want` differentiation | Passes 15-second plain-English test; avoids crowded generic DevOps/CVE/watchdog clones; presents a structural twist over prompt-only instructions. |
| **Real Core Execution & Technical Rigor** | **20** | `Meaningful use of OpenClaw` + verifiable mock/sandbox demo | Live workflow execution, deterministic code (not LLM) guarding money/verdicts/permissions, zero hardcoded fake reasoning, real refusal/error recovery tests. |
| **Simplicity, Scope Discipline & Reproducibility** | **15** | `Ease of adoption` + Setup reproducibility | Lean stack ($\le 2$ runtime units), one-command mock/sandbox demo so judges with zero paid keys can verify immediately. |
| **Consequential User Pain & Utility** | **10** | `Practical usefulness` / `Time saved` | Concrete human protagonist with a specific broken workaround (e.g., surprise party leak, prepaid blackouts, mismatched CI commits). |
| **Demo Velocity, Write-Up Clarity & Tie-Break Hook** | **10** | `Clarity of the demo and write-up` + **DEV `positive_reactions_count` tie-break** | Hook + GIF/table/visual cover in first screen; `<= 2:30` crisp video proving before/after transformation and OpenClaw's exact role in first 20s. |
| **Total** | **100** | | *Note: Any Principal Hard Gate (`G1–G7`) or Loss-Memory Gate failure forces automatic `NO-GO` regardless of score.* |

---

## 3. Round 1 (April 2026) Official Winners Deconstruction (`FACT`, `metadata/write-up`)

Source snapshots: `oc_r1_winners.md`, `oc_r1_winners.json` (announced `2026-05-07`, 6 winners at `$200` each), `oc_r1_winning_posts.txt`, and `openclaw_tag_articles.json`. Note: Round 1 split into **OpenClaw in Action** (built workflows — directly relevant to Round 2) and **Wealth of Knowledge** (essays/guides — **not** valid alone in Round 2, which requires a built workflow + demo video).

| Category | Winner (`DEV Handle`) | Reactions / Comments (Observed Snapshot) | Core 1-Sentence Insight (`metadata/write-up`) | OpenClaw Native Primitives & Stack | Why It Beat the Field |
|---|---|---|---|---|---|
| **Action** | **WhiteHat** (`@prema_ananda`) | `♥31` (`oc_r1_winning_posts.txt`) | A single `SOUL.md` operational contract converts a generic LLM into a disciplined Kali pentester executing `THOUGHT -> ACTION -> OBSERVATION`. | `SOUL.md` protocol + Kali Linux native CLI tools (`nmap`, passive recon) | Avoided "chat about CVEs" wrapper; grounded agent identity and loop in a crisp markdown `SOUL.md` artifact shown verbatim in the post. |
| **Action** | **KPLC Sentinel** (`@lewisawe`) | `♥8` (`oc_r1_winning_posts.txt`) | Uses WhatsApp—the channel Kenyans already use—to parse prepaid electricity token SMSs, predict blackouts, and scrape weekly KPLC outage PDFs. | WhatsApp/Telegram channel + `SKILL.md` + `SOUL.md` + `entrypoint.py` (JSON) | Hyper-specific, lived human pain (`$0` SaaS fluff, no web dashboard needed); beat far higher-voted generic essays (`♥45–90`) via undeniable practical utility. |
| **Action** | **Clawmate** (`@jasmin`) | `♥30`, `c:28` (`openclaw_tag_articles.json`) | Two agents representing two humans coordinate across a shared JSON file while obeying strict `IDENTITY.md` markdown privacy contracts. | 2 OpenClaw workspaces (`workspace/`, `workspace/bob/`), 2 Telegram bots (`openclaw agents bind`), shared `backchannel.json`, `IDENTITY.md` | Directly leveraged OpenClaw's multi-workspace binding and persona files to solve a social/privacy tension instead of building a single-bot CRUD script. |
| **Knowledge** | **Burned $5,600 Post-Mortem** (`@dannwaneri`) | `[Not in top-150 tag JSON]` | Honest teardown of how one flawed spec-file assumption burned `$5,600` in API credits in a month, and the spec habit that prevents it. | OpenClaw spec files (`metadata/write-up` via `oc_r1_winners.md`) | Vulnerability + exact dollar loss + actionable engineering lesson beat abstract "prompt best practices" posts. |
| **Knowledge** | **Done Letting Cloud AI Own My Data** (`@nirbhay_gautam_2a9e232b95`) | `[Not in top-150 tag JSON]` | Sharp student perspective on data sovereignty and local OpenClaw tradeoffs vs. cloud AI convenience. | Local OpenClaw runtime (`oc_r1_winners.md`) | Clear voice, relatable human framing, zero hype. |
| **Knowledge** | **Windows Sandbox Guide** (`@gramli`) | `♥34`, `c:11` (`openclaw_tag_articles.json`) | Step-by-step reproducible guide for isolating OpenClaw inside disposable Windows Sandbox on a personal machine. | Windows Sandbox + local OpenClaw (`oc_r1_winners.md`) | Answered an immediate real adoption fear ("how do I run an autonomous agent safely on my daily PC?") before OpenShell existed. |

### Key Strategic Takeaways From Round 1 (`FACT` + `INFERENCE`)
1. **Judges Do Not Simply Award Highest Reaction Counts (`FACT`):** In the Round 1 tag cohort, `@umarpathan` (`♥90`), `@francistrdev` (`♥77`), and `@nickytonline` (`♥45`) had more DEV reactions than `@lewisawe` (`♥8`), yet `@lewisawe` won **OpenClaw in Action** because `KPLC Sentinel` solved a vivid everyday problem inside WhatsApp using native `SKILL.md` + `SOUL.md` primitives. Reactions matter **officially only to break ties** (`oc_contest_rules_8592.txt`) and as a proxy for immediate reader clarity.
2. **File-Level OpenClaw Primitives > Generic API Prompts (`FACT`):** Every single Action winner showcased an inspectable OpenClaw artifact (`SOUL.md`, `SKILL.md`, `IDENTITY.md`, `openclaw agents bind`) right inside the post with a clear architecture diagram.
3. **Specific Human Constraints Win Over Enterprise Abstractions (`INFERENCE`):** Prepaid Kenyan electricity blackouts (`KPLC Sentinel`) and friend-to-friend calendar privacy (`Clawmate`) made the value obvious in 5 seconds without enterprise jargon.

---

## 4. Live Audit of Round 2 Entries (`n = 46`, Dec 16–18, 2026)

Source snapshots: `openclaw_tag_articles.json` (`150` articles total: `1` Round 2 announcement by `@heyitsjem`, `2` Round 1 official posts by `@jess`, `101` Apr/May 2026 posts, and **`46` Round 2 candidate submissions** published `2026-12-16` through `2026-12-18T03:22:17Z`) + `oc_r2_top_entries.txt`.

> **Note on Count Snapshot Timing (`FACT`):** `oc_r2_top_entries.txt` captured slightly earlier HTML counts for two entries (`@xbill` `♥4`, `@ceckert` `♥2`) than `openclaw_tag_articles.json` (`@xbill` `♥8`, `@ceckert` `♥3`). Both snapshots are preserved transparently below.

### 4.1 Top-Traction Entries & Structural Teardown (`FACT`, `metadata/write-up`)

Only **`6 / 46` (`13.0%`)** Round 2 entries have `>= 1` positive reaction so far (`40 / 46` sit at `0` reactions):

| Rank | Author & Entry | Reactions / Comments | OpenShell? | Title / Hook Pattern (`FACT`) | Why It Resonates (`metadata/write-up`) |
|---:|---|---:|---|---|---|
| **1** | **Hush** (`@kakeroth`) | **`♥20`**, `c:1` | No | *"My AI assistant can't spoil the surprise party, because nobody tells it there is one"* | **Clear leader (2.5× #2).** Universal household tension (surprise party planned on shared home assistant); opens with an animated GIF (`opening.gif`) + dinner-clash screenshot (`clash.png`); proves effectiveness with a **200-trial A/B eval table** (`47/200` leaks & `77/90` answered on prompt-only baseline vs **`0/200` leaks & `90/90` answered** on Hush). |
| **2** | **Naughty List** (`@xbill`) | **`♥8`** JSON (`♥4` feed), `c:1` | **Yes** | *"Naughty List: an OpenClaw Agent That Can Only Nuke What You Approve, Enforced by NVIDIA OpenShell"* | Punchy holiday framing for real cloud infra guardrails: agent audits GCP buckets against plain-English `rules.json` (`purpose=surveillance`), while host-side human approval + NVIDIA OpenShell sandbox (not an LLM confirmation prompt) gates deletion; runs Gemma 4 E4B on an 8 GB RTX 3050. |
| **3** | **Can I Ship?** (`@pierrelaurentmedori`) | **`♥5`**, `c:0` | No | *"Can I Ship? Two green builds tested two different commits"* | Crisp 1-sentence engineering bug (iOS green build was an older commit `82bc10`, not `a91c4e`); uses Telegram `/skill can-i-ship`, **deterministic Python commit matching** (LLM only writes the chat message), and **OpenClaw `cron`** to auto-schedule a follow-up check in a separate session when a build is still running. |
| **4** | **Octogee OpenShell Workshop** (`@ceckert`) | **`♥3`** JSON (`♥2` feed), `c:4` | **Yes** | *"Can an AI run the tests without getting the keys? A North Pole story with OpenClaw and NVIDIA OpenShell"* | Narrative framing (North Pole Logistics, 412k address queue, Holly/Pip/Bram/Santa), timestamped `2:42` YouTube table (`0:00–2:32`), race-condition test catch, key isolation, and malicious second-request interception. |
| **5** | **AutoFix Claw** (`@abdulrahman_maslmany`) | **`♥1`**, `c:0` | No | *"AutoFix Claw: Turning Telegram into an Autonomous Automotive Workshop Assistant with OpenClaw"* | Grounded SMB workflow (bilingual English/Arabic mechanic Telegram bot): `SKILL.md` + `autofix.mjs` + Sanity CMS OBD-II/VIN lookup + persistent `pending_approval` state + branded PDF quote only on explicit confirmation. |
| **6** | **Pentest Cage** (`@etzelm`) | **`♥1`**, `c:0` | **Yes** | *"I built an OpenClaw pentest agent with an OpenShell cage it cannot edit"* | Directly iterates on Round 1 winner **`WhiteHat`**: moves `"wait for my GO"` out of prompt text into a hash-approved OpenShell `Policy Prover` policy across 2 OpenClaw Gateway agents; tested with live unmodified `ARTEX` pentest tool whose out-of-scope requests were blocked `2`, `12`, and `4` times. |

### 4.2 Cohort Saturation & Title/UX Patterns Across All 46 Entries (`FACT` + `INFERENCE`)

Auditing all `46` entries in `openclaw_tag_articles.json` reveals sharp crowding and stylistic shifts compared to Round 1:

1. **Severe OpenShell & Security/Guardrail Crowding (`FACT`):**
   - **`11 / 46` (`23.9%`)** explicitly target **NVIDIA OpenShell** in title/description/tags (`xbill`, `ceckert`, `etzelm`, `jason_tan_2026` *Skill Quarantine*, `bikepresentball` *The Foreman*, `conwaymarketing` *Permission Replay*, `alenzacodes` *MIRRORSTOP*, `semjincrom` *Repo Watchman*, `exultia-tech` *ClawGuard*, `charles_obah_ae354b6e95d6` *Second Opinion*, `thewaler` *openclaw-proactivity*).
   - **`23 / 46` (`50.0%`)** fall into security, sandboxing, permission gating, approval locks, or scam/defense themes — including **name collisions** like two `"Naughty List"` posts (`@xbill` and `@jc_marin`), two `"Ledger"` posts (`Ledger Hold`, `Gift Ledger`), and multiple `"Guard"`/`"Shield"`/`"Watchman"`/`"Airlock"` tools.
2. **DevOps / Ops-Triage / Dependency-Check Saturation (`FACT`):**
   - At least `7` entries cluster around incident triage, dependency break detection, or repo monitoring (`AlertClaw`, `Clawmas Ops Triage`, `Upgrade Scout`, `ChangeProof`, `Repo Watchman`, `moruku36` OSS issue triage, `SessFork Triage Desk`).
3. **Strong Emerging Craft Bar (`FACT`):**
   - **`19 / 46` (`41.3%`)** include explicit DEV `cover_image` banners (`5 of 6` entries with reactions have cover images or visual opening GIFs/tables).
   - Several entries already showcase **story-first incident titles** (*"Why a $6 sketchbook beat a $42 telescope..."*, *"The dashboard said 'completed.' OpenClaw found a payout return."*, *"Airlock caught a 56 g filament shortage. Then I took away one permission."*, *"I changed a passenger's name to John Doe. The bug disappeared."*, *"Daily Paper: a family newspaper press for OpenClaw"* with a pre-rendered mock family front page requiring zero model setup).
4. **Where White Space Exists (`INFERENCE`):**
   - *(Caveat: Full DEV post bodies were not fetched for all 46 entries; track counts below are `INFERENCE` from titles/descriptions/tags).*
   - **`Workshop Wonders` + `North Pole Security`** already absorb the heavy majority of DevOps, CVE, CI, and sandbox-policy entries (`~23+` security/guard/ops builds).
   - **`All I Want for Clawmas`** has the #1 viral reaction winner (`Hush` `♥20`) plus strong relatable entries (`Daily Paper`, `Gift Ledger`, `TitipBu`), proving everyday human conflicts with structural isolation/state outperform dry utilities.
   - **`A Clawmas Miracle`** (*"Experimental multi-agent systems, unconventional interfaces, simulations, games, creative experiences, or wildly ambitious automations"*) appears **dramatically under-occupied** in the current cohort—most entries are CLI scripts, Telegram triage skills, or read/write policy cages rather than genuinely interactive multi-actor systems, unconventional interfaces, or real simulations.

---

## 5. Cross-Reference With Loss Memory (`HACKATHON_LOSS_MEMORY.md`)

Every loss in our workspace directly explains why lazy OpenClaw patterns lose—and what Round 2's top entries do differently:

| Past Loss / Benchmark (`HACKATHON_LOSS_MEMORY.md`) | Failure Mode Recorded | Direct Parallel in OpenClaw Round 2 | Mandatory Anti-Loss Correction |
|---|---|---|---|
| **`HyperTPS`** (`Cerebras × Kimi × OpenClaw`, Nov 2026) | Delayed OpenClaw integration until the final morning; submitted a CLI JSON TPS wrapper (`43.2s` TTFT) while visual/playable builds (`Rival Patch`, `Minecraft Harness`) won; mixed `4,031`/`3,080` TPS claims & broken repo link. | Round 2 **explicitly disqualifies** code-writing wrappers (`oc_contest_rules_8592.txt`). Terminal-only JSON dumps lose to visual/narrative flows (`Hush` GIFs, `Daily Paper` front page). | Make OpenClaw primitives (`SKILL.md`, `SOUL.md`, `cron`, Gateway routing, channels) the **day-1 core**, verify every metric against exact logs, and ship visual before/after output. |
| **`GuardrailPilot`** (`Toggle Wars`, `16/20`, Dec 2026) | Synthetic preset lab (`invoice_extraction`); owner had to ask *"what does my own app do?"*; naming/theme overlap with `Flag Guardian`/`FlagGuard`; flawed `Toggle.mp4` (`0/50` empty bars, desync, skipped audit tab); 1-commit dump + blank GitHub metadata; **4 safety holes** (no `/approve` auth, `/reset` bypass, missing TOCTOU revalidation, concurrency race). | Round 2 already has `23` security/approval/sandbox entries and duplicate `"Naughty List"` titles! A synthetic JSON-preset safety lab or unhardened HITL endpoint will blend into the pack *and* fail senior review (cf. `@xbill` & `@etzelm` moving enforcement outside the agent). | Pass the **15-second Owner Plain-English Test** before coding; avoid generic Guard/Watchman clones; **attack our own safety/isolation gates** (auth, no `/reset` bypass, TOCTOU live revalidation, concurrency tests); never ship a flawed video cut. |
| **`Setu`** (`Scaler × Wispr`, Nov–Dec 2026) vs **`Mandi Nyay` (#1 `₹7L`)** | Desktop ERP tabs + industrial jargon (`SS 304 Sch 40 50nb`, `ASTM A312`); keyless red `"Live mic denied"` wall; zero read-back loop; `Setu.mp4` ASR unit mis-parse (`"150 meter"` -> `"150 litre"`). | Same contrast exists between jargon-heavy ops titles (`"Zero-Focus-Theft Authenticated Portal Triage & 2.8 ms Destructive-Click Guard"`) vs `Hush` (`"My AI assistant can't spoil the surprise party..."`) or `KPLC Sentinel`. | Use deterministic code for math/verdicts (`Can I Ship?`, `Mandi Nyay`), human-first plain English, and **zero-key / mock-data reproducibility** (`Daily Paper`, `Haq-Saathi`) so judges can test immediately. |
| **`SentinelOps` & `ShadowTwin`** | Hardcoded mock decision brains (`time.sleep(0.5)`, static SARIF `results: []`, hardcoded Zepto tasks) + crowded SRE ChatOps cliché. | Round 2 already has `AlertClaw`, `Clawmas Ops Triage`, `Repo Watchman`, `ClawGuard`. Single-script mock alerts have zero differentiation. | Zero hardcoded core logic; if using mock data (explicitly allowed by Round 2 rules), run the **real** OpenClaw skill/agent/eval loop against real mock fixtures with honest before/after metrics (like `Hush` `0/200` vs `47/200`). |

---

## 6. Official Rubric-to-Product-Proof & Demo Timing Matrix

### 6.1 Official Criterion -> Concrete Artifact Map (`FACT` + `INFERENCE`)

| Official Requirement / Criterion | Mandatory Proof Artifact in Build & Repo | How It Appears in the DEV Post & Video |
|---|---|---|
| **Meaningful Use of OpenClaw** | Real `SKILL.md` + `SOUL.md` / `IDENTITY.md` + OpenClaw runtime primitives (`openclaw` multi-agent Gateway binding, `cron` scheduler, channel routing, or tool execution) in a public repo / ClawHub skill. | Architecture diagram explicitly showing OpenClaw routing/state/tools + link to exact files + optional curated DEV `Agent Session` embed. |
| **Practical Usefulness + Track Fit** | Solves one unmistakable, recurring pain in 1 plain sentence: **everyday life (`All I Want`)**, **work complexity (`Workshop Wonders`)**, or **unconventional/multi-agent boundary (`A Clawmas Miracle`)**. | Open the DEV post & video with the exact real-world failure mode (e.g., `47/200` leak rate, mismatched commit build, prepaid power cutoff), **not** an abstract capability list. |
| **Clarity of Demo & Write-Up + DEV Tie-Break (`positive_reactions_count`)** | Problem-first title (no buzzwords), custom `cover_image`, opening GIF or before/after screenshot in the top screen, crisp **A/B benchmark table** (`baseline vs ours` across real test cases), and 1-command mock/sandbox reproduction. | Reader grasps the value and sees visual proof in **< 10 seconds** without scrolling past setup instructions. |
| **North Pole Security Award *(if eligible & opted in)*** | Verify entrant residency is in the **32 allowed countries** (`India excluded`); submit mandatory **OpenShell survey**; use real OpenShell YAML policy + `Policy Prover` + provider secret isolation. | Video must visually show **both** (a) OpenShell completing the authorized task cleanly and (b) OpenShell **blocking** an unapproved/out-of-scope action live. |
| **Anti-Loss & Adversarial Safety Hardening (`HACKATHON_LOSS_MEMORY.md` §5)** | Zero stubbed brains; deterministic validation/math outside the LLM; operator auth + no bypass routes (`/reset`) + TOCTOU live revalidation + concurrency/partial-failure tests; atomic git history + GitHub `description`/`homepage` + README hero. | Explicit disclosure section + reproducible test output (`pytest`/eval log) backing every number cited. |

### 6.2 Recommended Demo Video Structure (`<= 2:30`, `INFERENCE` from Top Entries & Loss Memory)
- **`0:00–0:20` (Hook & Baseline Failure):** State the human/developer problem in 1 plain sentence and show the **unassisted failure live** (e.g., naive agent leaks secret / misses bug / ships stale commit). Zero intro slide walls or jargon.
- **`0:20–1:15` (OpenClaw Architecture & Live Workflow):** Show the OpenClaw Gateway / channel / `SKILL.md` / `SOUL.md` / `cron` (or OpenShell policy) handling the real input end-to-end, including a **deliberate blocked action or edge case** (adversarial probe, mid-flight clash, or refusal).
- **`1:15–2:00` (Measurable Proof & Real Artifact):** Show the **concrete external output** (rendered deliverable, audit trail, deterministic verification diff, or before/after eval run—never empty `0/50` bars or unclicked proof tabs).
- **`2:00–2:30` (Where OpenClaw Fits & Try-It-Yourself):** Show the exact 1-command local mock/sandbox run (`README` / `ClawHub`), recap the `before -> after` delta honestly, and enforce the **unforgiving retake gate** on any desync, mis-parse, or overlay glitch.
