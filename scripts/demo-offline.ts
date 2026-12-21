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
  console.log("  ClauseQuest v3 — OFFLINE REPLAY MODE (No API Key Required)  ");
  console.log("==============================================================");
  console.log(`  Warboard URL   : ${url}`);
  console.log(`  Replay Server  : ${replay.url}`);
  console.log(`  SQLite Store   : ${dbPath}`);
  console.log("  Disclaimer     : Educational contract-clause simulation only");
  console.log("==============================================================");
  console.log("");

  if (smokeOnly) {
    const startRes = await fetch(`${url}/api/start`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ contractId: "apartment-lease" }),
    });
    const started = (await startRes.json()) as {
      gameId: string;
      activeClauseId: string;
      risk: { quantifiedExposureFormatted: string; uncappedTrapsCount: number };
    };
    const patchRes = await fetch(`${url}/api/patch`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        gameId: started.gameId,
        clauseId: "§14.2",
        patchId: "lease-14-2-full",
      }),
    });
    const pivoted = (await patchRes.json()) as {
      activeClauseId: string;
      lastPivotFromClauseId: string;
      risk: { quantifiedExposureFormatted: string; uncappedTrapsCount: number };
    };
    console.log(
      `[smoke] Turn 1 active=${started.activeClauseId} (${started.risk.quantifiedExposureFormatted}, ${started.risk.uncappedTrapsCount} UNCAPPED) -> Patch §14.2 -> PIVOT ${pivoted.lastPivotFromClauseId} -> ${pivoted.activeClauseId} (${pivoted.risk.quantifiedExposureFormatted}, ${pivoted.risk.uncappedTrapsCount} UNCAPPED) | replayCalls=${replay.requestsCount()}`,
    );
    await new Promise<void>((r) => server.close(() => r()));
    await replay.close();
    store.close();
    if (pivoted.activeClauseId !== "§19.4") {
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
