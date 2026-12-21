import { randomUUID } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { resolve } from "node:path";
import { Type } from "typebox";
import type {
  OpenClawPluginApi,
  PluginHookBeforeToolCallEvent,
  PluginHookToolContext,
  PluginToolPolicyDecision,
} from "openclaw/plugin-sdk/plugin-entry";
import {
  UPL_DISCLAIMER,
  isValidFlawCategory,
  type AdversaryAttackPayload,
  type ContractClause,
  type CustomRedlineAuditPayload,
  type GameSnapshot,
} from "../core/types.ts";
import {
  BUILTIN_CONTRACTS,
  INJECTION_SAMPLE_CONTRACT,
  getBuiltinContract,
} from "../core/contracts.ts";
import {
  MAX_REBUTTALS_PER_CLAUSE,
  buildAdversaryAttackPrompt,
  buildCustomRedlineAuditPrompt,
  exportRedlinePatchMarkdown,
  extractJsonObject,
  formatCents,
  getOpenAttackTargets,
  parseContractText,
  validateCustomRedlineAudit,
  verifyAdversaryMessage,
} from "../core/clause-engine.ts";
import { extractTextFromPdfBytes } from "../core/pdf-extract.ts";
import { ClauseStore } from "../core/store.ts";
import { renderWarboardHtml } from "../ui/warboard.ts";

export const PLUGIN_ID = "clausequest";
export const TRUSTED_POLICY_ID = "clausequest-isolation-gate";
export const WARBOARD_ROUTE_PREFIX = "/plugins/clausequest";

const ADVERSARY_DENIED_TOOLS = new Set([
  "exec",
  "process",
  "read",
  "write",
  "edit",
  "apply_patch",
  "web_fetch",
  "web_search",
  "browser",
  "sessions_history",
  "sessions_send",
  "clausequest_apply_patch",
]);

const ADVOCATE_DENIED_TOOLS = new Set([
  "exec",
  "process",
  "read",
  "write",
  "edit",
  "apply_patch",
  "web_fetch",
  "web_search",
  "browser",
  "sessions_history",
  "sessions_send",
]);

export type AgentPromptRunner = (params: {
  agentId: "adversary" | "advocate";
  sessionId: string;
  prompt: string;
  gameId: string;
}) => Promise<string>;

export interface ClauseQuestPluginOptions {
  store?: ClauseStore;
  modelRunner?: AgentPromptRunner;
  mode?: "LIVE_REQUESTY" | "OFFLINE_REPLAY";
  modelId?: string;
}

export interface ClauseQuestService {
  store: ClauseStore;
  mode: "LIVE_REQUESTY" | "OFFLINE_REPLAY";
  modelId: string;
  startGame: (input: {
    contractId?: string;
    rawText?: string;
    title?: string;
    persona?: "Landlord" | "Client" | "Vendor" | "Counterparty";
    stakeCents?: number;
  }) => Promise<GameSnapshot>;
  applyStructuredPatch: (input: {
    gameId: string;
    clauseId: string;
    patchId: string;
  }) => Promise<GameSnapshot>;
  submitCustomRedline: (input: {
    gameId: string;
    clauseId: string;
    redlineText: string;
  }) => Promise<{ snapshot: GameSnapshot; auditNote: string; capped: boolean }>;
  resetGame: (gameId: string) => GameSnapshot;
  previewGroundingRail: (input: {
    gameId: string;
    candidateMessage: string;
  }) => {
    allowed: boolean;
    cancel: boolean;
    reason?: string;
    violations: string[];
  };
  evaluateToolPolicy: (
    event: PluginHookBeforeToolCallEvent,
    ctx: PluginHookToolContext,
  ) => PluginToolPolicyDecision | void;
  evaluateMessageSending: (
    content: string,
    sessionKey?: string,
    gameId?: string,
  ) => { cancel?: boolean; cancelReason?: string } | void;
}

function resolveMode(
  api: OpenClawPluginApi,
  opts?: ClauseQuestPluginOptions,
): "LIVE_REQUESTY" | "OFFLINE_REPLAY" {
  if (opts?.mode) return opts.mode;
  if (api.pluginConfig?.replayMode === true) return "OFFLINE_REPLAY";
  const cfgModel =
    (typeof api.pluginConfig?.pinModel === "string" ? api.pluginConfig.pinModel : "") ||
    api.config.agents?.defaults?.model?.primary ||
    "";
  if (cfgModel.includes("offline-replay") || cfgModel.includes("replay")) {
    return "OFFLINE_REPLAY";
  }
  return "LIVE_REQUESTY";
}

