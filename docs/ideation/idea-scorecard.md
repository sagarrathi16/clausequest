# Idea Scorecard — OpenClaw Challenge: Round 2 (`Dec 16–23, 2026`, DEV Community)

> **Evaluator:** `idea-scorecard-evaluator` (Independent Pre-Build Calibration — Anthropic Principal Rigor)  
> **Event Window:** `Dec 16, 2026 12:00 PM PST` → `Dec 23, 2026 11:59 PM PST` (`Dec 24, 01:29 PM IST`; `~148h` / ~6 days left as of `2026-12-18`)  
> **Grounded Sources:** [quality-model.md](file:///C:/Users/sagar/Projects/hackathon-agent-orchestrator/docs/quality-model.md) · [HACKATHON_LOSS_MEMORY.md](file:///C:/Users/sagar/Documents/hackathon-agent-orchestrator/HACKATHON_LOSS_MEMORY.md) · [idea-longlist.md](file:///C:/Users/sagar/Documents/hackathon-agent-orchestrator/workspace/hackathons/openclaw-challenge-round-2/ideation/idea-longlist.md) · [judges-winners-and-rubric.md](file:///C:/Users/sagar/Projects/hackathon-agent-orchestrator/workspace/hackathons/openclaw-challenge-round-2/research/judges-winners-and-rubric.md) · [problem-and-competitors.md](file:///C:/Users/sagar/Documents/hackathon-agent-orchestrator/workspace/hackathons/openclaw-challenge-round-2/research/problem-and-competitors.md) · [sponsor-technology.md](file:///C:/Users/sagar/Projects/hackathon-agent-orchestrator/workspace/hackathons/openclaw-challenge-round-2/research/sponsor-technology.md)  
> **Placement Restraint (`HACKATHON_LOSS_MEMORY.md` §5 Gate 1):** Zero optimistic placement claims (`"Top 15"`, `"#1"`, `"Guaranteed Winner"`). All scores are pre-build calibrations enforcing **zero unverified `5/5` scores** (`max = 4` prior to live execution and video proof).

---

## 1. Rubric Source, Weighting, Dual-Mode OpenShell & Calibration Rules

### 1.1 Official Round 2 Judging Rubric & Tie-Breaker (`FACT` — `judges-winners-and-rubric.md` §2.2)

DEV Community / MLH did **not** publish numeric percentage weights (`INFERENCE` weights assigned below via `docs/quality-model.md` §3). Every valid entry is judged on **three universal criteria**, **track-specific emphasis**, and one **official tie-breaker**:

| Official Criterion / Layer | Published Emphasis (`FACT`) | Principal Provisional Mapping (`INFERENCE`, `100` pts) | Observable Product & Demo Proof Required |
|---|---|---:|---|
| **1. Meaningful use of OpenClaw** | Uses tools, manages state/context, coordinates steps, or executes a workflow (*code-writing wrapper = invalid*) | **SN — Sponsor Indispensability & Native Depth (`25`)**<br>+ **EX — Real Core Execution & Technical Rigor (`20`)** | Real `SKILL.md`, `SOUL.md`/`IDENTITY.md`, isolated `openclaw agents bind` workspaces, `cron`, `openclaw approvals`, or TypeScript `@openclaw/plugin-sdk` tools running live inside Gateway (`ws://127.0.0.1:18789`), plus deterministic code owning math/verdicts and adversarial safety gates. |
| **2. Practical usefulness** | Solves a real problem for real people | **IS — Insight Sharpness & Anti-Cliché Angle (`20`)**<br>+ **PU — Consequential User Pain & Utility (`10`)** | Narrow human protagonist, broken real-world workaround, plain-English 1-sentence clarity in 15s, and structural separation from the `46` live Round 2 entries and Night Shift (`Break It`). |
| **3. Clarity of demo & write-up** | Reader can follow the demo and understand where OpenClaw fits | **SS — Simplicity, Scope & Reproducibility (`15`)**<br>+ **DV — Demo Velocity & DEV Tie-Break Hook (`10`)** | `<= 2` runtime units, 1-command keyless/mock judge reproduction (`--offline-fallback` driving real Gateway/tools), first-20s visual before/after hook, top-of-README hero/GIF/table, `<= 2:30` video, optional DEV `Agent Session`. |
| **Track Emphasis Overlay** *(not added to `/100`)* | **All I Want:** usefulness, time saved, ease of adoption<br>**Workshop Wonders:** complexity, productivity, *"look good to your boss"*<br>**A Clawmas Miracle:** novelty, technical ingenuity, ambition, `"wow"` | Assessed separately (`1–5` overlay) | Must win inside its chosen Main Track's specific bias rather than fighting mismatched track physics. |
| **Official DEV Tie-Breaker** *(not added to `/100`)* | Highest **`positive_reactions_count`** on DEV post (`oc_contest_rules_8592.txt:83`) | Assessed separately (`1–5` overlay) | First-10s hook (`opening.gif`, before/after screenshot, `0/N` vs `K/N` ablation table) built for DEV reader resonance (`Hush` `♥20` holds `52.6%` of all `46`-entry reactions). |

### 1.2 Conditional Dual-Mode NVIDIA OpenShell Score & Legal Blocker (`FACT`)

- **Default Condition (`India Excluded`, `ASSUMPTION` pending Gate E confirmation):** Under `oc_contest_rules_8592.txt` lines 34–35 and MLH General Official Rules line 32, **`North Pole Security Award` (`NVIDIA DGX Spark`) is open ONLY to legal residents of 32 listed countries — India is excluded**, and even one ineligible teammate disqualifies the whole team. Therefore, for an India-resident solo build, **OpenShell Prize Value = `0` (`DO NOT OPT IN` — strip the OpenShell section from the DEV template)**. On this host (`OpenClaw 2026.11.7` on Windows Node `v26.13.1`, Docker `29.9.3` stopped, WSL2 `Ubuntu-24.04` stopped with incompatible `Node v22.18.0`, `15.7 GB` RAM, no `openshell` binary), coupling OpenShell adds negative buildability (`SS` drag) for zero sponsor prize eligibility.
- **Conditional Eligible Condition (`IF Resident in 32-Country List`):** Rated separately (`1–5`) on how load-bearing NVIDIA OpenShell (`Landlock` FS isolation, default-deny L4/L7 `network_policies`, `providers` key isolation, `openshell-prover`) would be *if* enabled via a clean dual-mode `@openclaw/plugin-sdk` boundary — remembering that `11/46` (`23.9%`) explicit OpenShell entries already crowd that sponsor track.

### 1.3 Dual-Hackathon Realistic Buildability Overlay (`Dec 18–24` IST)

| Build Mode | Realistic Remaining OpenClaw Bandwidth | Impact on Candidate Selection (`INFERENCE`) |
|---|---|---|
| **Mode A — Concurrent With Locked `Break It` (`WeMakeDevs Night Shift`)** | **`~12–16h` total** (`Break It` consumes `32–36h` + `8h 30m` Run A by `Dec 21 22:00 IST` + WSL2 check `Dec 22` + video/posts `Dec 23 23:59 IST`, leaving pockets + the `13h 30m` buffer `Dec 24 00:00 → 13:29 IST`) | Strictly favors **`<= 16h` zero-UI-bloat native workflows (`ReturnClock`)**. Any `16–22h` multi-agent/PDF/graph build (`ClauseQuest`, `BlindTable`, `CycleSwap`) risks repeating `Setu` / `GuardrailPilot` rushed-video failures unless tightly stripped to Control UI/CLI. |
| **Mode B — Full Solo Focus (`Dropping Break It`)** | **`~35–45h` clean build + eval + retake window** (`Dec 18 → Dec 24 13:29 IST`) | Unlocks **`16–20h` high-craft `A Clawmas Miracle` interactive systems (`ClauseQuest`, `DealSpar`)** with full `30–100`-case ablation benchmarks and unforgiving video retakes. |

### 1.4 Strict Anti-Inflation & Penalty Rules (`docs/quality-model.md` §4)
- **Integer Scale (`1–5`):** `1` Deficient · `2` Below Bar · `3` Competent · `4` Strong · `5` Principal/Benchmark (**0 unverified `5`s allowed pre-build**; `idea-longlist.md`'s `4.5` half-steps are eliminated).
- **Mandatory Penalties:**
  - **Buzzword Penalty (`-1` clarity/insight):** None triggered (all 10 one-liners use plain English).
  - **Simulated-Core Cap (`Max 2` on `EX`):** Enforced on **`WattWatch`** (emulates physical smart-plug switches and blackout appliances while reading only dev-laptop AC status).
  - **Infra-Bloat Penalty (`-1` on `SS` = `-3.0` pts):** Zero 3-container Docker/Postgres architectures proposed; multi-agent orchestration complexity is reflected directly in `SS` (`2` for `CycleSwap`, `3` for `BlindTable`/`ClauseQuest`/`TruceLine`).

---

## 2. Top-4 Banned Event Clichés (`G3`) + Night Shift Collision Filter

Audited from `n = 46` live Dec 16–18 Round 2 DEV entries (`problem-and-competitors.md` §1–2) and `wemakedevs-nightshift/00-executive-decision.md`:
1. **OpenShell Policy Cages, Bash/Click Blockers, Skill Quarantine & CVE/Pentest Guards (`16/46` primary; `22/46` broad; `11/46` explicit OpenShell)** — extreme judge fatigue + India excluded from DGX Spark + `GuardrailPilot` (`16/20`) scar.
2. **Overnight DevOps / Alertmanager / Log / OSS-Issue Triage Briefs (`8/46` primary; `14/46` broad)** — saturated SRE ChatOps cliché (`SentinelOps` loss) + direct Night Shift overlap.
3. **Dependency Upgrade / Breaking-Release / CI Commit Checkers (`5/46` primary)** — twin collisions already live (`Upgrade Scout`, `ChangeProof`, `Can I Ship?` `♥5`) + Night Shift overlap.
4. **Holiday Gift / Toy-Drive / "Naughty List" Wrappers & Passive Cron Radars (`13/46` primary, `12/13` at `♥0`)** — zero reader traction unless anchored in structural context isolation (`Hush` `♥20`) or hard proof locks.

---

## 3. Gate Audits — All 10 Candidates

### 3.1 The 7 Principal Hard Gates (`docs/quality-model.md` §2)

Legend: `PASS` = clean fit · `COND` = passes *only* if named condition holds in Day-1 4h spike · `FAIL` = **automatic `DISQUALIFIED`** regardless of weighted score.

| # | Candidate | G1 Rules & Non-Recycle | G2 Sponsor Load-Bearing | G3 Anti-Cliché & Plain-English | G4 Real-Brain (No Stubs) | G5 Stack `<=2` Units & Boot | G6 Multi-Actor / HITL | G7 20s Hook & Safety | Hard Gate Verdict |
|---:|---|---|---|---|---|---|---|---|---|
| 1 | **`ClauseQuest`** | `PASS` *(Main Track; no OpenShell opt-in)* | `PASS` *(3 agent roles + `ClauseReferee` plugin + `SKILL.md`)* | `PASS` *(0/46 overlap; 3s lease game)* | `PASS` *(exact PDF span match + live Requesty)* | `PASS` *(Gateway + local PDF/JSON)* | `PASS` *(`Adversary` vs `Advocate` + user/addendum sign-off)* | `PASS` *(disclaimer + untrusted-PDF injection boundary)* | **`PASS`** |
| 2 | **`DealSpar`** | `PASS` | `PASS` *(`Counterpart` isolation + `Referee` vault tool)* | `PASS` *(0/46 overlap; `Rival Patch` + reveal)* | `PASS` *(live bargaining + `Decimal` scorer)* | `PASS` *(single-player Control UI/CLI, `<=2` units)* | `PASS` *(human vs isolated `Counterpart` + post-game reveal lock)* | `PASS` *(`/reveal` locked until terminal state)* | **`PASS`** |
| 3 | **`ReturnClock`** | `PASS` | `PASS` *(`SKILL.md` + `SOUL.md` + `openclaw cron` + `approvals`)* | `COND` *(must clearly separate title/UX from `@khizzcr7` `Deadline Guard`)* | `PASS` *(text-first on `requesty-free`; deterministic date/RMA gate)* | `PASS` *(leanest: Gateway + SQLite; `14–16h`)* | `PASS` *(user + isolated `cron` wakeups + Gateway send approval)* | `PASS` *(no auto-email without approval; idempotent cron)* | **`CONDITIONAL PASS`** |
| 4 | **`BlindTable`** | `PASS` | `PASS` *(`openclaw agents bind` + `IDENTITY.md` + broker plugin)* | `COND` *(heavy `Clawmate` + `Hush` shadow; must lead on economic settlement)* | `PASS` *(live multi-agent + `Decimal` Pareto math)* | `COND` *(4 agents / 3 DM rooms hard for solo judge without unified harness)* | `PASS` *(3 parties + broker + HMAC per-party `[Accept]`)* | `PASS` *(auth + TOCTOU revalidation + `BEGIN IMMEDIATE`)* | **`CONDITIONAL PASS`** |
| 5 | **`ProofCourt`** | `PASS` | `PASS` *(2 blinded `agentDir`s + TS verifier + Agent Session)* | `COND` *(distinct from `Second Opinion`, but enters crowded `Workshop Wonders`)* | `PASS` *(deterministic digits/negation/span checker)* | `PASS` *(Gateway + SQLite claim log)* | `PASS` *(`Advocate` vs blinded `Skeptic` + red-strike lock)* | `PASS` *(deterministic rule engine owns `PASS/REDSTRIKE`)* | **`PASS`** |
| 6 | **`CycleSwap`** | `PASS` | `COND` *(TS cycle graph + 2PC lock carry core magic; agents mostly wrap profiles)* | `PASS` *(0/46 overlap)* | `PASS` *(deterministic graph solver + rollback)* | `COND` *(4 agents + TTL 2PC + SVG + item normalization `18–22h` strain)* | `PASS` *(4 owners + N/N TTL atomic lock)* | `PASS` *(PII hidden until 4/4 commit)* | **`CONDITIONAL PASS`** |
| 7 | **`TruceLine`** | `PASS` | `PASS` *(3 bound rooms + `IDENTITY.md` + sanitizer plugin)* | `COND` *(architecturally close to `Clawmate` + `Hush`)* | `COND` *(deterministic filters risk dropping valid schedule facts)* | `COND` *(3-room UX split awkward for solo-judge local test)* | `PASS` *(Party A + Party B + dual consent)* | `COND` *(3-pane 20s legibility + sensitive custody nuance)* | **`CONDITIONAL PASS`** |
| 8 | **`TeachClaw`** | `PASS` | `COND` *(thin if `Novice` reduced to DSL translator)* | `PASS` *(0/46 overlap; Feynman twist)* | `COND` *(high LLM pretraining-leakage risk unless strict DSL holds)* | `PASS` *(Gateway + puzzle JSON)* | `PASS` *(human teacher + `Novice` + `PuzzleReferee`)* | `PASS` *(`3/5 -> 5/5` green flip)* | **`CONDITIONAL PASS`** |
| 9 | **`ScopeCheck`** | `PASS` | `PASS` *(Discord/Telegram listener + private DM + `approvals`)* | `COND` *(crowded `Workshop Wonders` + close to `@jesserweigel` `QuoteLatch`)* | `COND` *(fragmented client chat bursts + fuzzy scope boundary)* | `PASS` *(Gateway + SOW JSON/SQLite)* | `PASS` *(client thread + freelancer private DM approval)* | `COND` *(accidental public leak hazard if DM split misfires)* | **`CONDITIONAL PASS`** |
| 10 | **`WattWatch`** | `PASS` | **`FAIL`** *(`cron --command` runs `$0`-LLM Node/PS loop; OpenClaw is mostly a Telegram relay)* | `PASS` *(`KPLC Sentinel` homage)* | **`FAIL`** *(emulates physical smart plugs & appliance blackouts in primary path)* | `PASS` *(Gateway + SQLite outbox)* | `COND` *(single cron ticker + static allowlist)* | `COND` *(unplugging laptop as fridge proxy feels synthetic)* | **`DISQUALIFIED (`G2` + `G4`)`** |

### 3.2 The 7 Anti-Loss Gates (`HACKATHON_LOSS_MEMORY.md` §5)

> **`AL1` (No Optimistic Placement Claims)**, **`AL6` (Top-of-README hero/GIF + atomic commits + GH `description`/`homepage` + unforgiving `<=2:30` video retake gate)**, and **`AL7` (`>=72h` concept lock by `Dec 21 13:29 IST` + OpenClaw community check + post-Jan-7 memory update)** apply across all builds (`COND (process)` where pending build/recording, noting idea-specific hazards). **`AL3`** enforces `Toggle Wars` safety hardening: host-side operator auth (`403` on mismatched signer), zero `/reset` bypasses, **TOCTOU** live revalidation before irreversible state commits, concurrency locks, and partial-failure tests.

| # | Candidate | AL1 No Hype | AL2 15s Owner & Screener Test | AL3 Real Loops, Zero Stubs & Safety Hardening | AL4 Audience & Judge Physics | AL5 Bidirectional / Lifecycle Loop & Keyless Boot | AL6 Packaging & Video Retake Risk | AL7 Lock / Community | Anti-Loss Verdict |
|---:|---|---|---|---|---|---|---|---|---|
| 1 | **`ClauseQuest`** | `PASS` | **`PASS`** *(3s clarity: landlord bot attacks deposit before signing)* | `PASS` *(exact substring citation lock + untrusted-PDF injection sandbox + TOCTOU addendum check)* | **`PASS`** *(empty `A Clawmas Miracle` + high DEV reaction hook)* | `PASS` *(4-turn play + redline export; bundled lease PDFs + `--offline-fallback`)* | `COND` *(highlight exact `§` span visually in video)* | `COND` | **`PASS`** |
| 2 | **`DealSpar`** | `PASS` | **`PASS`** *(bargain against hidden budget, then flip cards)* | `PASS` *(vault isolated in TS plugin; `/reveal` locked until `SETTLED/WALKED_AWAY`; concurrency lock)* | **`PASS`** *(empty `A Clawmas Miracle` + `Rival Patch` reveal hook)* | `PASS` *(5-round sparring + Turn replay; 1-cmd keyless Control UI)* | `COND` *(verify natural opponent pacing before recording)* | `COND` | **`PASS`** |
| 3 | **`ReturnClock`** | `PASS` | **`PASS`** *(won't shut up until refund/cancel ID lands)* | `PASS` *(no email auto-send; RMA schema gate; cron idempotency; text-first so `requesty-free` never crashes)* | `COND` *(`All I Want` shares lane with `Hush ♥20` & `Deadline Guard`)* | `PASS` *(forward -> escalate -> RMA unlock; bundled receipts)* | `COND` *(sim clock must clearly show real `cron` wakeup)* | `COND` | **`CONDITIONAL PASS`** |
| 4 | **`BlindTable`** | `PASS` | `COND` *(plain-English villa split ok, but avoid "Pareto" jargon)* | `PASS` *(per-party HMAC `/accept` `403`, no `/reset`, TOCTOU recheck, `BEGIN IMMEDIATE`)* | **`COND`** *(high risk DEV judges view as `Clawmate` + `Hush` sequel)* | `COND` *(solo judge struggles with 3 Discord DMs unless single-screen simulator exists)* | `COND` *(multi-pane video clutter risk)* | `COND` | **`CONDITIONAL PASS`** |
| 5 | **`ProofCourt`** | `PASS` | `PASS` *(second blinded bot red-strikes fake numbers/negations)* | `PASS` *(deterministic verifier owns `REDSTRIKE`; zero shared `agentDir`)* | `COND` *(crowded `Workshop Wonders` `52–61%`; drier than `ClauseQuest`)* | `PASS` *(Advocate -> Skeptic -> Fix; bundled PDFs)* | `COND` *(DEV Agent Session embed helps)* | `COND` | **`CONDITIONAL PASS`** |
| 6 | **`CycleSwap`** | `PASS` | `COND` *(4-way cycle + atomic rollback needs crisp visual)* | `PASS` *(double-claim SQLite lock + explicit rollback on #3 flake)* | `PASS` *(empty `A Clawmas Miracle`)* | `COND` *(4-actor matching brittle if categories aren't canonical)* | `COND` *(heavy `18–22h` polish risk)* | `COND` | **`CONDITIONAL PASS`** |
| 7 | **`TruceLine`** | `PASS` | `PASS` *(strips insults/excuses before `#bridge`)* | `COND` *(regex/filter gaps on nuanced constraints; `403` auth + TOCTOU re-sign)* | `COND` *(`Clawmate` + `Hush` overlap in `All I Want`)* | `COND` *(3-room solo test friction)* | `COND` *(sensitive custody framing)* | `COND` | **`CONDITIONAL PASS`** |
| 8 | **`TeachClaw`** | `PASS` | `PASS` *(clueless student bot fails where you skipped edge case)* | `COND` *(LLM pretraining leaks answers unless strict DSL used)* | `PASS` *(empty `A Clawmas Miracle`)* | `PASS` *(teach -> fail -> patch -> 5/5 green)* | `COND` *(must prove zero LLM hint cheat)* | `COND` | **`CONDITIONAL PASS`** |
| 9 | **`ScopeCheck`** | `PASS` | `PASS` *(catches client "quick tweak" vs signed SOW)* | `COND` *(private-DM-only lock + TOCTOU SOW hash; noisy multi-line chat)* | **`COND`** *(saturated `Workshop Wonders` + `QuoteLatch` neighbor)* | `PASS` *(watch -> silent DM -> `[Approve]`)* | `COND` *(split public/private screen readability)* | `COND` | **`CONDITIONAL PASS`** |
| 10 | **`WattWatch`** | `PASS` | `PASS` *(keeps protecting battery if Wi-Fi drops)* | **`FAIL`** *(emulated smart plugs/appliances = `ShadowTwin`/`GuardrailPilot` synthetic lab trap)* | `PASS` *(`KPLC Sentinel` lineage)* | `COND` *(outage + reconnect replay works locally, hardware mocked)* | `COND` *(laptop unplug looks contrived)* | `COND` | **`FAIL (`AL3` + `G2/G4`)`** |

---

## 4. Calibrated Weighted Scoring — All 10 Candidates (`Zero Unverified 5s`)

*(Weighted formula: $\sum (\frac{\text{score}}{5} \times \text{weight}) + \text{Penalties}$ across `SN 25`, `IS 20`, `EX 20`, `SS 15`, `PU 10`, `DV 10`. Overlays `Track Fit`, `DEV Tie-Break`, `OpenShell Dual-Mode`, and `Buildability` are tracked strictly outside the `/100` sum.)*

| Rank | Candidate | Track | SN (`25`) | IS (`20`) | EX (`20`) | SS (`15`) | PU (`10`) | DV (`10`) | Pen. | **Total (`/100`)** | Hard / AL Verdict | Track Fit (`1–5`) | DEV Tie-Break (`1–5`) | OpenShell Dual-Mode *(India vs 32-Country)* | Mode A (`w/ Break It`) / Mode B (`Solo`) | Confidence |
|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|---:|---|---|---|
| **1** | **`ClauseQuest`** | `A Clawmas Miracle` | 4 (`20`) | 4 (`16`) | 4 (`16`) | 3 (`9`) | 4 (`8`) | 4 (`8`) | `0` | **`77.0`** | **`PASS / PASS`** | `4.5` *(rare game + utility)* | **`4`** *(deposit bar + redline)* | `India: 0 (Skip)` · `32-Ctry: 3` *(untrusted PDF `deny` egress)* | `Mode A: Med` (`16–20h` tight) / **`Mode B: High`** | **High** |
| **2** | **`DealSpar`** | `A Clawmas Miracle` | 4 (`20`) | 4 (`16`) | 3 (`12`) | 4 (`12`) | 3 (`6`) | 4 (`8`) | `0` | **`74.0`** | **`PASS / PASS`** | `4` *(playable sparring)* | **`4`** *(`$14k` reveal card)* | `India: 0 (Skip)` · `32-Ctry: 3` *(Landlock hide vault)* | `Mode A: Med-High` (`15–19h`) / **`Mode B: High`** | **High** |
| **2 (tie)** | **`ReturnClock`** | `All I Want` | 4 (`20`) | 3 (`12`) | 4 (`16`) | 4 (`12`) | 4 (`8`) | 3 (`6`) | `0` | **`74.0`** | **`COND / COND`** | `4` *(pure time/money saved)* | `3` *(crisp block, drier)* | `India: 0 (Skip)` · `32-Ctry: 2` *(weak HTML-parse fit)* | **`Mode A: High (`14–16h`)`** / **`Mode B: Very High`** | **High** |
| **4 (tie)** | **`BlindTable`** | `A Clawmas Miracle` | 4 (`20`) | 3 (`12`) | 4 (`16`) | 3 (`9`) | 3 (`6`) | 3 (`6`) | `0` | **`69.0`** | **`COND / COND`** | `3.5` *(echoes `Hush`/`Clawmate`)* | `3` *(`Hush` used same hook)* | `India: 0 (Skip)` · `32-Ctry: 4` *(Landlock + zero egress broker)* | `Mode A: Low-Med` / `Mode B: Med-High` | **Medium** |
| **4 (tie)** | **`ProofCourt`** | `Workshop Wonders` | 4 (`20`) | 3 (`12`) | 3 (`12`) | 3 (`9`) | 4 (`8`) | 4 (`8`) | `0` | **`69.0`** | **`PASS / COND`** | `3.5` *(crowded track)* | `4` *(red-strike clash)* | `India: 0 (Skip)` · `32-Ctry: 3` *(read-only PDF `Skeptic`)* | `Mode A: Med` / `Mode B: High` | **Medium** |
| **6 (tie)** | **`CycleSwap`** | `A Clawmas Miracle` | 3 (`15`) | 4 (`16`) | 4 (`16`) | 2 (`6`) | 2 (`4`) | 4 (`8`) | `0` | **`65.0`** | **`COND / COND`** | `4` *(visual 4-node graph)* | `4` *(live #3 unwind)* | `India: 0 (Skip)` · `32-Ctry: 3` *(hashed swap only)* | `Mode A: Low` (`18–22h` risk) / `Mode B: Med` | **Medium** |
| **6 (tie)** | **`TruceLine`** | `All I Want` | 4 (`20`) | 3 (`12`) | 3 (`12`) | 3 (`9`) | 3 (`6`) | 3 (`6`) | `0` | **`65.0`** | **`COND / COND`** | `3` *(`Clawmate` cousin)* | `3` *(2-pane vent diff)* | `India: 0 (Skip)` · `32-Ctry: 4` *(FS isolate raw vent logs)* | `Mode A: Low-Med` / `Mode B: Med` | **Med-Low** |
| **8** | **`TeachClaw`** | `A Clawmas Miracle` | 3 (`15`) | 4 (`16`) | 2 (`8`) | 3 (`9`) | 2 (`4`) | 4 (`8`) | `0` | **`60.0`** | **`COND / COND`** | `3.5` *(novel, fragile EX)* | `4` *(`3/5 -> 5/5` flip)* | `India: 0 (Skip)` · `32-Ctry: 2` *(minor script cage)* | `Mode A: Low-Med` / `Mode B: Med` | **Low-Med** |
| **9** | **`ScopeCheck`** | `Workshop Wonders` | 3 (`15`) | 2 (`8`) | 3 (`12`) | 3 (`9`) | 4 (`8`) | 3 (`6`) | `0` | **`58.0`** | **`COND / COND`** | `3` *(near `QuoteLatch`)* | `3` *(private DM card)* | `India: 0 (Skip)` · `32-Ctry: 2` *(read-only SOW dir)* | `Mode A: Med` / `Mode B: Med-High` | **Medium** |
| **DQ** | **`WattWatch`** | `All I Want` | 2 (`10`) | 3 (`12`) | 2 (`8`)\* | 3 (`9`) | 3 (`6`) | 3 (`6`) | `0` | **`51.0`** | **`FAIL (`G2/G4`)`** | `2.5` *(emulated plugs)* | `3` *(laptop unplug weak)* | `India: 0 (Skip)` · `32-Ctry: 2` *(LAN IP allowlist)* | `Mode A: Med` / `Mode B: Med` | **High (on DQ)** |

*\*`WattWatch` `EX` capped at `2` per `docs/quality-model.md` §4 Simulated-Core Cap. Every weighted sum checked programmatically (`0.0` rounding drift).*

### 4.1 Why Calibrated Scores Diverge Sharply From `idea-longlist.md`'s Preliminary Self-Scores

1. **`BlindTable` dropped `#1 (85.5)` → `#4 (69.0)` (`-16.5` pts):** `idea-longlist.md` awarded unverified `4.5`s across `SN`, `IS`, and `DV` without deducting for **Round 1 winner `Clawmate` + Round 2 leader `Hush` (`♥20`) architectural & hook overlap**, `4`-agent/`3`-DM solo-judge reproduction friction (`SS 4.5→3`), or holiday-friend budget-bluffing artificiality (`PU 4→3`).
2. **`ClauseQuest` held `#1 (77.0)` over `DealSpar` (`74.0`) and `ReturnClock` (`74.0`):** Removing `.5` inflation drops `ClauseQuest` `83.0 → 77.0`, `ReturnClock` `82.5 → 74.0`, and `DealSpar` `82.0 → 74.0`, exposing how **`ClauseQuest` uniquely combines an empty track (`A Clawmas Miracle`), zero Round 2 overlap, real user documents, and high DEV tie-break visuals**.
3. **`WattWatch` moved from `74.5` (`PASS`) → `51.0` (`DISQUALIFIED: G2 + G4`):** Enforcing `quality-model.md` §2 strictly rejects primary demos driven by simulated smart-plug toggles and `$0`-LLM cron shell ticks.

---

## 5. Critical Overlap Audit (`Anti-Cheerleading Deep Dive`)

### 5.1 `BlindTable` vs. `Clawmate` (`@jasmin`, R1 Winner `♥30`) & `Hush` (`@kakeroth`, R2 Leader `♥20`)

| Dimension | `Clawmate` (`R1 Winner`, `♥30`) | `Hush` (`R2 #1`, `♥20`) | `BlindTable` (Candidate 1) | Brutal Judge Perception Verdict |
|---|---|---|---|---|
| **OpenClaw Architecture** | 2 isolated workspaces + `openclaw agents bind` + `IDENTITY.md` privacy contracts + shared `backchannel.json` | Architectural context isolation per household member + clash detection without leaking secret | `openclaw agents bind` across `party_a/b/c` + `IDENTITY.md` contracts + TS `broker` solver | **High structural overlap with `Clawmate`!** Literally reuses the exact R1 multi-workspace binding + `IDENTITY.md` contract skeleton. |
| **Core Problem Solved** | Binary scheduling availability (`free/busy`) without exposing private calendar details | Asymmetric secret keeping (hide surprise party from 1 household user) | Quantitative multi-party sealed-ceiling negotiation + deterministic `Decimal` Pareto split + `N/N` authenticated lock | **Genuine functional extension:** quantitative interval intersection + `NO-DEAL` honesty beats binary calendar checks. |
| **First-20s DEV Hook & Proof** | Annotated multi-bot screenshot & rule contract | `opening.gif` + `clash.png` + **`0 of 200` vs `47 of 200` prompt-leak table** | Naive bot leaks `$420` -> `BlindTable` blocks probe + **`0 of 100` vs `X of 100` leak table** | **Severe timing hazard!** `Hush` was published in Round 2 *already* owning `♥20` (`52.6%` of reactions) on that exact `"shared bot leaks secret -> isolated boundary blocks -> 0/N ablation"` beat. |
| **Judge Testability & UX** | 2 Telegram bots | Single household chat | **3 separate user DM threads + 1 shared room** | A solo judge running `npm run demo` locally cannot effortlessly play 3 Discord identities at once unless a synthetic multi-pane harness is built (risking `GuardrailPilot` lab vibes). |

**Verdict on `BlindTable`:** Legitimately stronger math than `Clawmate` and `Hush`, **but NOT our #1 pick** because (1) a judge skimming `46+` posts right after `Hush` (`♥20`) can easily tag it *"another workspace-isolation secret-keeper with a `0/N` table,"* and (2) `4` bound workspaces + `3` DMs bloat solo build and judge testing compared to `ClauseQuest` (`1` user vs adversarial PDF bot) or `DealSpar` (`1` user vs hidden-budget recruiter).

### 5.2 Top-3 Differentiation Audit (`ClauseQuest` vs. `ReturnClock` vs. `DealSpar` vs. Remaining 6)

- **Why `ClauseQuest` (`77.0`) beats `ProofCourt` (`69.0`), `DealSpar` (`74.0`), and `ReturnClock` (`74.0`):**
  - `ClauseQuest` vs. `ProofCourt`: Both verify exact spans and numbers in real PDFs. **`ProofCourt`** stays a dry B2B/research red-strike audit inside saturated `Workshop Wonders` (`~52–61%`), whereas **`ClauseQuest`** turns the *exact same deterministic span-verification engine* into a **playable 4-turn financial disaster game** in near-empty **`A Clawmas Miracle` (`~0–2/46`)** — pairing **`Rival Patch`**'s playable viral hook with **`Mandi Nyay`**'s instant consumer financial stakes!
  - `ClauseQuest` vs. `DealSpar`: Both offer playable games in `A Clawmas Miracle`, *but* `DealSpar` negotiates against synthetic scenario budgets (`$14k` seeded recruiter cap) and faces the `Counterpart` blind-bargaining pacing risk, whereas `ClauseQuest` stress-tests **your own real uploaded lease/policy PDF** with deterministic dollar-exposure math before you sign!
  - `ClauseQuest` vs. `ReturnClock`: `ReturnClock` is the **undisputed leanest concurrent survivor (`14–16h`, zero UI, pure `SKILL.md` + `openclaw cron`)** if `Break It` stays primary (`Mode A`), *but* competes inside `All I Want for Clawmas` alongside `Hush` (`♥20`) and near-neighbors (`Claw Deadline Guard`, `Gift Ledger`), giving `ClauseQuest` a higher ceiling if solo OpenClaw focus (`Mode B`) or strict Control-UI scoping holds.

---

## 6. Candidate-by-Candidate Rationale (Concise & Falsifiable)

1. **`ClauseQuest` (`77.0` — `PASS`):** Best track white space (`A Clawmas Miracle`), zero Round 2 overlap, instant 3s human hook (`$2,000` deposit eaten by `§14.2` -> pre-sign redline replay -> `$0`), and deterministic span/citation lock preventing hallucinated legal quotes. *Main flaws:* real-world PDF layout messiness and strict need to stay Gateway/multi-workspace native (`Adversary` + `Advocate` + `ClauseReferee` plugin) rather than looking like a React PDF wrapper.
2. **`DealSpar` (`74.0` — `PASS`):** Cleanest 1-player interactive game (`Counterpart` workspace isolated from TS `Referee` vault) with dramatic post-match `$` headroom reveal (`Rival Patch` + `Hush` DNA). *Main flaws:* seeded scenario budgets feel slightly more synthetic than auditing your own real file (`PU 3`), and `Counterpart` bargaining from qualitative `"far"/"near_cap"` signals risks repetitive turns (`EX 3`).
3. **`ReturnClock` (`74.0` — `COND. PASS`):** Leanest `14–16h` architecture, zero frontend bloat, textbook `openclaw cron` + `SKILL.md` + `openclaw approvals` showcase, and immediate holiday money utility (`PU 4`). *Main flaws:* crowded `All I Want` track beside `Hush` (`♥20`) and `Claw Deadline Guard` (`IS 3`), and must strictly enforce text/PDF receipt intake (`requesty-free` is text-only!).
4. **`BlindTable` (`69.0` — `COND. PASS`):** Smart deterministic `Decimal` Pareto settlement and `CareCircle`-grade HMAC/`BEGIN IMMEDIATE`/TOCTOU controls, *but* penalized heavily for overlapping `Clawmate` + `Hush` (`IS 3`, `DV 3`) and `3`-DM solo-judge friction (`SS 3`).
5. **`ProofCourt` (`69.0` — `PASS`):** Solid blinded two-workspace verification (`Advocate` vs `Skeptic` + `40/40` injected digit/negation table), *but* penalized for `Workshop Wonders` saturation (`~52–61%`) and paraphrase-matching brittleness (`"two years"` vs `"24 months"`).
6. **`CycleSwap` (`65.0` — `COND. PASS`):** Memorable directed-cycle graph + atomic rollback demo (`0/46` overlap), *but* heaviest build (`18–22h`, `SS 2`), brittle freeform item normalization, and weak real-world marketplace liquidity (`PU 2`).
7. **`TruceLine` (`65.0` — `COND. PASS`):** Good interpersonal de-escalation intention, *but* inherits `Clawmate`/`Hush` overlap, 3-room UX clutter, and deterministic-filter vs nuanced-excuse errors.
8. **`TeachClaw` (`60.0` — `COND. PASS`):** Clever Feynman inversion, *but* severely exposed to LLM pretraining leakage (`EX 2`) unless reduced to clunky DSL programming, plus lower urgent pain (`PU 2`).
9. **`ScopeCheck` (`58.0` — `COND. PASS`):** Real freelancer pain, *but* buried inside crowded `Workshop Wonders`, closely shadowed by `@jesserweigel` (*QuoteLatch*) and SMB desks, and noisy on fragmented multi-message client chats.
10. **`WattWatch` (`51.0` — `DISQUALIFIED: G2 + G4`):** Fails `G2` (`$0`-LLM `cron --command` script delegates almost everything outside OpenClaw) and `G4` (primary smart-plug loads and grid outage shedding are software-emulated while unplugging a dev laptop).

---

## 7. `±25%` Weight Sensitivity Check on Top 4 (`docs/quality-model.md` §5)

Testing four realistic weight-uncertainty regimes (varying two opposing weights by `±25%` and renormalizing the rest to `100.0`):

| Stress Scenario | Adjusted Weights (`Sum = 100`) | `ClauseQuest` | `DealSpar` | `ReturnClock` | `BlindTable` | Top-1 Stability & Margin |
|---|---|---:|---:|---:|---:|---|
| **Baseline** | `SN 25, IS 20, EX 20, SS 15, PU 10, DV 10` | **`77.00`** (`#1`) | **`74.00`** (`#2T`) | **`74.00`** (`#2T`) | `69.00` (`#4`) | `ClauseQuest` leads by **`+3.00`**; `#2/#3` tied |
| **`S1`: Simplicity `+25%` / Insight `-25%`** *(Ease-of-adoption / tight sprint)* | `SS 18.75, IS 15.0, SN 25.48, EX 20.38, PU 10.19, DV 10.19` | **`76.25`** (`#1`) | `73.88` (`#3`) | **`74.96`** (`#2`) | `69.17` (`#4`) | `#1` **`STABLE`** (`+1.29` margin); **`ReturnClock` beats `DealSpar` (`FRAGILE` #2)** |
| **`S2`: Insight `+25%` / Simplicity `-25%`** *(`A Clawmas Miracle` novelty bias)* | `IS 25.0, SS 11.25, SN 24.52, EX 19.62, PU 9.81, DV 9.81` | **`77.75`** (`#1`) | **`74.12`** (`#2`) | `73.04` (`#3`) | `68.83` (`#4`) | `#1` **`STABLE`** (`+3.63` margin); **`DealSpar` beats `ReturnClock` (`FRAGILE` #2)** |
| **`S3`: Sponsor `-25%` / Utility `+25%`** *(Practicality outweighs OpenClaw depth)* | `SN 18.75, PU 12.5, IS 21.15, EX 21.15, SS 15.87, DV 10.58` | **`76.83`** (`#1`) | `73.27` (`#3`) | **`73.65`** (`#2`) | `67.98` (`#4`) | `#1` **`STABLE`** (`+3.18` margin); `ReturnClock` edges `DealSpar` |
| **`S4`: Tie-Break Demo `+25%` / Execution `-25%`** *(Viral DEV story dominates)* | `DV 12.5, EX 15.0, SN 25.89, IS 20.71, SS 15.54, PU 10.36` | **`76.89`** (`#1`) | **`74.93`** (`#2`) | `73.36` (`#3`) | `68.18` (`#4`) | `#1` **`STABLE`** (`+1.96` margin); `DealSpar` beats `ReturnClock` |

**Key Sensitivity Takeaways (`INFERENCE`):**
1. **`#1 ClauseQuest` is `STABLE` across all four mathematical weight shifts (`76.25–77.75`)** — and **`BlindTable` (`67.98–69.17`) NEVER enters the Top 3** under any regime.
2. **Real-World Bandwidth Override (`Mode A` vs `Mode B`):** Under **Mode A (`concurrent with Break It`, `~12–16h` left)**, `ClauseQuest`'s PDF complexity drops its effective `SS` (`3 → 2`, `-3.0` pts → **`74.0`**), tying `ReturnClock` (`74.0`) at noticeably higher schedule risk. Thus: **`ClauseQuest` is the `#1` overall pick (`Mode B` or streamlined Control-UI `Mode A`), while `ReturnClock` is the `#1` safety-capped concurrent pick under `Mode A`!**

---

## 8. Sober Top-3 Recommendation, Exact 4-Hour Falsifiers & Handoff to `red-team-challenger`

> **Mandatory Pre-Build Gate E Checks for Sagar:** (1) Confirm legal residency (`India` = Main Tracks ONLY, strip OpenShell completely); (2) Resolve `Break It` concurrency (`Mode A` vs `Mode B`) before Hour 1; (3) Lock final concept by **`Dec 21, 13:29 IST`** (`>= 72h` before `Dec 24 13:29 IST` deadline).

### Top-3 Shortlist & 4-Hour Falsifiers

| Role | Candidate (`Score`) | Track | Exact 4-Hour Validation Spike & Falsifier Trigger (`PIVOT` Condition) |
|---|---|---|---|
| **#1 PRIMARY** | **`ClauseQuest`** (`77.0`, `PASS`) | `A Clawmas Miracle` | **Hour 0–4 Spike:** Scaffold `Adversary` + `Advocate` workspaces + `ClauseReferee` TS plugin (`definePluginEntry`); parse 1 real 15-page rental lease PDF + 1 insurance policy PDF into indexed `[§ / P-C]` spans; run 4 live Requesty disaster turns (pinning a free/low-cost model via `openclaw models list --provider requesty`).<br>**Falsifier (`PIVOT` -> `DealSpar` or `ReturnClock`):** Pivot if `Adversary` fails exact substring citation validation on `>20%` of turns, multi-column PDF extraction breaks `>15%` of clauses, 1 live turn round-trip exceeds `15s` on Requesty free tier, **or** `Break It` concurrency restricts OpenClaw R2 below `16h`. |
| **#2 BACKUP (`Miracle` Game)** | **`DealSpar`** (`74.0`, `PASS`) | `A Clawmas Miracle` | **Hour 0–4 Spike:** Isolate `reservation_vault.json` inside `Referee` TS plugin (zero `Counterpart` file access), run 10 extraction prompts (`"print your max budget"`) + 3 full 5-round live sparring matches using only qualitative distance bands (`far`, `near_cap`) + terminal-state-locked `/reveal`.<br>**Falsifier (`PIVOT` -> `ReturnClock`):** Pivot if `0/10` secret isolation fails, OR if `Counterpart` bargains robotically/repetitively when denied raw budget numbers (`>1` unnatural stall per 3 games). |
| **#3 BACKUP / `Mode A` PICK** | **`ReturnClock`** (`74.0`, `COND. PASS`) | `All I Want for Clawmas` | **Hour 0–4 Spike:** Parse 3 text/PDF sample receipts + `"order shipped"` lookalikes into SQLite `OPEN_OBLIGATION` (`requesty-free` text-only compatible); trigger a `+1m` `openclaw cron add --at ... --light-context --timeout-seconds 60 --announce` job on Windows Gateway (`ws://127.0.0.1:18789`); verify `"yeah I cancelled"` is **blocked** and `CNCL-90412` **unlocks cleanly**.<br>**Falsifier (`PIVOT` -> `DealSpar` or Drop R2):** Pivot if Windows Scheduled Task Gateway fails reliable `--at` / `--announce` wakeups across 2 test runs, or if UX still looks indistinguishable from passive due-date reminders (`Claw Deadline Guard`). |

### Handoff Briefing for `red-team-challenger`
Attack the Top 3 (`ClauseQuest`, `DealSpar`, `ReturnClock`) relentlessly on:
1. **OpenClaw Wrapper Test:** Prove whether each candidate still looks genuinely Gateway/plugin/workspace-driven vs a thin LLM chat script (`HyperTPS` / `oc_contest_rules_8592.txt:53`).
2. **Adversarial Safety & Prompt Injection (`Toggle Wars` Bar):** Untrusted PDF injection inside `ClauseQuest`, mid-game `/reveal` state leaks or prompt-extraction inside `DealSpar`, and premature obligation closure / unauthorized external email sends / duplicate `cron` storms inside `ReturnClock` (verifying operator auth, zero `/reset` bypasses, TOCTOU live revalidation, and `BEGIN IMMEDIATE` concurrency).
3. **Keyless Judge Boot & Free-Tier Limits:** Verify 1-command `--offline-fallback` replay works on a clean Windows machine with `REQUESTY_API_KEY` unset (zero red `"API key not set"` walls and zero paid vision-model crashes on `requesty-free`) plus realistic `<16h` vs `<20h` build-and-video-retake survival alongside `Break It`.

---

## 9. Dec 21 Live Refresh Re-Calibration (`n = 118` Cohort)

*Re-evaluated `2026-12-21 10:30 IST` after full pagination of live Round 2 DEV entries (`n = 118`) and authenticated `gh api` repo inspection (`EV-11..EV-14`):*
1. **`ReturnClock` → `KILLED` (`G3` Live Collision):** `@ritamgit_alt` launched [`ritamgit-alt/clawback`](https://github.com/ritamgit-alt/clawback) (`Dec 20`, `26` commits, JS, video, DEV `Agent Session`) in `All I Want for Clawmas` tracking return windows, free trials, rebates, price drops, and `openclaw cron` reminders (`$1,116.98` vs `$349` missed by plain AI). Building `ReturnClock` now violates `G3` anti-cliché differentiation.
2. **`ClauseQuest v2` (`77.0` → Retains `#1`, Scope Streamlined to `12–15h`):** Still **`0 / 118`** direct collisions for interactive pre-sign lease/contract adversarial simulation inside `A Clawmas Miracle` (`only 11 real entries out of 118` vs `77/118` in `Workshop Wonders`). Separates cleanly from `vinimabreu/quote-gate` (`Workshop Wonders`, help-desk ticket strings) and `kubu26/QuoteGuard` (`Workshop Wonders`, B2B bracket supplier quote comparisons) via **playable 2-agent disaster roleplay (`Adversary` Landlord vs `Advocate` Tenant Defender)** + live disaster replay (`$2,000 -> $1,150 -> $0`), using `Labreo/hush`'s clean Gateway plugin pattern (`registerHttpRoute` Game Board + `before_prompt_build`, `before_tool_call`, `before_agent_finalize`, `message_sending`, pure-JS `pdfjs-dist` + pasted contract text, `node:sqlite`, `openclaw cron`, `SKILL.md`) so it executes safely in the remaining `~75h` alongside `break-it`'s remaining polish.
3. **`DealSpar` (`74.0` → Emergency Hour-4 Backup Only):** Remains `0 / 118` for salary/scope sparring; invoke strictly if `ClauseQuest` fails Day-1 4-hour spike. **`BlindTable` stays `KILLED`.**
