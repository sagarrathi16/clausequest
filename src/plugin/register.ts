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
  type AdversaryDebatePayload,
  type AdvocateDraftPayload,
  type CoachSuggestionPayload,
  type ContractClause,
  type CustomRedlineAuditPayload,
  type GameSnapshot,
  type TurnRecord,
} from "../core/types.ts";
import {
  BUILTIN_CONTRACTS,
  INJECTION_SAMPLE_CONTRACT,
  getBuiltinContract,
} from "../core/contracts.ts";
import {
  MAX_DEBATE_TURNS_NUDGE,
  buildAdversaryAttackPrompt,
  buildAdversaryDebatePrompt,
  buildAdvocateCoachPrompt,
  buildAdvocateDraftPrompt,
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
  "clausequest_draft_clause",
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
  sendDebateMessage: (input: {
    gameId: string;
    clauseId: string;
    message: string;
    sourceLabel?: string;
  }) => Promise<{ snapshot: GameSnapshot; reachedDebateNudge: boolean }>;
  askAdvocate: (input: {
    gameId: string;
    clauseId: string;
    mode?: "coach" | "draft";
    focusNote?: string;
  }) => Promise<{ snapshot: GameSnapshot; coachTurn: TurnRecord }>;
  submitClauseProposal: (input: {
    gameId: string;
    clauseId: string;
    formalText: string;
    proposalSource?: "player" | "advocate_draft" | "advocate_preset";
    presetLabel?: string;
  }) => Promise<{
    snapshot: GameSnapshot;
    agreed: boolean;
    auditNote: string;
  }>;
  applyStructuredPatch: (input: {
    gameId: string;
    clauseId: string;
    patchId: string;
  }) => Promise<GameSnapshot>;
  submitCustomRedline: (input: {
    gameId: string;
    clauseId: string;
    redlineText: string;
    proposalSource?: "player" | "advocate_draft";
  }) => Promise<{
    snapshot: GameSnapshot;
    auditNote: string;
    capped: boolean;
    agreed: boolean;
  }>;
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

function nextPlayerLabel(turns: TurnRecord[]): string {
  const count = turns.filter((t) => t.displayLabel && /^#\d+$/.test(t.displayLabel)).length;
  return `#${count + 1}`;
}

function nextAdversaryLabel(turns: TurnRecord[]): string {
  const count = turns.filter((t) => t.displayLabel && /^#R\d+$/.test(t.displayLabel)).length;
  return `#R${count + 1}`;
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
    replyToTurnId: number | null = null,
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
        channel: "system",
        role: "referee",
        action: "VICTORY",
        displayLabel: null,
        replyToTurnId,
        targetClauseId: null,
        pivotedFromClauseId,
        message: `All ${snap.clauses.length} clauses agreed. Quantified exposure is $0.00 and 0 uncapped traps remain. Open Updated to review and download your agreement.`,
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
            turns: snap.turns,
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
              channel: "public",
              role: "referee",
              action: "GUARDRAIL_CANCEL",
              displayLabel: null,
              replyToTurnId,
              targetClauseId: targetOpen.clauseId,
              pivotedFromClauseId,
              message: `Outbound grounding rail blocked an ungrounded draft (attempt ${attempt + 1}): ${grounding.reason}`,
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
          : `Under ${preferredTarget.clauseId}, ${preferredTarget.heading} leaves ${preferredTarget.uncapped ? "uncapped exposure" : formatCents(preferredTarget.quantifiedCents)} open.`,
      };
      groundingStatus = "DETERMINISTIC";
    }

    const chosenClause =
      snap.clauses.find((c) => c.clauseId === attackPayload!.targetClauseId) ??
      preferredTarget;
    const latestSnap = store.getGame(gameId)!;

    store.updateClause(gameId, chosenClause.clauseId, {
      attackCount: chosenClause.attackCount + 1,
    });
    store.updateGameMeta(gameId, {
      status: "ACTIVE",
      activeClauseId: chosenClause.clauseId,
      lastPivotFromClauseId: pivotedFromClauseId,
    });
    store.appendTurn(gameId, {
      channel: "public",
      role: "adversary",
      action: pivotedFromClauseId ? "PIVOT" : "ATTACK",
      displayLabel: nextAdversaryLabel(latestSnap.turns),
      replyToTurnId,
      targetClauseId: chosenClause.clauseId,
      pivotedFromClauseId,
      message: attackPayload.attackLine,
      citedQuote: attackPayload.citedQuote || null,
      flawCategory: null,
      groundingStatus,
      groundingViolations,
    });
  }

  /**
   * SINGLE WRITE PATH for editing the agreement.
   * Only ever invoked AFTER Adversary explicitly agrees (`exploitFound === false`).
   */
  async function applyAgreedEditToAgreement(params: {
    gameId: string;
    clauseId: string;
    formalText: string;
    agreedTurnId: number;
    proposalLabel: string;
  }): Promise<void> {
    store.updateClause(params.gameId, params.clauseId, {
      status: "SEALED",
      appliedRedline: params.formalText,
      draftRedline: params.formalText,
    });
    store.appendTurn(params.gameId, {
      channel: "public",
      role: "advocate",
      action: "ADVOCATE_APPLIED_EDIT",
      displayLabel: null,
      replyToTurnId: params.agreedTurnId,
      targetClauseId: params.clauseId,
      pivotedFromClauseId: null,
      message: `Agreement updated for ${params.clauseId} (${params.proposalLabel}) after counterparty sign-off.`,
      citedQuote: params.formalText.slice(0, 120),
      flawCategory: null,
      groundingStatus: "DETERMINISTIC",
      groundingViolations: [],
      metadata: {
        appliedByAdvocate: true,
        agreedTurnId: params.agreedTurnId,
        draftClauseText: params.formalText,
      },
    });
    await runAdversaryAttackTurn(params.gameId, params.clauseId, params.agreedTurnId);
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
    await runAdversaryAttackTurn(game.gameId, null, null);
    const updated = store.getGame(game.gameId);
    if (!updated) throw new Error(`Failed to read game ${game.gameId}`);
    return updated;
  }

  async function sendDebateMessage(input: {
    gameId: string;
    clauseId: string;
    message: string;
    sourceLabel?: string;
  }): Promise<{ snapshot: GameSnapshot; reachedDebateNudge: boolean }> {
    const trimmed = input.message.trim();
    if (trimmed.length < 3) {
      throw new Error("Enter a short argument before sending.");
    }
    const snap = store.getGame(input.gameId);
    if (!snap) throw new Error(`Unknown gameId: ${input.gameId}`);
    const clause = snap.clauses.find((c) => c.clauseId === input.clauseId);
    if (!clause) throw new Error(`Unknown clauseId: ${input.clauseId}`);
    if (clause.status === "SEALED") {
      return { snapshot: snap, reachedDebateNudge: false };
    }

    const playerTurn = store.appendTurn(input.gameId, {
      channel: "public",
      role: "player",
      action: "DEBATE_ARGUMENT",
      displayLabel: nextPlayerLabel(snap.turns),
      replyToTurnId: null,
      targetClauseId: clause.clauseId,
      pivotedFromClauseId: null,
      message: trimmed,
      citedQuote: null,
      flawCategory: null,
      groundingStatus: "DETERMINISTIC",
      groundingViolations: [],
      metadata: {
        sourceLabel: input.sourceLabel ?? "You",
      },
    });
    const newCount = clause.debateTurnsCount + 1;
    store.updateClause(input.gameId, clause.clauseId, {
      debateTurnsCount: newCount,
    });
    store.updateGameMeta(input.gameId, {
      activeClauseId: clause.clauseId,
    });

    const freshBeforeCall = store.getGame(input.gameId)!;
    let replyPayload: AdversaryDebatePayload | null = null;
    let groundingStatus: "VERIFIED" | "DETERMINISTIC" = "DETERMINISTIC";

    if (runner) {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          const prompt = buildAdversaryDebatePrompt(
            freshBeforeCall,
            clause,
            freshBeforeCall.turns,
            trimmed,
          );
          const raw = await runner({
            agentId: "adversary",
            sessionId: `cq-${input.gameId}-deb-${Date.now()}-${attempt}`,
            prompt,
            gameId: input.gameId,
          });
          const parsed = extractJsonObject<AdversaryDebatePayload>(raw);
          if (!parsed || !parsed.replyLine) {
            continue;
          }
          const check = verifyAdversaryMessage(parsed.replyLine, freshBeforeCall.clauses, {
            stakeCents: freshBeforeCall.stakeCents,
            proposedRedline: trimmed,
          });
          if (!check.allowed) {
            store.appendTurn(input.gameId, {
              channel: "public",
              role: "referee",
              action: "GUARDRAIL_CANCEL",
              displayLabel: null,
              replyToTurnId: playerTurn.id,
              targetClauseId: clause.clauseId,
              pivotedFromClauseId: null,
              message: `Outbound grounding rail blocked an ungrounded reply: ${check.reason}`,
              citedQuote: parsed.citedQuote ?? null,
              flawCategory: null,
              groundingStatus: "CANCELLED",
              groundingViolations: check.violations,
            });
            continue;
          }
          replyPayload = {
            replyLine: parsed.replyLine,
            citedQuote: parsed.citedQuote || "",
            requestedFixes: Array.isArray(parsed.requestedFixes)
              ? parsed.requestedFixes.slice(0, 4).map(String)
              : [],
            readyToDraft: parsed.readyToDraft !== false,
          };
          groundingStatus = "VERIFIED";
          break;
        } catch (err) {
          api.logger.warn(
            `ClauseQuest debate call failed (attempt ${attempt + 1}): ${err instanceof Error ? err.message : String(err)}`,
          );
        }
      }
    }

    if (!replyPayload) {
      const shortQuote = clause.text.slice(0, 90).replace(/\s+\S*$/, "").trim();
      replyPayload = {
        replyLine: `From my position as ${snap.persona}, **${clause.clauseId}** stays as written ("${shortQuote}") until we have concrete replacement terms. Tell me the exact dollar limit and notice timeline you want in a formal proposal.`,
        citedQuote: shortQuote,
        requestedFixes: ["Exact dollar limit or mutual rule", "Notice or receipt timeframe"],
        readyToDraft: true,
      };
      groundingStatus = "DETERMINISTIC";
    }

    const latestBeforeReply = store.getGame(input.gameId)!;
    store.appendTurn(input.gameId, {
      channel: "public",
      role: "adversary",
      action: "DEBATE_REPLY",
      displayLabel: nextAdversaryLabel(latestBeforeReply.turns),
      replyToTurnId: playerTurn.id,
      targetClauseId: clause.clauseId,
      pivotedFromClauseId: null,
      message: replyPayload.replyLine,
      citedQuote: replyPayload.citedQuote || null,
      flawCategory: null,
      groundingStatus,
      groundingViolations: [],
      metadata: {
        requestedFixes: replyPayload.requestedFixes,
        readyToDraft: replyPayload.readyToDraft,
      },
    });

    const updated = store.getGame(input.gameId)!;
    return {
      snapshot: updated,
      reachedDebateNudge: newCount >= MAX_DEBATE_TURNS_NUDGE,
    };
  }

  async function askAdvocate(input: {
    gameId: string;
    clauseId: string;
    mode?: "coach" | "draft";
    focusNote?: string;
  }): Promise<{ snapshot: GameSnapshot; coachTurn: TurnRecord }> {
    const snap = store.getGame(input.gameId);
    if (!snap) throw new Error(`Unknown gameId: ${input.gameId}`);
    const clause = snap.clauses.find((c) => c.clauseId === input.clauseId);
    if (!clause) throw new Error(`Unknown clauseId: ${input.clauseId}`);
    const coachMode = input.mode ?? "coach";

    let coachPayload: CoachSuggestionPayload | null = null;
    if (runner) {
      try {
        const prompt =
          coachMode === "draft"
            ? buildAdvocateDraftPrompt(snap, clause, snap.turns)
            : buildAdvocateCoachPrompt(snap, clause, snap.turns, input.focusNote);
        const raw = await runner({
          agentId: "advocate",
          sessionId: `cq-${input.gameId}-coach-${Date.now()}`,
          prompt,
          gameId: input.gameId,
        });
        if (coachMode === "draft") {
          const parsed = extractJsonObject<AdvocateDraftPayload>(raw);
          if (parsed?.draftClauseText) {
            coachPayload = {
              weaknessFound: "",
              suggestedArgument: "",
              draftClauseText: parsed.draftClauseText.trim(),
              tradeoffNote: parsed.tradeoffNote?.trim() || "Balanced formal contract wording.",
            };
          }
        } else {
          const parsed = extractJsonObject<CoachSuggestionPayload>(raw);
          if (parsed?.draftClauseText || parsed?.suggestedArgument) {
            coachPayload = {
              weaknessFound: parsed.weaknessFound?.trim() || "The current clause favors the counterparty.",
              suggestedArgument: parsed.suggestedArgument?.trim() || "",
              draftClauseText:
                parsed.draftClauseText?.trim() || clause.patchOptions[0]?.redlineText || "",
              tradeoffNote: parsed.tradeoffNote?.trim() || "Keeps both sides protected with clear limits.",
            };
          }
        }
      } catch (err) {
        api.logger.warn(
          `ClauseQuest advocate call failed: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    }

    if (!coachPayload) {
      const preset = clause.patchOptions[0];
      coachPayload = {
        weaknessFound:
          coachMode === "draft"
            ? ""
            : `${clause.heading} shifts open-ended risk onto your side without clear caps or timelines.`,
        suggestedArgument:
          coachMode === "draft"
            ? ""
            : preset
              ? `To balance ${clause.clauseId}, I propose we adopt: ${preset.summary}`
              : `Let us add a concrete dollar cap, itemized documentation, and a 14-day written notice timeline to ${clause.clauseId}.`,
        draftClauseText:
          preset?.redlineText ||
          `Any claim or charge under ${clause.clauseId} requires itemized written notice within 14 days and is capped at $150.00 per incident for documented fault only.`,
        tradeoffNote:
          preset?.tradeoffNote || "Balances predictability for both parties.",
      };
    }

    // Stage draft ONLY — NEVER overwrite appliedRedline until Adversary agrees!
    store.updateClause(input.gameId, clause.clauseId, {
      draftRedline: coachPayload.draftClauseText,
    });

    const coachMessage =
      coachMode === "draft"
        ? `Drafted formal wording for **${clause.clauseId}** based on your discussion. Review it in the composer and propose it to **${snap.persona}** for agreement.`
        : `**Gap in ${snap.persona}'s position:** ${coachPayload.weaknessFound}`;

    const latestAdv = [...snap.turns]
      .reverse()
      .find((t) => t.role === "adversary" && t.targetClauseId === clause.clauseId);

    const coachTurn = store.appendTurn(input.gameId, {
      channel: "private_coach",
      role: "advocate",
      action: coachMode === "draft" ? "ADVOCATE_DRAFT" : "ADVOCATE_COACH",
      displayLabel: null,
      replyToTurnId: latestAdv?.id ?? null,
      targetClauseId: clause.clauseId,
      pivotedFromClauseId: null,
      message: coachMessage,
      citedQuote: null,
      flawCategory: null,
      groundingStatus: runner ? "VERIFIED" : "DETERMINISTIC",
      groundingViolations: [],
      metadata: {
        weaknessFound: coachPayload.weaknessFound,
        suggestedArgument: coachPayload.suggestedArgument,
        draftClauseText: coachPayload.draftClauseText,
        tradeoffNote: coachPayload.tradeoffNote,
      },
    });

    return {
      snapshot: store.getGame(input.gameId)!,
      coachTurn,
    };
  }

  /**
   * Submits a formal clause proposal (whether user-written, Advocate-drafted, or preset).
   * STRICT MUTUAL-AGREEMENT GATE: Agreement is ONLY updated if Adversary explicitly agrees!
   */
  async function submitClauseProposal(input: {
    gameId: string;
    clauseId: string;
    formalText: string;
    proposalSource?: "player" | "advocate_draft" | "advocate_preset";
    presetLabel?: string;
  }): Promise<{
    snapshot: GameSnapshot;
    agreed: boolean;
    auditNote: string;
  }> {
    const trimmed = input.formalText.trim();
    if (trimmed.length < 10) {
      throw new Error(
        "Formal clause proposals need at least a short sentence describing the replacement wording.",
      );
    }
    const snap = store.getGame(input.gameId);
    if (!snap) throw new Error(`Unknown gameId: ${input.gameId}`);
    const clause = snap.clauses.find((c) => c.clauseId === input.clauseId);
    if (!clause) throw new Error(`Unknown clauseId: ${input.clauseId}`);
    if (clause.status === "SEALED") {
      return {
        snapshot: snap,
        agreed: true,
        auditNote: `${clause.clauseId} is already agreed and updated.`,
      };
    }

    const source = input.proposalSource ?? "player";
    const proposalTurn = store.appendTurn(input.gameId, {
      channel: "public",
      role: "player",
      action: "CLAUSE_PROPOSAL",
      displayLabel: nextPlayerLabel(snap.turns),
      replyToTurnId: null,
      targetClauseId: clause.clauseId,
      pivotedFromClauseId: null,
      message: trimmed,
      citedQuote: null,
      flawCategory: null,
      groundingStatus: "DETERMINISTIC",
      groundingViolations: [],
      metadata: {
        proposalSource: source,
        draftClauseText: trimmed,
        sourceLabel: input.presetLabel ?? (source === "advocate_draft" ? "Advocate draft proposed by you" : "Formal proposal"),
      },
    });

    store.updateClause(input.gameId, clause.clauseId, {
      draftRedline: trimmed,
      draftRevisionCount: clause.draftRevisionCount + 1,
    });
    store.updateGameMeta(input.gameId, {
      activeClauseId: clause.clauseId,
    });

    if (!runner) {
      const note = `Counterparty model is not connected, so ${clause.clauseId} was not updated. Run npm run demo:offline or npm run demo:live to get Adversary review.`;
      store.appendTurn(input.gameId, {
        channel: "public",
        role: "referee",
        action: "GUARDRAIL_CANCEL",
        displayLabel: null,
        replyToTurnId: proposalTurn.id,
        targetClauseId: clause.clauseId,
        pivotedFromClauseId: null,
        message: note,
        citedQuote: null,
        flawCategory: null,
        groundingStatus: "DETERMINISTIC",
        groundingViolations: ["MODEL_NOT_CONNECTED"],
      });
      return {
        snapshot: store.getGame(input.gameId)!,
        agreed: false,
        auditNote: note,
      };
    }

    const freshSnap = store.getGame(input.gameId)!;
    const openClauses = freshSnap.clauses.filter((c) => c.status !== "SEALED");
    let lastRejectionReason = "Could not verify counterparty response.";

    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const prompt = buildCustomRedlineAuditPrompt(
          freshSnap,
          clause,
          trimmed,
          freshSnap.turns,
        );
        const raw = await runner({
          agentId: "adversary",
          sessionId: `cq-${input.gameId}-audit-${Date.now()}-${attempt}`,
          prompt,
          gameId: input.gameId,
        });
        const parsed = extractJsonObject<CustomRedlineAuditPayload>(raw);
        if (!parsed || typeof parsed.exploitFound !== "boolean") {
          lastRejectionReason = "Counterparty returned unreadable review JSON; please try again.";
          continue;
        }
        const checked = validateCustomRedlineAudit(
          parsed,
          clause,
          openClauses,
          trimmed,
          { allowLegacyRebuttalCap: false },
        );
        if (!checked.accepted) {
          lastRejectionReason = checked.reason ?? "Counterparty objection lacked a verbatim quote.";
          store.appendTurn(input.gameId, {
            channel: "public",
            role: "referee",
            action: "GUARDRAIL_CANCEL",
            displayLabel: null,
            replyToTurnId: proposalTurn.id,
            targetClauseId: clause.clauseId,
            pivotedFromClauseId: null,
            message: `Blocked unverified counterparty objection: ${lastRejectionReason}`,
            citedQuote: parsed.citedQuote ?? null,
            flawCategory: parsed.flawCategory ?? null,
            groundingStatus: "CANCELLED",
            groundingViolations: [lastRejectionReason],
          });
          continue;
        }

        const beforeVerdict = store.getGame(input.gameId)!;
        if (checked.shouldSeal) {
          const agreeTurn = store.appendTurn(input.gameId, {
            channel: "public",
            role: "adversary",
            action: "REDLINE_SEALED",
            displayLabel: nextAdversaryLabel(beforeVerdict.turns),
            replyToTurnId: proposalTurn.id,
            targetClauseId: clause.clauseId,
            pivotedFromClauseId: null,
            message: parsed.attackLine,
            citedQuote: parsed.citedQuote || null,
            flawCategory: null,
            groundingStatus: "VERIFIED",
            groundingViolations: [],
          });
          await applyAgreedEditToAgreement({
            gameId: input.gameId,
            clauseId: clause.clauseId,
            formalText: trimmed,
            agreedTurnId: agreeTurn.id,
            proposalLabel:
              input.presetLabel ??
              (source === "advocate_draft" ? "Advocate draft" : "Formal proposal"),
          });
          return {
            snapshot: store.getGame(input.gameId)!,
            agreed: true,
            auditNote: parsed.attackLine,
          };
        }

        store.updateClause(input.gameId, clause.clauseId, {
          status: "AT_RISK",
          rebuttalCount: clause.rebuttalCount + 1,
          draftRedline: trimmed,
        });
        store.appendTurn(input.gameId, {
          channel: "public",
          role: "adversary",
          action: "REDLINE_EXPLOIT",
          displayLabel: nextAdversaryLabel(beforeVerdict.turns),
          replyToTurnId: proposalTurn.id,
          targetClauseId: clause.clauseId,
          pivotedFromClauseId: null,
          message: parsed.attackLine,
          citedQuote: parsed.citedQuote || null,
          flawCategory: checked.normalizedFlaw,
          groundingStatus: "VERIFIED",
          groundingViolations: [],
        });
        return {
          snapshot: store.getGame(input.gameId)!,
          agreed: false,
          auditNote: parsed.attackLine,
        };
      } catch (err) {
        lastRejectionReason = err instanceof Error ? err.message : String(err);
        api.logger.warn(
          `ClauseQuest proposal audit error (attempt ${attempt + 1}): ${lastRejectionReason}`,
        );
      }
    }

    // Strict rule: never silently edit the agreement without explicit Adversary sign-off!
    store.updateClause(input.gameId, clause.clauseId, {
      status: "AT_RISK",
      draftRedline: trimmed,
    });
    const pendingMsg = `${clause.clauseId} was kept unchanged because ${snap.persona} did not return a verified approval (${lastRejectionReason}). Try proposing again or ask Advocate to refine the wording.`;
    store.appendTurn(input.gameId, {
      channel: "public",
      role: "referee",
      action: "GUARDRAIL_CANCEL",
      displayLabel: null,
      replyToTurnId: proposalTurn.id,
      targetClauseId: clause.clauseId,
      pivotedFromClauseId: null,
      message: pendingMsg,
      citedQuote: null,
      flawCategory: null,
      groundingStatus: "CANCELLED",
      groundingViolations: [lastRejectionReason],
    });
    return {
      snapshot: store.getGame(input.gameId)!,
      agreed: false,
      auditNote: pendingMsg,
    };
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
    const patch = clause.patchOptions.find((p) => p.id === input.patchId);
    if (!patch) throw new Error(`Unknown patchId: ${input.patchId}`);

    const result = await submitClauseProposal({
      gameId: input.gameId,
      clauseId: clause.clauseId,
      formalText: patch.redlineText,
      proposalSource: "advocate_preset",
      presetLabel: patch.label,
    });
    return result.snapshot;
  }

  async function submitCustomRedline(input: {
    gameId: string;
    clauseId: string;
    redlineText: string;
    proposalSource?: "player" | "advocate_draft";
  }) {
    const res = await submitClauseProposal({
      gameId: input.gameId,
      clauseId: input.clauseId,
      formalText: input.redlineText,
      proposalSource: input.proposalSource ?? "player",
    });
    return {
      snapshot: res.snapshot,
      auditNote: res.auditNote,
      capped: false,
      agreed: res.agreed,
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
    sendDebateMessage,
    askAdvocate,
    submitClauseProposal,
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
            error: "No active session found. Start a negotiation first.",
          });
          return true;
        }
        sendJson(res, 200, snapshot);
        return true;
      }

      if (req.method === "POST" && subPath === "/api/upload-pdf") {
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
        const defaultTitle =
          (body.fileName ?? "Uploaded Contract.pdf")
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

      if (req.method === "POST" && subPath === "/api/debate") {
        const body = JSON.parse(await readHttpBody(req)) as {
          gameId: string;
          clauseId: string;
          message: string;
          sourceLabel?: string;
        };
        const out = await service.sendDebateMessage(body);
        sendJson(res, 200, out);
        return true;
      }

      if (req.method === "POST" && subPath === "/api/coach") {
        const body = JSON.parse(await readHttpBody(req)) as {
          gameId: string;
          clauseId: string;
          mode?: "coach" | "draft";
          focusNote?: string;
        };
        const out = await service.askAdvocate(body);
        sendJson(res, 200, out);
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
          proposalSource?: "player" | "advocate_draft";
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
          sendJson(res, 404, { error: "Session not found." });
          return true;
        }
        const md = exportRedlinePatchMarkdown(snapshot);
        res.writeHead(200, {
          "content-type": "text/markdown; charset=utf-8",
          "content-disposition": `attachment; filename="clausequest-${snapshot.contractId}-updated-agreement.md"`,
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
      "Inspect a single contract clause, risk amount, status, debate order, and linked dependencies.",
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
      "List ONLY OPEN and AT_RISK contract clauses in dependency-first order (independent clauses first, dependent clauses last).",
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
          debateOrder: c.debateOrder,
          dependsOn: c.dependsOn ?? [],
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
    name: "clausequest_draft_clause",
    label: "ClauseQuest Draft Clause",
    description:
      "Ask the isolated Advocate agent to privately coach the player and draft formal replacement text (denied to Adversary; never edits the agreement before Adversary agrees).",
    parameters: Type.Object({
      gameId: Type.String(),
      clauseId: Type.String(),
      mode: Type.Optional(Type.String()),
    }),
    async execute(_id, params) {
      const res = await service.askAdvocate({
        gameId: String(params.gameId),
        clauseId: String(params.clauseId),
        mode: params.mode === "draft" ? "draft" : "coach",
      });
      const details = {
        gameId: res.snapshot.gameId,
        clauseId: String(params.clauseId),
        coachTurnId: res.coachTurn.id,
        metadata: res.coachTurn.metadata,
      };
      return {
        content: [{ type: "text", text: JSON.stringify(details, null, 2) }],
        details,
      };
    },
  });

  api.registerTool({
    name: "clausequest_apply_patch",
    label: "ClauseQuest Apply Patch",
    description:
      "Submit a structured Advocate patch as a formal proposal to Adversary — updates the agreement ONLY after Adversary explicitly agrees (denied to Adversary).",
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
      "Validate an Adversary objection or agreement on a formal proposed replacement clause (no auto-seal).",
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
        { allowLegacyRebuttalCap: false },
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
