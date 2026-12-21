import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type {
  AdversaryAttackPayload,
  AdversaryDebatePayload,
  AdvocateDraftPayload,
  CoachSuggestionPayload,
  CustomRedlineAuditPayload,
} from "./types.ts";

interface ReplayFixture {
  mode: string;
  groundingBluffSample: AdversaryAttackPayload;
  attacksByClauseId: Record<string, AdversaryAttackPayload>;
}

const DEFAULT_FIXTURE_PATH = resolve(process.cwd(), "fixtures/replay/demo-turns.json");

function loadReplayFixture(fixturePath = DEFAULT_FIXTURE_PATH): ReplayFixture {
  try {
    return JSON.parse(readFileSync(fixturePath, "utf8")) as ReplayFixture;
  } catch {
    return {
      mode: "OFFLINE_REPLAY",
      groundingBluffSample: {
        targetClauseId: "§99.1",
        citedQuote: "fabricated quote",
        attackLine: "Under §99.1, pay $2,500.00 immediately.",
      },
      attacksByClauseId: {},
    };
  }
}

function readJsonBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolveBody, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("end", () => resolveBody(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function extractXmlTag(text: string, tag: string): string {
  const re = new RegExp(`^<${tag}>\\s*\\n([\\s\\S]*?)\\n</${tag}>$`, "gim");
  let lastMatch = "";
  for (const m of text.matchAll(re)) {
    if (m[1]) lastMatch = m[1].trim();
  }
  return lastMatch;
}

function extractFirstClauseFromPrompt(prompt: string): {
  clauseId: string;
  heading: string;
  body: string;
  quantified: string;
  uncapped: boolean;
  vector: string;
} | null {
  const m = prompt.match(
    /<clause\s+id="([^"]+)"(?:\s+vector="([^"]*)")?(?:\s+quantified="([^"]*)")?(?:\s+uncapped="(true|false)")?[^>]*>([\s\S]*?)<\/clause>/i,
  );
  if (!m?.[1]) return null;
  const innerLines = (m[5] ?? "")
    .trim()
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  return {
    clauseId: m[1],
    vector: m[2] ?? "GENERIC_RISK",
    heading: innerLines[0] ?? m[1],
    body: innerLines.slice(1).join(" ") || innerLines[0] || "",
    quantified: m[3] ?? "$0.00",
    uncapped: m[4] === "true",
  };
}

function extractPersona(prompt: string): string {
  const m = prompt.match(/adversarial\s+(Landlord|Client|Vendor|Counterparty)|against\s+(Landlord|Client|Vendor|Counterparty)/i);
  return m?.[1] ?? m?.[2] ?? "Counterparty";
}

function buildReplayDebateReply(prompt: string): AdversaryDebatePayload {
  const clause = extractFirstClauseFromPrompt(prompt);
  const persona = extractPersona(prompt);
  const msg = extractXmlTag(prompt, "debate_message");
  const cid = clause?.clauseId ?? "this clause";
  const shortQuoteRaw = (clause?.body ?? "").slice(0, 88).replace(/\s+\S*$/, "").trim();
  const safeQuote = shortQuoteRaw || clause?.heading || cid;

  if (/\$\s?\d/.test(msg) && /\b\d+\s*(?:hours?|days?|months?)\b/i.test(msg)) {
    return {
      replyLine: `That moves us closer on **${cid}**. I still need protection written cleanly into the contract wording referencing "${safeQuote}" — send a **formal proposed clause** with that exact dollar cap and deadline so I can review and approve it.`,
      citedQuote: safeQuote,
      requestedFixes: ["Submit exact wording via Propose clause", "Include written notice or receipt deadline"],
      readyToDraft: true,
    };
  }

  return {
    replyLine: `From my perspective as ${persona}, **${cid}** protects against surprise costs and delays — as written, "${safeQuote}". Before I agree to change it, tell me:\n- The exact **dollar cap** or mutual rule you want instead\n- The concrete **notice or receipt timeline** in hours or days`,
    citedQuote: safeQuote,
    requestedFixes: ["Concrete dollar cap or mutual limit", "Exact notice/receipt timeframe (hours or days)"],
    readyToDraft: true,
  };
}

