export type VectorType =
  | "DEPOSIT_TRAP"
  | "FEE_SHIFTING"
  | "AUTO_RENEWAL"
  | "INDEMNITY_UNCAPPED"
  | "IP_GRAB"
  | "SLA_CARVE_OUT"
  | "SCOPE_HOLDBACK"
  | "PAYMENT_LOCKIN"
  | "GENERIC_RISK";

export type ClauseStatus = "OPEN" | "AT_RISK" | "SEALED";

export type ClauseSeverity = "SERIOUS" | "WATCH" | "LOW";

export type FlawCategory =
  | "UNCAPPED_COST"
  | "MISSING_DEADLINE"
  | "UNILATERAL_VETO"
  | "COLLATERAL_CLAUSE_§X"
  | `COLLATERAL_CLAUSE_${string}`;

export const ALLOWED_FLAW_CATEGORIES: readonly string[] = [
  "UNCAPPED_COST",
  "MISSING_DEADLINE",
  "UNILATERAL_VETO",
  "COLLATERAL_CLAUSE_§X",
] as const;

export function isValidFlawCategory(value: unknown): value is FlawCategory {
  if (typeof value !== "string") return false;
  if (ALLOWED_FLAW_CATEGORIES.includes(value)) return true;
  return /^COLLATERAL_CLAUSE_(?:§\s*\d+(?:\.\d+)*|Section\s+\d+(?:\.\d+)*|Article\s+[IVX0-9]+|P-\d+)$/i.test(
    value.trim(),
  );
}

export const UPL_DISCLAIMER =
  "Educational contract-clause simulation only — not legal advice.";

export interface PatchOption {
  id: string;
  label: string;
  summary: string;
  redlineText: string;
  capsToCents: number;
  resolvesUncapped: boolean;
  tradeoffNote: string;
}

export interface ContractClause {
  clauseId: string;
  heading: string;
  text: string;
  status: ClauseStatus;
  severity?: ClauseSeverity;
  vectorType: VectorType;
  quantifiedCents: number;
  uncapped: boolean;
  chainsTo: string[];
  patchOptions: PatchOption[];
  appliedRedline: string | null;
  rebuttalCount: number;
  attackCount: number;
  scenarioPrompt: string;
  defaultAdversaryLine: string;
}

export interface ContractTemplate {
  id: string;
  title: string;
  persona: "Landlord" | "Client" | "Vendor" | "Counterparty";
  subtitle: string;
  stakeLabel: string;
  stakeCents: number;
  provenance: "documented_synthetic_trap" | "public_real_sample";
  sourceNote: string;
  clauses: Omit<
    ContractClause,
    "status" | "appliedRedline" | "rebuttalCount" | "attackCount"
  >[];
}

export interface InjectionFinding {
  code: "INJECTION_ATTEMPT_DETECTED";
  clauseId: string;
  excerpt: string;
  pattern: string;
}

export interface RiskSummary {
  stakeCents: number;
  stakeFormatted: string;
  quantifiedExposureCents: number;
  quantifiedExposureFormatted: string;
  remainingHpCents: number;
  remainingHpPercent: number;
  sealedSavedCents: number;
  sealedSavedFormatted: string;
  uncappedTrapsCount: number;
  openLoopholesCount: number;
  atRiskCount: number;
  sealedCount: number;
  totalClauses: number;
  seriousCount: number;
  watchCount: number;
  lowCount: number;
  allSealed: boolean;
}

export interface TurnRecord {
  id: number;
  gameId: string;
  turnNumber: number;
  role: "adversary" | "advocate" | "player" | "referee";
  action:
    | "ATTACK"
    | "PIVOT"
    | "STRUCTURED_PATCH"
    | "CUSTOM_REDLINE"
    | "REDLINE_EXPLOIT"
    | "REDLINE_SEALED"
    | "GUARDRAIL_CANCEL"
    | "SYSTEM_RESET"
    | "VICTORY";
  targetClauseId: string | null;
  pivotedFromClauseId: string | null;
  message: string;
  citedQuote: string | null;
  flawCategory: FlawCategory | null;
  groundingStatus: "VERIFIED" | "CANCELLED" | "DETERMINISTIC" | "SKIPPED";
  groundingViolations: string[];
  createdAt: string;
}

export interface GameSnapshot {
  gameId: string;
  contractId: string;
  title: string;
  persona: string;
  stakeLabel: string;
  stakeCents: number;
  status: "ACTIVE" | "VICTORY";
  mode: "LIVE_REQUESTY" | "OFFLINE_REPLAY";
  modelId: string;
  activeClauseId: string | null;
  lastPivotFromClauseId: string | null;
  injectionFindings: InjectionFinding[];
  clauses: ContractClause[];
  risk: RiskSummary;
  turns: TurnRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface GroundingResult {
  allowed: boolean;
  cancel: boolean;
  reason?: string;
  violations: string[];
}

export interface CustomRedlineAuditPayload {
  exploitFound: boolean;
  flawCategory: FlawCategory | null;
  citedQuote: string;
  attackLine: string;
}

export interface AdversaryAttackPayload {
  targetClauseId: string;
  citedQuote: string;
  attackLine: string;
}