function resolveModelId(
  api: OpenClawPluginApi,
  opts?: ClauseQuestPluginOptions,
  mode?: "LIVE_REQUESTY" | "OFFLINE_REPLAY",
): string {
  if (opts?.modelId) return opts.modelId;
  if (typeof api.pluginConfig?.pinModel === "string" && api.pluginConfig.pinModel.trim()) {
    return api.pluginConfig.pinModel.trim();
  }
  const primary = api.config.agents?.defaults?.model?.primary;
  if (primary && primary.trim()) return primary.trim();
  return mode === "OFFLINE_REPLAY"
    ? "clausequest-offline-replay"
    : "requesty/requesty-free";
}

export function evaluateIsolationPolicy(
  event: PluginHookBeforeToolCallEvent,
  ctx: PluginHookToolContext,
): PluginToolPolicyDecision | void {
  const agentId = (ctx.agentId ?? "").toLowerCase();
  const sessionKey = (ctx.sessionKey ?? "").toLowerCase();
  const isAdversary =
    agentId === "adversary" || sessionKey.startsWith("agent:adversary:");
  const isAdvocate =
    agentId === "advocate" || sessionKey.startsWith("agent:advocate:");

  if (isAdversary && ADVERSARY_DENIED_TOOLS.has(event.toolName)) {
    return {
      allow: false,
      block: true,
      blockReason: `clausequest-isolation-gate: Adversary is denied tool "${event.toolName}".`,
      reason: `clausequest-isolation-gate: Adversary is denied tool "${event.toolName}".`,
    };
  }
  if (isAdvocate && ADVOCATE_DENIED_TOOLS.has(event.toolName)) {
    return {
      allow: false,
      block: true,
      blockReason: `clausequest-isolation-gate: Advocate is denied tool "${event.toolName}".`,
      reason: `clausequest-isolation-gate: Advocate is denied tool "${event.toolName}".`,
    };
  }
  return { allow: true };
}