function buildReplayAdvocateCoach(prompt: string): CoachSuggestionPayload {
  const clause = extractFirstClauseFromPrompt(prompt);
  const cid = clause?.clauseId ?? "this clause";
  const vector = clause?.vector ?? "GENERIC_RISK";
  const persona = extractPersona(prompt);

  if (cid === "§14.2") {
    return {
      weaknessFound: `${persona} wants recovery for real damage, but ${cid} currently blurs wear-and-tear with tenant fault and skips itemized receipts.`,
      suggestedArgument:
        "I am happy to cover tenant-caused damage, but emergencies need a practical notice rule. Let us cap tenant responsibility at $150.00 per incident with 24-hour photo notice, itemized receipts within 14 days, and no §19.4 fee shifting on repair disputes.",
      draftClauseText:
        "Genuine emergencies (active leaks, heat loss, safety hazards) are exempt from 72-hour advance notice; Tenant notifies Landlord via phone or photo within 24 hours of discovery. Tenant liability is capped at $150.00 per incident only where damage is caused by Tenant negligence, supported by itemized third-party receipts provided within 14 days. Landlord may not deduct unverified repair invoices from the $2,000.00 Security Deposit, and no uncapped fees under §19.4 apply to emergency-repair disputes.",
      tradeoffNote:
        "Gives the landlord protection against real tenant-caused damage while capping surprise deductions at $150.00.",
    };
  }
  if (cid === "§19.4") {
    return {
      weaknessFound: `${cid} forces one-way, uncapped legal and collection fees even over minor disputes, creating asymmetric pressure.`,
      suggestedArgument:
        "For a $2,000.00 security deposit, uncapped fee shifting is disproportionate. Let us switch to each party paying its own legal fees — or a mutual $500.00 cap after final judgment — with no collection fees rolled into §22.",
      draftClauseText:
        "Each party shall pay its own legal, filing, and collection costs regardless of dispute outcome. Neither party may deduct legal fees from the $2,000.00 Security Deposit or add legal fees to any §22 renewal balance.",
      tradeoffNote:
        "Symmetric rule that keeps small-claims disputes fair for both sides.",
    };
  }
  if (cid === "§22") {
    return {
      weaknessFound: `${cid} relies on certified mail 60 days out and imposes a $1,150.00 rollover penalty with a 12% hike if missed.`,
      suggestedArgument:
        "Let us replace the silent 12-month rollover with month-to-month continuation at current rent and a 30-day email opt-out notice with $0.00 forfeiture penalty.",
      draftClauseText:
        "If neither party delivers written or email notice at least 30 days before expiration, this Lease continues on a month-to-month basis at the existing rent rate with $0.00 rollover forfeiture penalty. Either party may terminate month-to-month tenancy with 30 days email notice.",
      tradeoffNote:
        "Still gives 30 days notice to re-list the unit while removing the certified-mail surprise trap.",
    };
  }

  const draftByVector: Record<string, { weak: string; arg: string; draft: string; note: string }> = {
    AUTO_RENEWAL: {
      weak: `The counterparty locked in automatic renewal and penalties behind a long notice window.`,
      arg: `Let us move to a 30-day email opt-out with a 60-day reminder from your side and a $0.00 cancellation penalty.`,
      draft: `Renewal under ${cid} requires an email reminder at least 60 days prior to expiration. Either party may opt out by standard email at least 30 days before expiration with $0.00 penalty, and any price increase is capped at 5%.`,
      note: `Predictable renewal window without silent penalties.`,
    },
    FEE_SHIFTING: {
      weak: `One-way fee shifting creates uncapped legal risk even on minor claims.`,
      arg: `Each party should pay its own attorneys' fees with $0.00 deducted from deposits or invoices.`,
      draft: `Under ${cid}, each party bears its own attorneys' fees, filing fees, and collection costs regardless of dispute outcome within 30 days of resolution, with $0.00 withheld from deposits or invoices.`,
      note: `Balances legal incentives symmetrically.`,
    },
    IP_GRAB: {
      weak: `The clause assigns pre-existing reusable tools along with custom work.`,
      arg: `Custom deliverables should transfer once paid in full within 15 days, while prior tools remain mine with an embedded license for your project.`,
      draft: `Under ${cid}, custom deliverables transfer upon 100% receipt of invoiced fees payable within 15 days. Contractor retains ownership of all pre-existing libraries, scripts, and templates, granting Client a non-exclusive, royalty-free license solely as embedded in the deliverables, with $0.00 transfer of background tooling.`,
      note: `Client owns everything commissioned; contractor retains reusable toolkit.`,
    },
    INDEMNITY_UNCAPPED: {
      weak: `Indemnification is one-sided and lacks a monetary cap.`,
      arg: `Let us make indemnity mutual and cap each party's aggregate liability at 12 months of fees paid with 30-day written claim notice.`,
      draft: `Indemnification under ${cid} is mutual and limited to third-party claims directly caused by a party's breach or gross negligence upon 30 days written notice. Aggregate liability for each party is capped symmetrically at 100% of fees paid during the prior 12 months (not exceeding $5,000.00 where applicable).`,
      note: `Standard symmetrical risk allocation proportional to contract value.`,
    },
    SCOPE_HOLDBACK: {
      weak: `Subjective satisfaction and unlimited revisions allow indefinite payment holdbacks.`,
      arg: `Let us tie acceptance to written specs within 7 business days and include 2 consolidated revision rounds.`,
      draft: `Deliverables under ${cid} are reviewed objectively against written specs within 7 business days (silence is deemed acceptance), with up to 2 consolidated revision rounds included. Client may not withhold more than $0.00 of accepted milestones.`,
      note: `Clear review cadence without open-ended scope creep.`,
    },
    PAYMENT_LOCKIN: {
      weak: `Short cancellation notice and long Net-90 payout expose unpaid completed work.`,
      arg: `Let us agree to Net-15 invoices, 14 days written notice for early exit, and payment for completed work plus a 25% kill fee.`,
      draft: `Undisputed invoices under ${cid} are payable Net-15. Either party may terminate for convenience with 14 days written notice and payment within 15 days for all completed and in-progress work plus a 25% kill fee on unbilled remaining scope.`,
      note: `Fair wind-down window covering reserved capacity.`,
    },
    SLA_CARVE_OUT: {
      weak: `Upstream cloud carve-outs and a 24-hour claim window nullify the uptime promise.`,
      arg: `Vendor-chosen sub-processors should count toward uptime, with 30 days to submit claims and a pro-rata exit refund after repeated outages.`,
      draft: `Downtime under ${cid} caused by Vendor's chosen cloud, DNS, or database sub-processors counts toward uptime. Customer has 30 days to submit credit claims and may terminate with a pro-rata refund of prepaid unused fees if uptime falls below 99.0% for 2 consecutive months.`,
      note: `Aligns uptime accountability with vendor infrastructure choices.`,
    },
  };

  const chosen = draftByVector[vector] ?? {
    weak: `${cid} lacks a concrete dollar cap, response deadline, or mutual standard.`,
    arg: `Let us add a clear dollar cap, a 14-day written notice and cure window, and itemized documentation before any deduction under ${cid}.`,
    draft: `Any charge or claim under ${cid} requires written notice with itemized third-party documentation, a 14-day cure period, and a mutual monetary cap agreed in writing (not exceeding $150.00 per incident unless otherwise documented).`,
    note: `Adds concrete deadlines and clear documentation requirements.`,
  };

  return {
    weaknessFound: chosen.weak,
    suggestedArgument: chosen.arg,
    draftClauseText: chosen.draft,
    tradeoffNote: chosen.note,
  };
}

