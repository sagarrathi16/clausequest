---
name: clausequest-boss
description: Run an agreement-gated two-sided contract debate inside OpenClaw — You + private Advocate coach vs. isolated Adversary counterparty, updating a full-document red-to-green highlighter viewer only after Adversary agrees.
---

# ClauseQuest Negotiation Skill

> **Educational Disclaimer:** *ClauseQuest is an educational contract-clause simulation only — not legal advice.*

Use this skill when the user wants to debate and refine a rental lease, freelance MSA, SaaS/vendor agreement, or uploaded PDF/pasted contract before signing.

## Available Plugin Tools

- `clausequest_get_clause` — Inspect a single clause, status (`OPEN`, `AT_RISK`, `SEALED`), debate order, exposure (`Decimal` cents vs `UNCAPPED`), and dependencies.
- `clausequest_list_open_vectors` — List remaining `OPEN`/`AT_RISK` clauses in dependency-first order (independent clauses first, dependent clauses last).
- `clausequest_verify_citation` — Deterministically verify clause IDs, exact `$` amounts, verbatim quotes, and negations.
- `clausequest_draft_clause` — Run the isolated `Advocate` agent on demand to coach privately and draft formal third-person replacement wording (denied to `Adversary`).
- `clausequest_apply_patch` — Submit a structured `Advocate` patch as a formal proposal to `Adversary`; updates the agreement ONLY after `Adversary` agrees (denied to `Adversary`).
- `clausequest_audit_redline` — Validate an `Adversary` objection or agreement on a formal proposed replacement clause (no auto-seal).

## Workflow

1. Open `/plugins/clausequest` (protected by `auth: "gateway"`), pick a built-in agreement or upload a PDF/text contract.
2. Independent clauses appear first so prerequisite dependencies resolve before linked clauses.
3. Debate in plain English (`Argue`), click `Ask Advocate` on demand for private coaching and a formal draft, and send the formal draft (`Propose clause`) for counterparty review.
4. `Advocate` edits the **Updated** agreement (red to green highlighter) ONLY once `Adversary` explicitly agrees.
5. Export the full updated agreement and public transcript via `/plugins/clausequest/api/export`.
