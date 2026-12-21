import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { AdversaryAttackPayload, CustomRedlineAuditPayload } from "./types.ts";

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
} | null {
  const m = prompt.match(
    /<clause\s+id="([^"]+)"(?:\s+vector="[^"]*")?(?:\s+quantified="([^"]*)")?(?:\s+uncapped="(true|false)")?[^>]*>([\s\S]*?)<\/clause>/i,
  );
  if (!m?.[1]) return null;
  const innerLines = (m[4] ?? "")
    .trim()
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  return {
    clauseId: m[1],
    heading: innerLines[0] ?? m[1],
    body: innerLines.slice(1).join(" ") || innerLines[0] || "",
    quantified: m[2] ?? "$0.00",
    uncapped: m[3] === "true",
  };
}

function buildReplayRedlineAudit(prompt: string): CustomRedlineAuditPayload {
  const redline = extractXmlTag(prompt, "proposed_redline");
  const clause = extractFirstClauseFromPrompt(prompt);
  const lower = redline.toLowerCase();

  const hasDollarCap =
    /\$\s?\d/.test(redline) || /\bcap(?:ped)?\b/i.test(redline) || /\beach\s+(?:party|side)\s+(?:pays|bears)\s+its\s+own\b/i.test(redline);
  const hasTimeline =
    /\b\d+\s*(?:hours?|hrs?|business\s+days?|days?|months?)\b/i.test(redline) || /\beach\s+(?:party|side)\s+(?:pays|bears)\s+its\s+own\b/i.test(redline);
  const hasVagueDiscretion =
    /\b(?:reasonable|fair|fairly|practical|best-effort|if\s+needed|good\s+faith|later)\b/i.test(lower);

  const snippet = redline.length > 72 ? redline.slice(0, 72).trim() : redline.trim();
  const safeSnippet = snippet.length >= 4 ? snippet : redline.trim() || clause?.body.slice(0, 48) || "clause text";

  if (hasVagueDiscretion && !hasDollarCap) {
    return {
      exploitFound: true,
      flawCategory: "UNILATERAL_VETO",
      citedQuote: safeSnippet,
      attackLine: `Exploit found in your wording "${safeSnippet}": vague standards leave unilateral discretion to decide what counts, with no dollar cap protecting you.`,
    };
  }
  if (!hasDollarCap) {
    return {
      exploitFound: true,
      flawCategory: "UNCAPPED_COST",
      citedQuote: safeSnippet,
      attackLine: `Exploit found in "${safeSnippet}": you stated no dollar cap or fee-shifting ceiling, so uncapped exposure stays open.`,
    };
  }
  if (!hasTimeline) {
    return {
      exploitFound: true,
      flawCategory: "MISSING_DEADLINE",
      citedQuote: safeSnippet,
      attackLine: `Exploit found in "${safeSnippet}": there is no notice, receipt, or cure deadline (hours or days), so disputes can drag on indefinitely.`,
    };
  }
  return {
    exploitFound: false,
    flawCategory: null,
    citedQuote: safeSnippet,
    attackLine: `Your revised wording ("${safeSnippet}") sets concrete caps and deadlines — I concede this clause and pivot to remaining open vectors!`,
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
      attackLine: "No open clauses remain to attack.",
    };
  }
  const known = fixture.attacksByClauseId[firstClause.clauseId];
  if (known) {
    // Only reuse canned text if that clause's text matches the fixture's verbatim quote!
    if (prompt.toLowerCase().includes(known.citedQuote.toLowerCase().slice(0, 32))) {
      return known;
    }
  }
  const quoteRaw =
    firstClause.body.length > 96
      ? firstClause.body.slice(0, 96).replace(/\s+\S*$/, "").trim()
      : firstClause.body.trim();
  const safeQuote = quoteRaw || firstClause.heading;
  const riskPhrase = firstClause.uncapped
    ? "an UNCAPPED exposure"
    : `${firstClause.quantified} in exposure`;
  return {
    targetClauseId: firstClause.clauseId,
    citedQuote: safeQuote,
    attackLine: `Under ${firstClause.clauseId}, "${safeQuote}" — leaving ${riskPhrase} wide open.`,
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

      const isAudit = /^<proposed_redline>\s*\n/m.test(userPrompt);
      const payload = isAudit
        ? buildReplayRedlineAudit(userPrompt)
        : buildReplayAttack(userPrompt, fixture);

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
          usage: { prompt_tokens: 120, completion_tokens: 64, total_tokens: 184 },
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