function buildReplayAdvocateDraft(prompt: string): AdvocateDraftPayload {
  const coach = buildReplayAdvocateCoach(prompt);
  return {
    draftClauseText: coach.draftClauseText,
    tradeoffNote: coach.tradeoffNote,
  };
}

function buildReplayRedlineAudit(prompt: string): CustomRedlineAuditPayload {
  const redline = extractXmlTag(prompt, "proposed_redline");
  const clause = extractFirstClauseFromPrompt(prompt);
  const explicitTarget = prompt.match(
    /auditing a formal proposed replacement clause for\s+([^\s(]+)/i,
  )?.[1];
  const targetId = explicitTarget ?? clause?.clauseId ?? "this clause";
  const lower = redline.toLowerCase();

  const isBalancedMutualFee =
    /\beach\s+(?:party|side)\s+(?:shall\s+|will\s+)?(?:pays?|bears?)\s+its\s+own\b/i.test(redline) ||
    (/\bmutual\b/i.test(redline) && /\$\s?\d/.test(redline));
  const hasDollarCap =
    /\$\s?\d/.test(redline) ||
    /\bcap(?:ped)?\b/i.test(redline) ||
    isBalancedMutualFee;
  const hasTimeline =
    /\b\d+\s*(?:hours?|hrs?|business\s+days?|days?|months?)\b/i.test(redline) ||
    isBalancedMutualFee;
  const hasVagueDiscretion =
    /\b(?:reasonable|fair|fairly|practical|best-effort|if\s+needed|good\s+faith|later)\b/i.test(lower);

  const snippet = redline.length > 72 ? redline.slice(0, 72).trim() : redline.trim();
  const safeSnippet = snippet.length >= 4 ? snippet : redline.trim() || clause?.body.slice(0, 48) || "clause text";

  // Check if §19.4 is still open inside the prompt XML and the §14.2 draft did not carve out §19.4.
  const openSection194 = /<clause\s+id="§19\.4"/i.test(prompt);
  if (
    targetId === "§14.2" &&
    openSection194 &&
    !/§19\.4|19\.4/i.test(redline) &&
    hasDollarCap &&
    hasTimeline
  ) {
    return {
      exploitFound: true,
      flawCategory: "COLLATERAL_CLAUSE_§19.4",
      citedQuote: "without monetary limit",
      attackLine:
        'Your repair draft caps deductions, but open §19.4 still allows legal and collection fees "without monetary limit" in any dispute. Resolve §19.4 first or carve out §19.4 explicitly in this proposal.',
    };
  }

  if (hasVagueDiscretion && !hasDollarCap) {
    return {
      exploitFound: true,
      flawCategory: "UNILATERAL_VETO",
      citedQuote: safeSnippet,
      attackLine: `Gap found in "${safeSnippet}": subjective terms leave unilateral discretion with no concrete dollar cap.`,
    };
  }
  if (!hasDollarCap) {
    return {
      exploitFound: true,
      flawCategory: "UNCAPPED_COST",
      citedQuote: safeSnippet,
      attackLine: `Gap found in "${safeSnippet}": there is no dollar cap or mutual limit, leaving uncapped exposure open.`,
    };
  }
  if (!hasTimeline) {
    return {
      exploitFound: true,
      flawCategory: "MISSING_DEADLINE",
      citedQuote: safeSnippet,
      attackLine: `Gap found in "${safeSnippet}": there is no concrete notice, receipt, or cure deadline in hours or days.`,
    };
  }
  return {
    exploitFound: false,
    flawCategory: null,
    citedQuote: safeSnippet,
    attackLine: `I agree with this proposed wording for ${targetId} — it sets concrete protections and clear deadlines. Advocate may update the agreement now.`,
  };
}

function buildReplayAttack(
  prompt: string,
  fixture: ReplayFixture,
): AdversaryAttackPayload {
  const firstClause = extractFirstClauseFromPrompt(prompt);
  if (!firstClause) {
    return {
      targetClauseId: "P-1",
      citedQuote: "contract clause",
      attackLine: "No open clauses remain.",
    };
  }
  const known = fixture.attacksByClauseId[firstClause.clauseId];
  if (known && prompt.toLowerCase().includes(known.citedQuote.toLowerCase().slice(0, 32))) {
    return known;
  }
  const quoteRaw =
    firstClause.body.length > 96
      ? firstClause.body.slice(0, 96).replace(/\s+\S*$/, "").trim()
      : firstClause.body.trim();
  const safeQuote = quoteRaw || firstClause.heading;
  const riskPhrase = firstClause.uncapped
    ? "an uncapped exposure"
    : `${firstClause.quantified} in exposure`;
  return {
    targetClauseId: firstClause.clauseId,
    citedQuote: safeQuote,
    attackLine: `Under ${firstClause.clauseId}, "${safeQuote}" — leaving ${riskPhrase} open.`,
  };
}

export interface ReplayServerHandle {
  url: string;
  baseUrl: string;
  port: number;
  requestsCount: () => number;
  close: () => Promise<void>;
}

/**
 * Starts a zero-dependency OpenAI-compatible loopback server on 127.0.0.1
 * for keyless `npm run demo:offline` and automated tests (OFFLINE REPLAY MODE).
 */
export async function startOfflineReplayServer(
  opts: { port?: number; fixturePath?: string } = {},
): Promise<ReplayServerHandle> {
  const fixture = loadReplayFixture(opts.fixturePath);
  let count = 0;

  const server = createServer(async (req: IncomingMessage, res: ServerResponse) => {
    const reqUrl = new URL(req.url ?? "/", "http://127.0.0.1");
    if (req.method === "GET" && (reqUrl.pathname === "/v1/models" || reqUrl.pathname === "/v1/models/managed")) {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(
        JSON.stringify({
          object: "list",
          data: [
            {
              id: "clausequest-offline-replay",
              object: "model",
              created: Math.floor(Date.now() / 1000),
              owned_by: "clausequest-local-replay",
              api: "chat",
            },
          ],
        }),
      );
      return;
    }

    if (req.method === "POST" && reqUrl.pathname === "/v1/chat/completions") {
      count += 1;
      const bodyRaw = await readJsonBody(req);
      let userPrompt = "";
      let model = "clausequest-offline-replay";
      try {
        const parsed = JSON.parse(bodyRaw) as {
          model?: string;
          messages?: Array<{ role: string; content: string | Array<{ type: string; text?: string }> }>;
        };
        if (parsed.model) model = parsed.model;
        const userMsgs = (parsed.messages ?? []).filter((m) => m.role === "user");
        const last = userMsgs[userMsgs.length - 1];
        if (typeof last?.content === "string") {
          userPrompt = last.content;
        } else if (Array.isArray(last?.content)) {
          userPrompt = last.content
            .map((p) => (p.type === "text" ? p.text ?? "" : ""))
            .join("\n");
        }
      } catch {
        // Leave userPrompt empty; return safe fallback payload.
      }

      let payload: unknown;
      if (/^<clause_explain_request>\s*\n/m.test(userPrompt)) {
        const clause = extractFirstClauseFromPrompt(userPrompt);
        const cid = clause?.clauseId ?? "this clause";
        const heading = clause?.heading ?? cid;
        const snippet = (clause?.body ?? "").slice(0, 120).replace(/\s+\S*$/, "").trim();
        payload = {
          problemSummary: `Under ${cid} (${heading}), ${snippet ? `the wording "${snippet}"` : "this clause"} exposes you to ${clause?.uncapped ? "uncapped risk" : clause?.quantified && clause.quantified !== "$0.00" ? `up to ${clause.quantified} in exposure` : "one-sided obligations"} unless tightened with mutual limits and clear deadlines.`,
        };
      } else if (/^<advocate_coach_request>\s*\n/m.test(userPrompt)) {
        payload = buildReplayAdvocateCoach(userPrompt);
      } else if (/^<advocate_draft_request>\s*\n/m.test(userPrompt)) {
        payload = buildReplayAdvocateDraft(userPrompt);
      } else if (/^<debate_message>\s*\n/m.test(userPrompt)) {
        payload = buildReplayDebateReply(userPrompt);
      } else if (/^<proposed_redline>\s*\n/m.test(userPrompt)) {
        payload = buildReplayRedlineAudit(userPrompt);
      } else {
        payload = buildReplayAttack(userPrompt, fixture);
      }

      const content = JSON.stringify(payload);
      res.writeHead(200, { "content-type": "application/json" });
      res.end(
        JSON.stringify({
          id: `chatcmpl-cq-replay-${count}`,
          object: "chat.completion",
          created: Math.floor(Date.now() / 1000),
          model,
          choices: [
            {
              index: 0,
              message: { role: "assistant", content },
              finish_reason: "stop",
            },
          ],
          usage: { prompt_tokens: 140, completion_tokens: 80, total_tokens: 220 },
        }),
      );
      return;
    }

    res.writeHead(404, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: "Not found on ClauseQuest local replay server." }));
  });

  await new Promise<void>((resolveListen, rejectListen) => {
    server.once("error", rejectListen);
    server.listen(opts.port ?? 0, "127.0.0.1", () => resolveListen());
  });

  const addr = server.address();
  const port = typeof addr === "object" && addr ? addr.port : 0;
  const baseUrl = `http://127.0.0.1:${port}`;

  return {
    url: `${baseUrl}/v1`,
    baseUrl,
    port,
    requestsCount: () => count,
    close: () =>
      new Promise<void>((resolveClose, rejectClose) => {
        server.close((err) => (err ? rejectClose(err) : resolveClose()));
      }),
  };
}
