# ClauseQuest (`v3` — Adaptive Contract Boss-Fight)

> **Educational Simulation Notice:** *ClauseQuest is an educational contract-clause simulation only — not legal advice.*  
> **Repository Status:** Initialized project scaffold + planning documentation (`Gate E`). Runtime plugin, agents, skills, fixtures, tests, and Requesty benchmark not yet built.

Paste any rental lease, freelance MSA, or vendor agreement into OpenClaw and fight an adversarial Landlord, Client, or Vendor bot before you sign—every loophole you patch forces the bot to jump to a different open clause (or audit gaps inside your own custom redline) until zero traps remain.

---

## Documentation (`docs/`)

All research, ideation, red-team, product, architecture, execution, compliance, and Gate E plan documents live under [`docs/`](./docs/):

- **Implementation Plan:** [docs/openclaw-r2-implementation-plan.md](./docs/openclaw-r2-implementation-plan.md)
- **Executive Decision:** [docs/00-executive-decision.md](./docs/00-executive-decision.md)
- **Product Requirements (`PRD`):** [docs/product/PRD.md](./docs/product/PRD.md)
- **Technical Architecture:** [docs/engineering/architecture.md](./docs/engineering/architecture.md)
- **Execution Plan:** [docs/engineering/execution-plan.md](./docs/engineering/execution-plan.md)
- **Final Red-Team Review:** [docs/engineering/final-red-team-review.md](./docs/engineering/final-red-team-review.md)
- **Pitch, DEV Draft & Demo Script:** [docs/go-to-market/pitch-and-demo.md](./docs/go-to-market/pitch-and-demo.md)
- **Submission Compliance Checklist:** [docs/submission/compliance-checklist.md](./docs/submission/compliance-checklist.md)
- **Research & Ideation Archives:** [`docs/research/`](./docs/research/) · [`docs/ideation/`](./docs/ideation/)

---

## Planned Stack (`OpenClaw 2026.11.7` · Pure Node.js + TypeScript)

- **Runtime Units (`<= 2`):** OpenClaw `2026.11.7` Gateway (`--profile clausequest`, TypeScript ESM plugin) + Node built-in `node:sqlite` (`WAL`). Zero React SPA, zero Docker, zero native `node-gyp` C++ addons.
- **Dependencies:** `decimal.js`, `typebox` (`^1.4.2` matching `OpenClaw 2026.11.7`).
- **Node Engines:** `>=24.16.0 <25 || >=26.1.0`.
