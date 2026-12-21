// Minimal ambient types for OpenClaw 2026.11.7 plugin SDK.
// Keeps package.json free of heavyweight host tarball downloads while strictly matching
// the verified runtime surface in openclaw@2026.11.7 (e31bbf0).
declare module "openclaw/plugin-sdk/plugin-entry" {
  import type { IncomingMessage, ServerResponse } from "node:http";

  export interface PluginLogger {
    info: (msg: string, meta?: unknown) => void;
    warn: (msg: string, meta?: unknown) => void;
    error: (msg: string, meta?: unknown) => void;
    debug?: (msg: string, meta?: unknown) => void;
  }

  export interface OpenClawConfig {
    agents?: {
      defaults?: {
        model?: { primary?: string; fallbacks?: string[] };
      };
      entries?: Record<
        string,
        {
          workspace?: string;
          agentDir?: string;
          tools?: { allow?: string[]; deny?: string[] };
        }
      >;
    };
    models?: {
      providers?: Record<
        string,
        {
          baseUrl?: string;
          apiKey?: string;
          api?: string;
          models?: Array<{ id: string; name?: string }>;
        }
      >;
    };
    plugins?: {
      entries?: Record<
        string,
        {
          enabled?: boolean;
          config?: Record<string, unknown>;
          hooks?: {
            allowConversationAccess?: boolean;
            allowPromptInjection?: boolean;
          };
        }
      >;
    };
  }

  export interface PluginHookMessageSendingEvent {
    to: string;
    content: string;
    replyToId?: string | number;
    threadId?: string | number;
    metadata?: Record<string, unknown>;
  }

  export interface PluginHookMessageSendingResult {
    content?: string;
    cancel?: boolean;
    cancelReason?: string;
    metadata?: Record<string, unknown>;
  }

  export interface PluginHookMessageContext {
    channelId: string;
    accountId?: string;
    conversationId?: string;
    sessionKey?: string;
  }

  export interface PluginHookBeforeToolCallEvent {
    toolName: string;
    params: Record<string, unknown>;
  }

  export interface PluginHookToolContext {
    agentId?: string;
    sessionKey?: string;
    sessionId?: string;
    runId?: string;
    toolName: string;
  }

  export interface PluginToolPolicyDecision {
    allow?: boolean;
    block?: boolean;
    blockReason?: string;
    reason?: string;
  }

  export interface PluginTrustedToolPolicyRegistration {
    id: string;
    description: string;
    evaluate: (
      event: PluginHookBeforeToolCallEvent,
      ctx: PluginHookToolContext,
    ) => PluginToolPolicyDecision | void | Promise<PluginToolPolicyDecision | void>;
  }

  export interface OpenClawPluginHttpRouteParams {
    path: string;
    auth: "gateway" | "plugin";
    match?: "exact" | "prefix";
    replaceExisting?: boolean;
    handler: (
      req: IncomingMessage,
      res: ServerResponse,
    ) => Promise<boolean | void> | boolean | void;
  }

  export interface AnyAgentTool {
    name: string;
    label?: string;
    description: string;
    parameters: unknown;
    outputSchema?: unknown;
    execute: (
      toolCallId: string,
      params: Record<string, unknown>,
      signal?: AbortSignal,
    ) => Promise<{
      content: Array<{ type: "text"; text: string }>;
      details?: unknown;
    }>;
  }

  export interface RunEmbeddedAgentParams {
    runId: string;
    sessionId: string;
    sessionKey?: string;
    sessionFile?: string;
    agentId?: string;
    agentDir?: string;
    workspaceDir: string;
    cwd?: string;
    prompt: string;
    provider?: string;
    model?: string;
    config?: OpenClawConfig;
    timeoutMs: number;
    disableTools?: boolean;
    sessionPersistence?: "durable" | "detached";
    extraSystemPrompt?: string;
  }

  export interface EmbeddedAgentRunResult {
    payloads?: Array<{ text?: string; isError?: boolean }>;
    meta?: {
      model?: string;
      provider?: string;
      durationMs?: number;
    };
  }

  export interface GatewayRequestHandlerContext {
    respond: (ok: boolean, payload?: unknown, error?: { code?: string; message?: string }) => void;
    params?: Record<string, unknown>;
  }

  export interface OpenClawPluginApi {
    id: string;
    name: string;
    version?: string;
    description?: string;
    source: string;
    rootDir?: string;
    registrationMode: string;
    config: OpenClawConfig;
    pluginConfig?: Record<string, unknown>;
    logger: PluginLogger;
    runtime?: {
      version?: string;
      agent?: {
        resolveAgentDir?: (cfg: OpenClawConfig, agentId: string) => string;
        resolveAgentWorkspaceDir?: (cfg: OpenClawConfig, agentId: string) => string;
        runEmbeddedAgent?: (params: RunEmbeddedAgentParams) => Promise<EmbeddedAgentRunResult>;
      };
      gateway?: {
        isAvailable?: () => Promise<boolean>;
        request?: <T = unknown>(method: string, params?: Record<string, unknown>) => Promise<T>;
      };
    };
    registerTool: (tool: AnyAgentTool, opts?: { optional?: boolean }) => void;
    registerHttpRoute: (params: OpenClawPluginHttpRouteParams) => void;
    registerTrustedToolPolicy: (policy: PluginTrustedToolPolicyRegistration) => void;
    registerGatewayMethod?: (
      method: string,
      handler: (ctx: GatewayRequestHandlerContext) => void | Promise<void>,
      opts?: { scope?: string; profileAccess?: "independent" | "required" },
    ) => void;
    on: (
      hookName: "message_sending",
      handler: (
        event: PluginHookMessageSendingEvent,
        ctx: PluginHookMessageContext,
      ) =>
        | PluginHookMessageSendingResult
        | void
        | Promise<PluginHookMessageSendingResult | void>,
      opts?: { priority?: number },
    ) => void;
  }

  export interface OpenClawPluginDefinition {
    id: string;
    name: string;
    description?: string;
    version?: string;
    register: (api: OpenClawPluginApi) => void | Promise<void>;
  }

  export function definePluginEntry(
    entry: OpenClawPluginDefinition,
  ): OpenClawPluginDefinition;
}
