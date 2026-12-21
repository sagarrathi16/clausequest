#!/usr/bin/env node
/**
 * Keyless offline replay runner (`npm run demo:offline`).
 * Starts a local 127.0.0.1 OpenAI-compatible replay server and serves the real
 * ClauseQuest plugin HTTP handler, SQLite WAL store, isolation policy, and
 * outbound grounding rail with REQUESTY_API_KEY unset (OFFLINE REPLAY MODE).
 */
import { createServer } from "node:http";
import { resolve } from "node:path";
import type { OpenClawPluginApi } from "openclaw/plugin-sdk/plugin-entry";
import { ClauseStore } from "../src/core/store.ts";
import { startOfflineReplayServer } from "../src/core/replay-server.ts";
import {
  WARBOARD_ROUTE_PREFIX,
  createWarboardHttpHandler,
  registerClauseQuestPlugin,
} from "../src/plugin/register.ts";

const smokeOnly = process.argv.includes("--smoke");
const port = Number(process.env.CLAUSEQUEST_PORT ?? (smokeOnly ? 0 : 18799));

async function main(): Promise<void> {
  const replay = await startOfflineReplayServer();
  const dbPath = resolve(
    process.cwd(),
    smokeOnly ? ".openclaw-clausequest/smoke.sqlite" : ".openclaw-clausequest/offline-demo.sqlite",
  );
  const store = new ClauseStore(dbPath);

  const mockApi: OpenClawPluginApi = {
    id: "clausequest",
    name: "ClauseQuest",
    version: "0.1.0",
    source: "offline-demo",
    rootDir: process.cwd(),
    registrationMode: "full",
    config: {
      agents: {
        defaults: { model: { primary: "clausequest-offline-replay" } },
      },
    },
    pluginConfig: {
      dbPath,
      replayMode: true,
      pinModel: "clausequest-offline-replay",
    },
    logger: {
      info: (msg) => console.log(`[clausequest] ${msg}`),
      warn: (msg) => console.warn(`[clausequest] WARN ${msg}`),
      error: (msg) => console.error(`[clausequest] ERROR ${msg}`),
    },
    registerTool: () => {},
    registerHttpRoute: () => {},
    registerTrustedToolPolicy: () => {},
    on: () => {},
  };

  const service = registerClauseQuestPlugin(mockApi, {
    store,
    mode: "OFFLINE_REPLAY",
    modelId: "clausequest-offline-replay",
    modelRunner: async ({ prompt }) => {
      const res = await fetch(`${replay.url}/chat/completions`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          model: "clausequest-offline-replay",
          messages: [{ role: "user", content: prompt }],
        }),
      });
      if (!res.ok) {
        throw new Error(`Replay server error HTTP ${res.status}`);
      }
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      return data.choices?.[0]?.message?.content ?? "";
    },
  });

  const handler = createWarboardHttpHandler(service);
  const server = createServer(async (req, res) => {
    if (req.url === "/" || req.url === "/favicon.ico") {
      if (req.url === "/") {
        res.writeHead(302, { location: WARBOARD_ROUTE_PREFIX });
        res.end();
        return;
      }
      res.writeHead(204);
      res.end();
      return;
    }
    const handled = await handler(req, res);
    if (!handled) {
      res.writeHead(404, { "content-type": "text/plain" });
      res.end(`Open ${WARBOARD_ROUTE_PREFIX}`);
    }
  });

  await new Promise<void>((resolveListen, rejectListen) => {
    server.once("error", rejectListen);
    server.listen(port, "127.0.0.1", () => resolveListen());
  });

  const addr = server.address();
  const actualPort = typeof addr === "object" && addr ? addr.port : port;
  const url = `http://127.0.0.1:${actualPort}${WARBOARD_ROUTE_PREFIX}`;
  console.log("");
  console.log("==============================================================");
  console.log("  ClauseQuest v4 — OFFLINE REPLAY MODE (No API Key Required)  ");
  console.log("==============================================================");
  console.log(`  Warboard URL   : ${url}`);
  console.log(`  Replay Server  : ${replay.url}`);
  console.log(`  SQLite Store   : ${dbPath}`);
  console.log("  Disclaimer     : Educational contract-clause simulation only");
  console.log("==============================================================");
  console.log("");

  if (smokeOnly) {
    // 0. Check rendered HTML has zero emojis and valid structure.
    const pageHtml = await (await fetch(url)).text();
    const emojiRe = /[\p{Extended_Pictographic}]/gu;
    const foundEmojis = pageHtml.match(emojiRe) ?? [];
    if (foundEmojis.length > 0) {
      throw new Error(`UI contains unexpected emojis: ${foundEmojis.join(", ")}`);
    }

    // 1. Start Apartment Lease -> Turn 1 starts on §22 (independent first!).
    const startRes = await fetch(`${url}/api/start`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ contractId: "apartment-lease" }),
    });
    const started = (await startRes.json()) as {
      gameId: string;
      activeClauseId: string;
      debateOrderClauseIds: string[];
      risk: { quantifiedExposureFormatted: string; uncappedTrapsCount: number };
    };
    if (started.activeClauseId !== "§22") {
      throw new Error(`Expected §22 first (dependency order), got ${started.activeClauseId}`);
    }

    // 2. Debate argument on §22 -> player turn #1 visible, reply #R2 linked, agreement untouched.
    const debateRes = await fetch(`${url}/api/debate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        gameId: started.gameId,
        clauseId: "§22",
        message: "A 60-day certified-mail rollover with a $1,150 penalty feels unfair.",
      }),
    });
    const debated = (await debateRes.json()) as {
      snapshot: {
        clauses: Array<{ clauseId: string; status: string; appliedRedline: string | null }>;
        turns: Array<{ id: number; displayLabel: string | null; replyToTurnId: number | null; action: string; channel: string }>;
      };
    };
    const playerTurn = debated.snapshot.turns.find((t) => t.action === "DEBATE_ARGUMENT");
    const replyTurn = debated.snapshot.turns.find((t) => t.action === "DEBATE_REPLY");
    const c22AfterDebate = debated.snapshot.clauses.find((c) => c.clauseId === "§22")!;
    if (!playerTurn || !replyTurn || replyTurn.replyToTurnId !== playerTurn.id) {
      throw new Error("Debate thread linkage missing between player argument and counterparty reply.");
    }
    if (c22AfterDebate.status !== "OPEN" || c22AfterDebate.appliedRedline !== null) {
      throw new Error("Debate argument must NEVER mutate the agreement.");
    }

    // 3. On-demand Ask Advocate (private coaching) -> stages draftRedline, never mutates appliedRedline.
    const coachRes = await fetch(`${url}/api/coach`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ gameId: started.gameId, clauseId: "§22", mode: "coach" }),
    });
    const coached = (await coachRes.json()) as {
      coachTurn: { channel: string; metadata?: { draftClauseText?: string } };
      snapshot: { clauses: Array<{ clauseId: string; draftRedline: string | null; appliedRedline: string | null }> };
    };
    const c22AfterCoach = coached.snapshot.clauses.find((c) => c.clauseId === "§22")!;
    if (coached.coachTurn.channel !== "private_coach" || !c22AfterCoach.draftRedline || c22AfterCoach.appliedRedline !== null) {
      throw new Error("Ask Advocate must stay private and stage draftRedline without editing appliedRedline.");
    }

    // 4. Vague formal proposal -> Adversary finds a gap; agreement remains UNCHANGED.
    const vagueRes = await fetch(`${url}/api/redline`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        gameId: started.gameId,
        clauseId: "§22",
        redlineText: "Renewal terms should be handled reasonably and fairly for both sides.",
      }),
    });
    const vagueOut = (await vagueRes.json()) as {
      agreed: boolean;
      snapshot: { clauses: Array<{ clauseId: string; status: string; appliedRedline: string | null }> };
    };
    const c22AfterVague = vagueOut.snapshot.clauses.find((c) => c.clauseId === "§22")!;
    if (vagueOut.agreed || c22AfterVague.status !== "AT_RISK" || c22AfterVague.appliedRedline !== null) {
      throw new Error("Vague proposal must be rejected with agreement untouched.");
    }

    // 5. Propose Advocate's formal draft -> Adversary explicitly agrees -> Advocate edits agreement -> switches to §19.4!
    const agreeRes = await fetch(`${url}/api/redline`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        gameId: started.gameId,
        clauseId: "§22",
        redlineText: coached.coachTurn.metadata!.draftClauseText!,
        proposalSource: "advocate_draft",
      }),
    });
    const agreedOut = (await agreeRes.json()) as {
      agreed: boolean;
      snapshot: {
        activeClauseId: string;
        lastPivotFromClauseId: string;
        clauses: Array<{ clauseId: string; status: string; appliedRedline: string | null }>;
        risk: { quantifiedExposureFormatted: string; uncappedTrapsCount: number };
      };
    };
    const c22Final = agreedOut.snapshot.clauses.find((c) => c.clauseId === "§22")!;
    if (!agreedOut.agreed || c22Final.status !== "SEALED" || c22Final.appliedRedline !== coached.coachTurn.metadata!.draftClauseText!) {
      throw new Error("Agreed formal draft did not update appliedRedline cleanly.");
    }

    console.log(
      `[smoke] Order=${started.debateOrderClauseIds.join("->")} | Turn1=${started.activeClauseId} (${started.risk.quantifiedExposureFormatted}, ${started.risk.uncappedTrapsCount} uncapped) | Debate ${playerTurn.displayLabel}<->${replyTurn.displayLabel} | Coach staged | Vague rejected | Draft agreed -> ${agreedOut.snapshot.lastPivotFromClauseId}->${agreedOut.snapshot.activeClauseId} (${agreedOut.snapshot.risk.quantifiedExposureFormatted}, ${agreedOut.snapshot.risk.uncappedTrapsCount} uncapped) | emojis=0 | replayCalls=${replay.requestsCount()}`,
    );
    await new Promise<void>((r) => server.close(() => r()));
    await replay.close();
    store.close();
    if (agreedOut.snapshot.activeClauseId !== "§19.4") {
      process.exitCode = 1;
    }
    return;
  }

  const shutdown = async () => {
    server.close();
    await replay.close();
    store.close();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
