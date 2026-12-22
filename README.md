# ClauseQuest

**Before you sign a lease, make two AIs argue over it—and neither can change a word alone.**

> *Educational contract-clause simulation only — not legal advice.*

![ClauseQuest v4 live walkthrough: upload a lease, start on standalone §22, debate the Landlord across linked replies, ask your private Advocate coach, switch to §19.4 once agreed, draft §14.2 from your chat, and compare original red text against green Track changes](./docs/assets/opening.gif)

Paste a rental lease into an ordinary chatbot and it hands you one warning and calls it a day. The Landlord does not negotiate like that. Fix one bad sentence, and the real problem quietly hides two paragraphs away—in uncapped legal fees, or a 60-day auto-renewal penalty.

**ClauseQuest** turns any lease, freelance contract, or vendor agreement into a calm, two-sided negotiation before you sign. You upload the document. One AI plays a stubborn **Landlord** (or Client, or Vendor) trying to defend every clause. A completely separate AI sits privately on your side as your **Advocate**—spotting weak spots and turning your plain-English points into formal contract wording.

The Landlord **never sees your Advocate's advice**. Arguing never edits the contract. And **a clause only turns green once the Landlord explicitly agrees to your exact wording**—with the full agreement updating live from red highlights to green track changes.

## What happened on a $2,000 apartment lease

1. **You drop in the contract** (PDF, TXT, MD, or raw paste). Every clause is pulled in—never capped at three—and ordered so standalone traps come first (`§22` → `§19.4` → `§14.2`).
2. **You push back in plain English.** *"60 days certified mail plus a $1,150 penalty feels way too harsh."* Your point links directly to the Landlord's reply so you can trace every answer, and every quote the Landlord cites is checked against the actual contract text before you see it.
3. **You ask your Advocate privately.** On demand, it tells you what the Landlord just gave away—and drafts clean replacement wording instead of pasting chat slang into your lease.
4. **The Landlord signs off—or finds a new gap.** Vague promises (*"be fair"*) get sent right back. Once the Landlord agrees to concrete terms (`30-day notice`, `3% cap`, `$0 penalty`), `§22` locks in green, risk drops from **`$2,000`** to **`$850`**, and the Landlord moves straight to the next trap: uncapped legal fees in `§19.4`.
5. **You download the finished redline.** When every clause is agreed (`$0` at risk), open **Document → Track changes** to read the original red strikethrough beside every green replacement, and export a Markdown addendum ready to review before signing.

| Upload PDF, TXT, or MD | Live `§22` Agreed → `§19.4` Switch | Private Advocate Coach |
|---|---|---|
| ![Upload PDF, TXT, or MD modal with paste box and Load injection test](./docs/submission/screenshots/00-upload-contract.png) | ![§22 agreed with risk dropped to $850 and live focus switched to §19.4](./docs/submission/screenshots/07-22-agreed-pivot-19-4.png) | ![Private Advocate coach card invisible to Landlord with formal draft ready](./docs/submission/screenshots/06-22-advocate-coach.png) |

## Does it beat a one-shot chatbot summary?

Same free Requesty model pool, same multi-trap test contracts (`fixtures/manifest.json`):

| | Caught both hidden traps | Pushed back on vague edits | Ungrounded quotes shown |
|---|---|---|---|
| One-shot contract summary (`n = 8`) | `3 of 8` | `0 of 8` | `2 of 8` |
| **ClauseQuest `v4` (`n = 8`, live Requesty)** | **`8 of 8`** | **`8 of 8`** | **`0 of 8`** |

*Measured live on **2026-12-22** on Requesty's `$0/1M` free tier (`requesty/requesty-free` → `4×` `nvidia/nemotron-3-ultra-550b-a55b`, `4×` `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`; `$0.00` spent). Cases `bm-09` and `bm-10` paused on Requesty's rolling free-model HTTP `429` limit (resume with `node scripts/run-benchmark.ts --resume runs/benchmark-2026-12-22T05-14-50-384Z.jsonl`). All contracts are labeled `documented_synthetic_trap` in [`fixtures/manifest.json`](./fixtures/manifest.json). Prior full 10-case `v3` reference run (`2026-12-21`): `10/10` pivots, `10/10` sloppy edits caught, `0/10` delivered ungrounded claims.*

## Try it in 1 command (no API key needed)

```bash
git clone https://github.com/sagarrathi16/clausequest.git
cd clausequest
npm install && npm run build && npm test && npm run demo:offline
```

Open `http://127.0.0.1:18799/plugins/clausequest` (runs locally in **`Replay`** mode so anyone can walk through the full debate without a key).

- **Live Requesty (no Gateway setup):** `npm run demo:live`
- **Full OpenClaw `2026.11.7` Gateway (used in our live walkthrough):** configure `~/.openclaw-clausequest/openclaw.json` from [openclaw.profile.json5](./openclaw.profile.json5), link/enable the plugin, run `openclaw --profile clausequest gateway --port 47066`, and open `http://127.0.0.1:47066/plugins/clausequest`.

## What OpenClaw does

| Part | Used for |
|---|---|
| Two isolated agents (`adversary` / `advocate`) | Separate workspaces with `agentToAgent: false` so the Landlord never sees your private coach |
| `clausequest-isolation-gate` policy + 6 tools | Blocks shell, file, web, and cross-agent reads; gives each agent only the tools its side needs |
| `message_sending` guardrail | Checks every clause ID, dollar figure, and quote before a Landlord reply appears—cancelling bad drafts |
| Pure-JS PDF extraction + exact decimal math | Reads all clauses up to 80 (titles and preambles excluded) and tracks dollar totals separately from uncapped risk |
| Built-in SQLite store | Saves the full debate, agreed replacements, and cached plain-English problem notes across restarts |
| `/plugins/clausequest` web UI + `.md` export | Dual-chat debate desk, full-document red-to-green `Track changes`, and pre-sign addendum export |

## Verification

- `npm run build` & `npm test` — **`20 / 20` pass** (math, dependency ordering, strict agreement gate, private coach isolation, PDF extraction across 4–12+ clause formats, `P-N` title/preamble filter, legacy SQLite migration, grounding checks, and 429 fail-closed handling).
- `node scripts/demo-offline.ts --smoke` — green (`§22 → §19.4 → §14.2`, `0` emojis).
- Live Gateway walkthrough (`cq-bfe9d0cd`, `requesty/requesty-free`, `$0.00` spent) — `26` turns, `3 / 3` clauses agreed, `$2,000.00` protected, `0` page errors.
- Demo script & 1080p sliding video: [`docs/submission/video-script.md`](./docs/submission/video-script.md) · [`docs/submission/clausequest-v4-demo.mp4`](./docs/submission/clausequest-v4-demo.mp4).

## License

MIT — see [LICENSE](./LICENSE). Educational contract-clause simulation only — not legal advice.
