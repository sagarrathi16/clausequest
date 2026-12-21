#!/usr/bin/env node
/**
 * Live Requesty runner (`npm run demo:live`) for real-API demos & video recording.
 * Reads REQUESTY_API_KEY from process.env, .env, ~/.openclaw-clausequest/.env, or ~/.openclaw/.env
 * (never prints the key!). Runs strictly serialized (1 request at a time) for Requesty free tier.
 */
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { homedir } from "node:os";
import { resolve } from "node:path";
import type { OpenClawPluginApi } from "openclaw/plugin-sdk/plugin-entry";
import { ClauseStore } from "../src/core/store.ts";
import {
  WARBOARD_ROUTE_PREFIX,
  createWarboardHttpHandler,
  registerClauseQuestPlugin,
} from "../src/plugin/register.ts";

const port = Number(process.env.CLAUSEQUEST_PORT ?? 18799);
const model = (process.env.CLAUSEQUEST_MODEL ?? "requesty/requesty-free").replace(/^requesty\//, "");

function loadRequestyKey(): string {
  if (process.env.REQUESTY_API_KEY?.trim()) return process.env.REQUESTY_API_KEY.trim();
  for (const p of [
    resolve(process.cwd(), ".env"),
    resolve(homedir(), ".openclaw-clausequest", ".env"),
    resolve(homedir(), ".openclaw", ".env"),
  ]) {
    if (!existsSync(p)) continue;
    for (const line of readFileSync(p, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*REQUESTY_API_KEY\s*=\s*(.+?)\s*$/);
      if (m?.[1]) return m[1].replace(/^["']|["']$/g, "");
    }
  }
  return "";
}

async function main(): Promise<void> {
  const apiKey = loadRequestyKey();
  if (!apiKey) {
    console.error("REQUESTY_API_KEY not found in env or .env. Use `npm run demo:offline` for keyless replay.");
    process.exit(1);
  }

  // Strictly serialize calls so Requesty's $0 free-tier concurrency limit (1) never collides.
  let queue: Promise<unknown> = Promise.resolve();
  const runSerialized = <T,>(fn: () => Promise<T>): Promise<T> => {
    const next = queue.then(fn, fn);
    queue = next.catch(() => {});
    return next;
  };

  const dbPath = resolve(process.cwd(), ".openclaw-clausequest/live-demo.sqlite");
  const store = new ClauseStore(dbPath);
  const mockApi: OpenClawPluginApi = {
    id: "clausequest",
    name: "ClauseQuest",
    version: "0.1.0",
    source: "live-demo",
    rootDir: process.cwd(),
    registrationMode: "full",
    config: {
      agents: { defaults: { model: { primary: `requesty/${model}` } } },
    },
    pluginConfig: { dbPath, replayMode: false, pinModel: `requesty/${model}` },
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
    mode: "LIVE_REQUESTY",
    modelId: `requesty/${model}`,
    modelRunner: ({ prompt }) =>
      runSerialized(async () => {
        const res = await fetch("https://router.requesty.ai/v1/chat/completions", {
          method: "POST",
          signal: AbortSignal.timeout(75_000),
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${apiKey}`,
            "HTTP-Referer": "https://openclaw.ai",
            "X-Title": "ClauseQuest Live",
          },
          body: JSON.stringify({
            model,
            temperature: 0.2,
            messages: [{ role: "user", content: prompt }],
          }),
        });
        if (!res.ok) {
          throw new Error(`Requesty HTTP ${res.status}: ${(await res.text()).slice(0, 180)}`);
        }
        const data = (await res.json()) as {
          model?: string;
          choices?: Array<{ message?: { content?: string } }>;
        };
        if (data.model) console.log(`[requesty] served by ${data.model}`);
        return data.choices?.[0]?.message?.content ?? "";
      }),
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

  console.log("");
  console.log(`ClauseQuest LIVE Requesty (${model}): http://127.0.0.1:${port}${WARBOARD_ROUTE_PREFIX}`);
  console.log("");

  const shutdown = () => {
    server.close();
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