function readHttpBody(req: IncomingMessage, maxBytes = 262_144): Promise<string> {
  return new Promise((resolveBody, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on("data", (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error(`Request body exceeded ${maxBytes} bytes.`));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolveBody(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  res.end(JSON.stringify(payload));
}

function createDefaultGatewayRunner(
  api: OpenClawPluginApi,
  modelId: string,
): AgentPromptRunner | null {
  const agentRuntime = api.runtime?.agent;
  if (!agentRuntime?.runEmbeddedAgent) {
    return null;
  }
  const slashIdx = modelId.indexOf("/");
  const provider = slashIdx > 0 ? modelId.slice(0, slashIdx) : undefined;
  const model = slashIdx > 0 ? modelId.slice(slashIdx + 1) : modelId;

  let queue: Promise<unknown> = Promise.resolve();
  const serialize = <T,>(fn: () => Promise<T>): Promise<T> => {
    const next = queue.then(fn, fn);
    queue = next.catch(() => {});
    return next;
  };

  return ({ agentId, sessionId, prompt }) =>
    serialize(async () => {
      const workspaceDir = agentRuntime.resolveAgentWorkspaceDir
        ? agentRuntime.resolveAgentWorkspaceDir(api.config, agentId)
        : resolve(api.rootDir ?? process.cwd(), "agents", agentId);
      const agentDir = agentRuntime.resolveAgentDir
        ? agentRuntime.resolveAgentDir(api.config, agentId)
        : undefined;
      // Reuse the canonical admitted agent session so OpenClaw's SQLite ownership guard passes cleanly.
      const sessionKey = `agent:${agentId}:main`;
      const result = await agentRuntime.runEmbeddedAgent!({
        runId: `cq-${sessionId}`,
        sessionId,
        sessionKey,
        agentId,
        agentDir,
        workspaceDir,
        cwd: workspaceDir,
        prompt,
        provider,
        model,
        config: api.config,
        timeoutMs: 75_000,
        disableTools: true,
        sessionPersistence: "detached",
      });
      const text = (result.payloads ?? [])
        .map((p) => p.text ?? "")
        .join("\n")
        .trim();
      if (!text) {
        throw new Error(`OpenClaw embedded agent "${agentId}" returned an empty response.`);
      }
      return text;
    });
}

export function createClauseQuestService(
  api: OpenClawPluginApi,
  opts: ClauseQuestPluginOptions = {},
): ClauseQuestService {
  const dbPath =
    typeof api.pluginConfig?.dbPath === "string" && api.pluginConfig.dbPath.trim()
      ? api.pluginConfig.dbPath.trim()
      : process.env.CLAUSEQUEST_DB_PATH || "./.openclaw-clausequest/clausequest.sqlite";

  const store = opts.store ?? new ClauseStore(dbPath);
  const mode = resolveMode(api, opts);
  const modelId = resolveModelId(api, opts, mode);
  const runner: AgentPromptRunner | null =
    opts.modelRunner ?? createDefaultGatewayRunner(api, modelId);

  async function runAdversaryAttackTurn(
    gameId: string,
    pivotedFromClauseId: string | null,
  ): Promise<void> {
    const snap = store.getGame(gameId);
    if (!snap) return;

    const openTargets = getOpenAttackTargets(snap.clauses, pivotedFromClauseId);
    if (openTargets.length === 0) {
      store.updateGameMeta(gameId, {
        status: "VICTORY",
        activeClauseId: null,
        lastPivotFromClauseId: pivotedFromClauseId,
      });
      store.appendTurn(gameId, {
        role: "referee",
        action: "VICTORY",
        targetClauseId: null,
        pivotedFromClauseId,
        message: `All ${snap.clauses.length} loopholes are SEALED! Quantified exposure is $0.00 and 0 UNCAPPED traps remain. Export your Pre-Sign Redline Patch (.md).`,
        citedQuote: null,
        flawCategory: null,
        groundingStatus: "DETERMINISTIC",
        groundingViolations: [],
      });
      return;
    }

    const preferredTarget = openTargets[0]!;
    let attackPayload: AdversaryAttackPayload | null = null;
    let groundingStatus: "VERIFIED" | "CANCELLED" | "DETERMINISTIC" = "DETERMINISTIC";
    let groundingViolations: string[] = [];
    let previousRejection: string | null = null;

    if (runner) {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          const prompt = buildAdversaryAttackPrompt(snap, {
            pivotedFromClauseId,
            previousRejection,
          });
          const raw = await runner({
            agentId: "adversary",
            sessionId: `cq-${gameId}-atk-${Date.now()}-${attempt}`,
            prompt,
            gameId,
          });
          const parsed = extractJsonObject<AdversaryAttackPayload>(raw);
          if (!parsed || !parsed.targetClauseId || !parsed.attackLine) {
            previousRejection =
              "Output was not valid JSON with targetClauseId, citedQuote, and attackLine.";
            continue;
          }
          const targetOpen = openTargets.find(
            (c) => c.clauseId.toLowerCase() === parsed.targetClauseId.toLowerCase(),
          );
          if (!targetOpen) {
            previousRejection = `Target clause "${parsed.targetClauseId}" is not an OPEN clause. Allowed: ${openTargets.map((c) => c.clauseId).join(", ")}.`;
            continue;
          }
          const grounding = verifyAdversaryMessage(parsed.attackLine, snap.clauses, {
            stakeCents: snap.stakeCents,
            requireClauseRef: true,
          });
          if (!grounding.allowed) {
            groundingViolations = grounding.violations;
            store.appendTurn(gameId, {
              role: "referee",
              action: "GUARDRAIL_CANCEL",
              targetClauseId: targetOpen.clauseId,
              pivotedFromClauseId,
              message: `Outbound grounding rail CANCELLED Adversary draft (attempt ${attempt + 1}): ${grounding.reason}`,
              citedQuote: parsed.citedQuote ?? null,
              flawCategory: null,
              groundingStatus: "CANCELLED",
              groundingViolations: grounding.violations,
            });
            previousRejection = grounding.reason ?? "Grounding verification failed.";
            continue;
          }
          attackPayload = {
            targetClauseId: targetOpen.clauseId,
            citedQuote: parsed.citedQuote || "",
            attackLine: parsed.attackLine,
          };
          groundingStatus = "VERIFIED";
          groundingViolations = [];
          break;
        } catch (err) {
          previousRejection = err instanceof Error ? err.message : String(err);
          api.logger.warn(
            `ClauseQuest adversary call failed (attempt ${attempt + 1}): ${previousRejection}`,
          );
        }
      }
    }

    if (!attackPayload) {
      const safeLine = preferredTarget.defaultAdversaryLine;
      const check = verifyAdversaryMessage(safeLine, snap.clauses, {
        stakeCents: snap.stakeCents,
      });
      attackPayload = {
        targetClauseId: preferredTarget.clauseId,
        citedQuote:
          preferredTarget.text.length > 110
            ? preferredTarget.text.slice(0, 110).trim()
            : preferredTarget.text,
        attackLine: check.allowed
          ? safeLine
          : `Under ${preferredTarget.clauseId}, ${preferredTarget.heading} leaves ${preferredTarget.uncapped ? "UNCAPPED exposure" : formatCents(preferredTarget.quantifiedCents)} open.`,
      };
      groundingStatus = "DETERMINISTIC";
    }

    const chosenClause =
      snap.clauses.find((c) => c.clauseId === attackPayload!.targetClauseId) ??
      preferredTarget;

    store.updateClause(gameId, chosenClause.clauseId, {
      attackCount: chosenClause.attackCount + 1,
    });
    store.updateGameMeta(gameId, {
      status: "ACTIVE",
      activeClauseId: chosenClause.clauseId,
      lastPivotFromClauseId: pivotedFromClauseId,
    });
    store.appendTurn(gameId, {
      role: "adversary",
      action: pivotedFromClauseId ? "PIVOT" : "ATTACK",
      targetClauseId: chosenClause.clauseId,
      pivotedFromClauseId,
      message: attackPayload.attackLine,
      citedQuote: attackPayload.citedQuote || null,
      flawCategory: null,
      groundingStatus,
      groundingViolations,
    });
  }

  async function startGame(input: {
    contractId?: string;
    rawText?: string;
    title?: string;
    persona?: "Landlord" | "Client" | "Vendor" | "Counterparty";
    stakeCents?: number;
  }): Promise<GameSnapshot> {
    const template = input.rawText?.trim()
      ? parseContractText(input.rawText, {
          title: input.title,
          persona: input.persona,
          stakeCents: input.stakeCents,
        })
      : getBuiltinContract(input.contractId ?? "apartment-lease") ??
        BUILTIN_CONTRACTS[0]!;

    const game = store.createGame(template, {
      mode,
      modelId,
    });
    await runAdversaryAttackTurn(game.gameId, null);
    const updated = store.getGame(game.gameId);
    if (!updated) throw new Error(`Failed to read game ${game.gameId}`);
    return updated;
  }

  async function applyStructuredPatch(input: {
    gameId: string;
    clauseId: string;
    patchId: string;
  }): Promise<GameSnapshot> {
    const snap = store.getGame(input.gameId);
    if (!snap) throw new Error(`Unknown gameId: ${input.gameId}`);
    const clause = snap.clauses.find((c) => c.clauseId === input.clauseId);
    if (!clause) throw new Error(`Unknown clauseId: ${input.clauseId}`);
    if (clause.status === "SEALED") {
      return snap;
    }
    const patch = clause.patchOptions.find((p) => p.id === input.patchId);
    if (!patch) throw new Error(`Unknown patchId: ${input.patchId}`);

    store.updateClause(input.gameId, clause.clauseId, {
      status: "SEALED",
      appliedRedline: patch.redlineText,
    });
    store.appendTurn(input.gameId, {
      role: "advocate",
      action: "STRUCTURED_PATCH",
      targetClauseId: clause.clauseId,
      pivotedFromClauseId: null,
      message: `Applied "${patch.label}" to seal ${clause.clauseId}. ${patch.tradeoffNote}`,
      citedQuote: patch.redlineText.slice(0, 120),
      flawCategory: null,
      groundingStatus: "DETERMINISTIC",
      groundingViolations: [],
    });

    await runAdversaryAttackTurn(input.gameId, clause.clauseId);
    const updated = store.getGame(input.gameId);
    if (!updated) throw new Error(`Failed to read game ${input.gameId}`);
    return updated;
  }

  async function submitCustomRedline(input: {
    gameId: string;
    clauseId: string;
    redlineText: string;
  }): Promise<{ snapshot: GameSnapshot; auditNote: string; capped: boolean }> {
    const trimmed = input.redlineText.trim();
    if (trimmed.length < 6) {
      throw new Error(
        "Please enter at least a short sentence describing your proposed redline.",
      );
    }
    const snap = store.getGame(input.gameId);
    if (!snap) throw new Error(`Unknown gameId: ${input.gameId}`);
    const clause = snap.clauses.find((c) => c.clauseId === input.clauseId);
    if (!clause) throw new Error(`Unknown clauseId: ${input.clauseId}`);
    if (clause.status === "SEALED") {
      return {
        snapshot: snap,
        auditNote: `${clause.clauseId} is already sealed.`,
        capped: false,
      };
    }

    store.appendTurn(input.gameId, {
      role: "player",
      action: "CUSTOM_REDLINE",
      targetClauseId: clause.clauseId,
      pivotedFromClauseId: null,
      message: trimmed,
      citedQuote: null,
      flawCategory: null,
      groundingStatus: "DETERMINISTIC",
      groundingViolations: [],
    });

    const openClauses = snap.clauses.filter((c) => c.status !== "SEALED");
    let audit: CustomRedlineAuditPayload | null = null;
    let auditGrounding: "VERIFIED" | "DETERMINISTIC" = "DETERMINISTIC";

    if (runner) {
      try {
        const prompt = buildCustomRedlineAuditPrompt(snap, clause, trimmed);
        const raw = await runner({
          agentId: "adversary",
          sessionId: `cq-${input.gameId}-audit-${Date.now()}`,
          prompt,
          gameId: input.gameId,
        });
        const parsed = extractJsonObject<CustomRedlineAuditPayload>(raw);
        if (parsed && typeof parsed.exploitFound === "boolean") {
          const checked = validateCustomRedlineAudit(
            parsed,
            clause,
            openClauses,
            trimmed,
          );
          if (checked.accepted) {
            audit = {
              exploitFound: !checked.shouldSeal,
              flawCategory: checked.normalizedFlaw,
              citedQuote: parsed.citedQuote,
              attackLine:
                checked.cappedByRebuttalLimit && checked.reason
                  ? `${checked.reason} Applied your revised wording to ${clause.clauseId}.`
                  : parsed.attackLine,
            };
            auditGrounding = "VERIFIED";
            if (checked.shouldSeal) {
              store.updateClause(input.gameId, clause.clauseId, {
                status: "SEALED",
                appliedRedline: trimmed,
                rebuttalCount:
                  clause.rebuttalCount + (checked.cappedByRebuttalLimit ? 1 : 0),
              });
              store.appendTurn(input.gameId, {
                role: "adversary",
                action: "REDLINE_SEALED",
                targetClauseId: clause.clauseId,
                pivotedFromClauseId: null,
                message: audit.attackLine,
                citedQuote: audit.citedQuote || null,
                flawCategory: null,
                groundingStatus: auditGrounding,
                groundingViolations: [],
              });
              await runAdversaryAttackTurn(input.gameId, clause.clauseId);
              const after = store.getGame(input.gameId)!;
              return {
                snapshot: after,
                auditNote: audit.attackLine,
                capped: checked.cappedByRebuttalLimit,
              };
            }

            store.updateClause(input.gameId, clause.clauseId, {
              status: "AT_RISK",
              rebuttalCount: clause.rebuttalCount + 1,
            });
            store.updateGameMeta(input.gameId, {
              activeClauseId: clause.clauseId,
            });
            store.appendTurn(input.gameId, {
              role: "adversary",
              action: "REDLINE_EXPLOIT",
              targetClauseId: clause.clauseId,
              pivotedFromClauseId: null,
              message: audit.attackLine,
              citedQuote: audit.citedQuote || null,
              flawCategory: audit.flawCategory,
              groundingStatus: auditGrounding,
              groundingViolations: [],
            });
            const after = store.getGame(input.gameId)!;
            return {
              snapshot: after,
              auditNote: audit.attackLine,
              capped: false,
            };
          } else {
            store.appendTurn(input.gameId, {
              role: "referee",
              action: "GUARDRAIL_CANCEL",
              targetClauseId: clause.clauseId,
              pivotedFromClauseId: null,
              message: `Adversary custom-redline exploit rejected by Referee: ${checked.reason}`,
              citedQuote: parsed.citedQuote ?? null,
              flawCategory: parsed.flawCategory ?? null,
              groundingStatus: "CANCELLED",
              groundingViolations: [checked.reason ?? "INVALID_AUDIT"],
            });
          }
        }
      } catch (err) {
        api.logger.warn(
          `ClauseQuest custom-redline audit error: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    }

    const capReached = clause.rebuttalCount >= MAX_REBUTTALS_PER_CLAUSE;
    const msg = runner
      ? `Adversary could not prove a grounded verbatim flaw in your custom wording — sealing ${clause.clauseId} and pivoting to remaining open traps.`
      : `Live Adversary model is not connected; sealing ${clause.clauseId} with your custom redline (use npm run demo:offline or Requesty for live rebuttal audits).`;
    store.updateClause(input.gameId, clause.clauseId, {
      status: "SEALED",
      appliedRedline: trimmed,
    });
    store.appendTurn(input.gameId, {
      role: "referee",
      action: "REDLINE_SEALED",
      targetClauseId: clause.clauseId,
      pivotedFromClauseId: null,
      message: msg,
      citedQuote: trimmed.slice(0, 100),
      flawCategory: null,
      groundingStatus: "DETERMINISTIC",
      groundingViolations: [],
    });
    await runAdversaryAttackTurn(input.gameId, clause.clauseId);
    const after = store.getGame(input.gameId)!;
    return {
      snapshot: after,
      auditNote: msg,
      capped: capReached,
    };
  }

  function previewGroundingRail(input: {
    gameId: string;
    candidateMessage: string;
  }) {
    const snap = store.getGame(input.gameId);
    if (!snap) {
      return {
        allowed: false,
        cancel: true,
        reason: `Unknown gameId: ${input.gameId}`,
        violations: ["UNKNOWN_GAME"],
      };
    }
    return verifyAdversaryMessage(input.candidateMessage, snap.clauses, {
      stakeCents: snap.stakeCents,
    });
  }

  function evaluateMessageSending(
    content: string,
    sessionKey?: string,
    gameId?: string,
  ): { cancel?: boolean; cancelReason?: string } | void {
    if (!sessionKey || !sessionKey.toLowerCase().startsWith("agent:adversary:")) {
      return;
    }
    const targetGame = gameId ? store.getGame(gameId) : store.getLatestGame();
    if (!targetGame) {
      return {
        cancel: true,
        cancelReason:
          "clausequest message_sending: No active contract loaded to ground Adversary message.",
      };
    }
    const check = verifyAdversaryMessage(content, targetGame.clauses, {
      stakeCents: targetGame.stakeCents,
    });
    if (!check.allowed) {
      return {
        cancel: true,
        cancelReason: `clausequest message_sending blocked ungrounded claim: ${check.reason}`,
      };
    }
  }

  return {
    store,
    mode,
    modelId,
    startGame,
    applyStructuredPatch,
    submitCustomRedline,
    resetGame: (gameId) => store.resetGame(gameId),
    previewGroundingRail,
    evaluateToolPolicy: evaluateIsolationPolicy,
    evaluateMessageSending,
  };
}

export function createWarboardHttpHandler(service: ClauseQuestService) {
  return async (req: IncomingMessage, res: ServerResponse): Promise<boolean> => {
    const reqUrl = new URL(req.url ?? "/", "http://127.0.0.1");
    const rawPath = reqUrl.pathname;
    if (!rawPath.startsWith(WARBOARD_ROUTE_PREFIX)) {
      return false;
    }
    const subPath = rawPath.slice(WARBOARD_ROUTE_PREFIX.length) || "/";

    try {
      if (req.method === "GET" && (subPath === "/" || subPath === "")) {
        const html = renderWarboardHtml({
          mode: service.mode,
          modelId: service.modelId,
          contracts: BUILTIN_CONTRACTS.map((c) => ({
            id: c.id,
            title: c.title,
            persona: c.persona,
            subtitle: c.subtitle,
            stakeLabel: c.stakeLabel,
            stakeFormatted: formatCents(c.stakeCents),
          })),
          injectionSample: INJECTION_SAMPLE_CONTRACT,
        });
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-store",
          "x-content-type-options": "nosniff",
          "x-frame-options": "DENY",
        });
        res.end(html);
        return true;
      }

      if (req.method === "GET" && subPath === "/api/contracts") {
        sendJson(res, 200, {
          mode: service.mode,
          modelId: service.modelId,
          disclaimer: UPL_DISCLAIMER,
          contracts: BUILTIN_CONTRACTS.map((c) => ({
            id: c.id,
            title: c.title,
            persona: c.persona,
            subtitle: c.subtitle,
            stakeLabel: c.stakeLabel,
            stakeCents: c.stakeCents,
            stakeFormatted: formatCents(c.stakeCents),
            clauseCount: c.clauses.length,
          })),
        });
        return true;
      }

      if (req.method === "GET" && subPath === "/api/state") {
        const gameId = reqUrl.searchParams.get("gameId");
        const snapshot = gameId
          ? service.store.getGame(gameId)
          : service.store.getLatestGame();
        if (!snapshot) {
          sendJson(res, 404, {
            error: "No active game found. Start a boss fight first.",
          });
          return true;
        }
        sendJson(res, 200, snapshot);
        return true;
      }

      if (req.method === "POST" && subPath === "/api/upload-pdf") {
        // Allow up to 12 MB JSON payload for an 8 MB binary PDF encoded as base64.
        const body = JSON.parse(await readHttpBody(req, 12 * 1024 * 1024)) as {
          fileName?: string;
          base64Data?: string;
          title?: string;
          persona?: "Landlord" | "Client" | "Vendor" | "Counterparty";
          stakeCents?: number;
        };
        if (!body.base64Data || typeof body.base64Data !== "string") {
          sendJson(res, 400, { error: "Missing PDF file data (base64Data)." });
          return true;
        }
        const cleanedBase64 = body.base64Data.replace(/^data:application\/pdf;base64,/i, "");
        const pdfBytes = new Uint8Array(Buffer.from(cleanedBase64, "base64"));
        const extracted = await extractTextFromPdfBytes(pdfBytes);
        const defaultTitle = (body.fileName ?? "Uploaded Contract.pdf")
          .replace(/\.pdf$/i, "")
          .replace(/[_-]+/g, " ")
          .trim() || "Uploaded Contract";
        const snapshot = await service.startGame({
          rawText: extracted.text,
          title: body.title?.trim() || defaultTitle,
          persona: body.persona,
          stakeCents: body.stakeCents,
        });
        sendJson(res, 200, {
          ...snapshot,
          extraction: {
            fileName: body.fileName ?? "contract.pdf",
            pageCount: extracted.pageCount,
            charCount: extracted.charCount,
            truncatedPages: extracted.truncatedPages,
            totalClauses: snapshot.clauses.length,
            seriousCount: snapshot.risk.seriousCount,
            watchCount: snapshot.risk.watchCount,
            lowCount: snapshot.risk.lowCount,
          },
        });
        return true;
      }

      if (req.method === "POST" && subPath === "/api/start") {
        const body = JSON.parse(await readHttpBody(req)) as {
          contractId?: string;
          rawText?: string;
          title?: string;
          persona?: "Landlord" | "Client" | "Vendor" | "Counterparty";
          stakeCents?: number;
        };
        const snapshot = await service.startGame(body);
        sendJson(res, 200, snapshot);
        return true;
      }

      if (req.method === "POST" && subPath === "/api/patch") {
        const body = JSON.parse(await readHttpBody(req)) as {
          gameId: string;
          clauseId: string;
          patchId: string;
        };
        const snapshot = await service.applyStructuredPatch(body);
        sendJson(res, 200, snapshot);
        return true;
      }

      if (req.method === "POST" && subPath === "/api/redline") {
        const body = JSON.parse(await readHttpBody(req)) as {
          gameId: string;
          clauseId: string;
          redlineText: string;
        };
        const result = await service.submitCustomRedline(body);
        sendJson(res, 200, result);
        return true;
      }

      if (req.method === "POST" && subPath === "/api/reset") {
        const body = JSON.parse(await readHttpBody(req)) as { gameId: string };
        const snapshot = service.resetGame(body.gameId);
        sendJson(res, 200, snapshot);
        return true;
      }

      if (req.method === "POST" && subPath === "/api/verify-preview") {
        const body = JSON.parse(await readHttpBody(req)) as {
          gameId: string;
          candidateMessage: string;
        };
        const result = service.previewGroundingRail(body);
        sendJson(res, 200, result);
        return true;
      }

      if (req.method === "GET" && subPath === "/api/export") {
        const gameId = reqUrl.searchParams.get("gameId");
        const snapshot = gameId
          ? service.store.getGame(gameId)
          : service.store.getLatestGame();
        if (!snapshot) {
          sendJson(res, 404, { error: "Game not found." });
          return true;
        }
        const md = exportRedlinePatchMarkdown(snapshot);
        res.writeHead(200, {
          "content-type": "text/markdown; charset=utf-8",
          "content-disposition": `attachment; filename="clausequest-${snapshot.contractId}-redline-patch.md"`,
          "cache-control": "no-store",
        });
        res.end(md);
        return true;
      }

      sendJson(res, 404, { error: `Unknown ClauseQuest route: ${subPath}` });
      return true;
    } catch (err) {
      sendJson(res, 400, {
        error: err instanceof Error ? err.message : String(err),
      });
      return true;
    }
  };
}

export function registerClauseQuestPlugin(
  api: OpenClawPluginApi,
  opts: ClauseQuestPluginOptions = {},
): ClauseQuestService {
  const service = createClauseQuestService(api, opts);

  api.registerTrustedToolPolicy({
    id: TRUSTED_POLICY_ID,
    description:
      "Enforces strict separation between Adversary and Advocate agents and blocks FS/shell/web/history tools.",
    evaluate: (event, ctx) => service.evaluateToolPolicy(event, ctx),
  });

  api.on("message_sending", (event, ctx) => {
    const gameId =
      typeof event.metadata?.gameId === "string"
        ? event.metadata.gameId
        : undefined;
    return service.evaluateMessageSending(event.content, ctx.sessionKey, gameId);
  });

  api.registerTool({
    name: "clausequest_get_clause",
    label: "ClauseQuest Get Clause",
    description:
      "Inspect a single contract clause, risk amount, status, and linked chain targets.",
    parameters: Type.Object({
      gameId: Type.String(),
      clauseId: Type.String(),
    }),
    async execute(_id, params) {
      const snap = service.store.getGame(String(params.gameId));
      const clause = snap?.clauses.find(
        (c) => c.clauseId === String(params.clauseId),
      );
      const details = clause ?? { error: "Clause not found." };
      return {
        content: [{ type: "text", text: JSON.stringify(details, null, 2) }],
        details,
      };
    },
  });

  api.registerTool({
    name: "clausequest_list_open_vectors",
    label: "ClauseQuest List Open Vectors",
    description:
      "List ONLY OPEN and AT_RISK contract clauses (SEALED clauses are excluded from Adversary ammo).",
    parameters: Type.Object({
      gameId: Type.String(),
      lastSealedClauseId: Type.Optional(Type.String()),
    }),
    async execute(_id, params) {
      const snap = service.store.getGame(String(params.gameId));
      if (!snap) {
        return {
          content: [
            { type: "text", text: JSON.stringify({ error: "Game not found." }) },
          ],
          details: { error: "Game not found." },
        };
      }
      const open = getOpenAttackTargets(
        snap.clauses,
        typeof params.lastSealedClauseId === "string"
          ? params.lastSealedClauseId
          : snap.lastPivotFromClauseId,
      );
      const details = {
        gameId: snap.gameId,
        openCount: open.length,
        risk: snap.risk,
        openClauses: open.map((c: ContractClause) => ({
          clauseId: c.clauseId,
          heading: c.heading,
          vectorType: c.vectorType,
          status: c.status,
          quantifiedFormatted: formatCents(c.quantifiedCents),
          uncapped: c.uncapped,
          chainsTo: c.chainsTo,
        })),
      };
      return {
        content: [{ type: "text", text: JSON.stringify(details, null, 2) }],
        details,
      };
    },
  });

  api.registerTool({
    name: "clausequest_verify_citation",
    label: "ClauseQuest Verify Citation",
    description:
      "Deterministically verify clause IDs, exact $ amounts, verbatim quotes, and negations.",
    parameters: Type.Object({
      gameId: Type.String(),
      candidateMessage: Type.String(),
    }),
    async execute(_id, params) {
      const check = service.previewGroundingRail({
        gameId: String(params.gameId),
        candidateMessage: String(params.candidateMessage),
      });
      return {
        content: [{ type: "text", text: JSON.stringify(check, null, 2) }],
        details: check,
      };
    },
  });

  api.registerTool({
    name: "clausequest_apply_patch",
    label: "ClauseQuest Apply Patch",
    description:
      "Apply a structured Advocate patch to deterministically seal a clause (denied to Adversary).",
    parameters: Type.Object({
      gameId: Type.String(),
      clauseId: Type.String(),
      patchId: Type.String(),
    }),
    async execute(_id, params) {
      const updated = await service.applyStructuredPatch({
        gameId: String(params.gameId),
        clauseId: String(params.clauseId),
        patchId: String(params.patchId),
      });
      const details = {
        gameId: updated.gameId,
        status: updated.status,
        activeClauseId: updated.activeClauseId,
        lastPivotFromClauseId: updated.lastPivotFromClauseId,
        risk: updated.risk,
      };
      return {
        content: [{ type: "text", text: JSON.stringify(details, null, 2) }],
        details,
      };
    },
  });

  api.registerTool({
    name: "clausequest_audit_redline",
    label: "ClauseQuest Audit Redline",
    description:
      "Validate an Adversary exploit verdict on a custom user redline (bounded to 4 flaw categories and 1 rebuttal).",
    parameters: Type.Object({
      gameId: Type.String(),
      clauseId: Type.String(),
      proposedRedline: Type.String(),
      exploitFound: Type.Boolean(),
      flawCategory: Type.Optional(Type.String()),
      citedQuote: Type.String(),
      attackLine: Type.String(),
    }),
    async execute(_id, params) {
      const snap = service.store.getGame(String(params.gameId));
      const clause = snap?.clauses.find(
        (c) => c.clauseId === String(params.clauseId),
      );
      if (!snap || !clause) {
        const err = { accepted: false, reason: "Game or clause not found." };
        return {
          content: [{ type: "text", text: JSON.stringify(err) }],
          details: err,
        };
      }
      const flawRaw =
        typeof params.flawCategory === "string" ? params.flawCategory : null;
      const checked = validateCustomRedlineAudit(
        {
          exploitFound: Boolean(params.exploitFound),
          flawCategory:
            flawRaw && isValidFlawCategory(flawRaw)
              ? flawRaw
              : (flawRaw as CustomRedlineAuditPayload["flawCategory"]),
          citedQuote: String(params.citedQuote),
          attackLine: String(params.attackLine),
        },
        clause,
        snap.clauses.filter((c) => c.status !== "SEALED"),
        String(params.proposedRedline),
      );
      return {
        content: [{ type: "text", text: JSON.stringify(checked, null, 2) }],
        details: checked,
      };
    },
  });

  api.registerHttpRoute({
    path: WARBOARD_ROUTE_PREFIX,
    auth: "gateway",
    match: "prefix",
    replaceExisting: true,
    handler: createWarboardHttpHandler(service),
  });

  if (api.registerGatewayMethod) {
    api.registerGatewayMethod(
      "clausequest.state",
      (ctx) => {
        const gameId =
          typeof ctx.params?.gameId === "string" ? ctx.params.gameId : null;
        const snapshot = gameId
          ? service.store.getGame(gameId)
          : service.store.getLatestGame();
        ctx.respond(true, {
          mode: service.mode,
          modelId: service.modelId,
          game: snapshot,
          disclaimer: UPL_DISCLAIMER,
        });
      },
      { scope: "operator.read", profileAccess: "required" },
    );
  }

  api.logger.info(
    `ClauseQuest plugin registered (mode=${service.mode}, model=${service.modelId}, route=${WARBOARD_ROUTE_PREFIX}, session=${randomUUID().slice(0, 8)})`,
  );
  return service;
}
