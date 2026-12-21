import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import { PLUGIN_ID, registerClauseQuestPlugin } from "./register.ts";

export {
  PLUGIN_ID,
  TRUSTED_POLICY_ID,
  WARBOARD_ROUTE_PREFIX,
  createClauseQuestService,
  createWarboardHttpHandler,
  evaluateIsolationPolicy,
  registerClauseQuestPlugin,
} from "./register.ts";

export default definePluginEntry({
  id: PLUGIN_ID,
  name: "ClauseQuest",
  description:
    "Adaptive contract boss-fight simulation plugin for OpenClaw before signing.",
  version: "0.1.0",
  register(api) {
    registerClauseQuestPlugin(api);
  },
});
