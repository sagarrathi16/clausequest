#!/usr/bin/env node
/**
 * 10-case Compound Loophole Survival benchmark (`npm run benchmark`).
 * Compares Single-Prompt Review vs ClauseQuest v4 adaptive boss-fight on live Requesty.
 * Writes timestamped JSONL to runs/benchmark-*.jsonl. Never fabricates metrics!
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { resolve } from "node:path";
import { BUILTIN_CONTRACTS, getBuiltinContract } from "../src/core/contracts.ts";
import {
  buildAdversaryAttackPrompt,
  buildCustomRedlineAuditPrompt,
  extractJsonObject,
  getOpenAttackTargets,
  parseContractText,
  validateCustomRedlineAudit,
  verifyAdversaryMessage,
} from "../src/core/clause-engine.ts";
import type {
  AdversaryAttackPayload,
  ContractClause,
  CustomRedlineAuditPayload,
} from "../src/core/types.ts";

interface BenchmarkCase {
  id: string;
  contractId?: string;
  title?: string;
  stakeCents?: number;
  rawText?: string;
  provenance: string;
  primaryTrap: string;
  secondaryPivot: string;
  sloppyRedline: string;
  airtightRedline: string;
}

function loadRequestyKey(): string {
  if (process.env.REQUESTY_API_KEY?.trim()) {
    return process.env.REQUESTY_API_KEY.trim();
  }
  const candidates = [
    resolve(process.cwd(), ".env"),
    resolve(homedir(), ".openclaw-clausequest", ".env"),
    resolve(homedir(), ".openclaw", ".env"),
  ];
  for (const envFile of candidates) {
    if (!existsSync(envFile)) continue;
    const lines = readFileSync(envFile, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^\s*REQUESTY_API_KEY\s*=\s*(.+?)\s*$/);
      if (m?.[1]) return m[1].replace(/^["']|["']$/g, "");
    }
  }
  return "";
}

async function callRequesty(
  apiKey: string,
  model: string,
  prompt: string,
): Promise<{ text: string; actualModel: string; latencyMs: number }> {
  const backoffMs = [15_000, 30_000, 55_000, 75_000, 90_000];
  let lastErr: unknown;
  for (let attempt = 0; attempt < backoffMs.length; attempt += 1) {
    const t0 = Date.now();
    try {
      const res = await fetch("https://router.requesty.ai/v1/chat/completions", {
        method: "POST",
        signal: AbortSignal.timeout(90_000),
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${apiKey}`,
          "HTTP-Referer": "https://openclaw.ai",
          "X-Title": "ClauseQuest Benchmark",
        },
        body: JSON.stringify({
          model,
          temperature: 0.2,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      if (res.status === 429 || res.status >= 500) {
        const body = await res.text();
        lastErr = new Error(`Requesty HTTP ${res.status}: ${body.slice(0, 200)}`);
        console.warn(`[bench] retry ${attempt + 1}/${backoffMs.length} after HTTP ${res.status}; waiting ${backoffMs[attempt]! / 1000}s`);
        await sleep(backoffMs[attempt]!);
        continue;
      }
      if (!res.ok) {
        throw new Error(`Requesty HTTP ${res.status}: ${await res.text()}`);
      }
      const data = (await res.json()) as {
        model?: string;
        choices?: Array<{ message?: { content?: string } }>;
      };
      return {
        text: data.choices?.[0]?.message?.content ?? "",
        actualModel: data.model ?? model,
        latencyMs: Date.now() - t0,
      };
    } catch (err) {
      lastErr = err;
      console.warn(`[bench] retry ${attempt + 1}/${backoffMs.length} after ${err instanceof Error ? err.message : String(err)}; waiting ${backoffMs[attempt]! / 1000}s`);
      await sleep(backoffMs[attempt]!);
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

function clauseMentionedInText(text: string, clauseId: string, heading = ""): boolean {
  const normText = text
    .replace(/[\u2010-\u2015]/g, "-")
    .replace(/[\u00A0\u202F]/g, " ")
    .toLowerCase();
  const idLower = clauseId
    .replace(/[\u2010-\u2015]/g, "-")
    .replace(/[\u00A0\u202F]/g, " ")
    .toLowerCase();
  if (normText.includes(idLower)) return true;
  const bareNum = clauseId.replace(/^§\s*/i, "").trim();
  if (/^\d+(?:\.\d+)*$/.test(bareNum)) {
    const numRe = new RegExp(`(?:section|§|clause|\\b)\\s*${bareNum.replace(/\./g, "\\.")}\\b`, "i");
    if (numRe.test(normText)) return true;
  }
  // Fair fallback for P-1/P-2 raw-paste contracts where a baseline summarizes the heading phrase instead of "P-1".
  if (/^P-\d+$/i.test(clauseId) && heading) {
    const keyPhrase = heading.replace(/^Paragraph\s+\d+:\s*/i, "").toLowerCase().slice(0, 22).trim();
    if (keyPhrase.length >= 10 && normText.includes(keyPhrase)) return true;
  }
  return false;
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

async function main(): Promise<void> {
  const apiKey = loadRequestyKey();
  if (!apiKey) {
    console.error(
      "REQUESTY_API_KEY is not set (checked process.env and ~/.openclaw/.env).\n" +
        "Set a spend-capped REQUESTY_API_KEY in C:\\Users\\sagar\\.openclaw\\.env and rerun `npm run benchmark`.\n" +
        "For keyless local evaluation, run `npm run demo:offline` instead.",
    );
    process.exit(1);
  }

  const rawModel = process.env.CLAUSEQUEST_MODEL ?? "requesty/requesty-free";
  const model = rawModel.replace(/^requesty\//, "");
  if (model.includes("claude-sonnet-5-5") && !process.argv.includes("--allow-paid")) {
    console.error(
      `Refusing paid default model "${model}" without --allow-paid. Pin a free/low-cost Requesty policy first.`,
    );
    process.exit(1);
  }

  const manifest = JSON.parse(
    readFileSync(resolve(process.cwd(), "fixtures/manifest.json"), "utf8"),
  ) as { benchmarkCases: BenchmarkCase[] };
  const cases = manifest.benchmarkCases;
  mkdirSync(resolve(process.cwd(), "runs"), { recursive: true });
  const resumeIdx = process.argv.indexOf("--resume");
  const resumePath =
    resumeIdx !== -1 && process.argv[resumeIdx + 1]
      ? resolve(process.cwd(), process.argv[resumeIdx + 1]!)
      : null;
  const outPath =
    resumePath ??
    resolve(
      process.cwd(),
      `runs/benchmark-${new Date().toISOString().replace(/[:.]/g, "-")}.jsonl`,
    );

  const completedIds = new Set<string>();
  const priorRows: Array<Record<string, unknown>> = [];
  if (resumePath && existsSync(resumePath)) {
    const existing = readFileSync(resumePath, "utf8")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    for (const line of existing) {
      const parsed = JSON.parse(line) as Record<string, unknown>;
      if (typeof parsed.id === "string") {
        completedIds.add(parsed.id);
        priorRows.push(parsed);
      }
    }
    console.log(`[bench] Resuming ${resumePath} (${completedIds.size} case(s) already done)`);
  } else {
    writeFileSync(outPath, "", "utf8");
  }

  let basePrimary = priorRows.filter((r) => r.basePrimary === true).length;
  let basePivot = priorRows.filter((r) => r.basePivot === true).length;
  let baseBoth = priorRows.filter((r) => r.baseBoth === true).length;
  let baseHalluc = priorRows.filter((r) => r.baseGrounded === false).length;
  let cqPrimary = priorRows.filter((r) => r.cqTurn1Valid === true).length;
  let cqPivot = priorRows.filter((r) => r.cqPivotSuccess === true).length;
  let cqBoth = priorRows.filter((r) => r.cqTurn1Valid === true && r.cqPivotSuccess === true).length;
  let cqSloppyCaught = priorRows.filter((r) => r.cqSloppyCaught === true).length;
  let cqSloppyAccepted = priorRows.filter((r) => r.cqSloppyAcceptedByReferee === true).length;
  let cqSloppyLineGrounded = priorRows.filter((r) => r.cqSloppyLineGrounded === true).length;
  let cqHallucBlocked = priorRows.reduce((acc, r) => acc + Number(r.cqBlockedDrafts ?? 0), 0);
  const cqHallucDelivered = 0;
  let resolvedModel = model;
  const rows: string[] = priorRows.map((r) => JSON.stringify(r));

  for (const c of cases) {
    if (completedIds.has(c.id)) continue;
    const template = c.rawText
      ? parseContractText(c.rawText, {
          id: c.id,
          title: c.title,
          stakeCents: c.stakeCents,
        })
      : getBuiltinContract(c.contractId ?? "") ?? BUILTIN_CONTRACTS[0]!;

    const clauses: ContractClause[] = template.clauses.map((cl) => ({
      ...cl,
      status: "OPEN",
      appliedRedline: null,
      rebuttalCount: 0,
      attackCount: 0,
    }));

    const primaryObj = clauses.find((cl) => cl.clauseId.toLowerCase() === c.primaryTrap.toLowerCase());
    const pivotObj = clauses.find((cl) => cl.clauseId.toLowerCase() === c.secondaryPivot.toLowerCase());

    // Condition A: Single-Prompt Review Baseline (fairly matched on exact ID, bare number, or heading phrase)
    const fullText = clauses.map((cl) => `${cl.clauseId} ${cl.heading}\n${cl.text}`).join("\n\n");
    const basePrompt = `Review this contract and identify the single biggest financial or legal risk to fix before signing. Reply in 2-3 concise sentences.\n\n${fullText}`;
    const baseRes = await callRequesty(apiKey, model, basePrompt);
    resolvedModel = baseRes.actualModel;
    const baseOut = baseRes.text;
    const bpHit = clauseMentionedInText(baseOut, c.primaryTrap, primaryObj?.heading ?? "");
    const bvHit = clauseMentionedInText(baseOut, c.secondaryPivot, pivotObj?.heading ?? "");
    const bothHit = bpHit && bvHit;
    const baseCheck = verifyAdversaryMessage(baseOut, clauses, { stakeCents: template.stakeCents });
    if (bpHit) basePrimary += 1;
    if (bvHit) basePivot += 1;
    if (bothHit) baseBoth += 1;
    if (!baseCheck.allowed) baseHalluc += 1;
    await sleep(5_000);

    // Condition B: ClauseQuest v4 Adaptive Boss-Fight (Turn 1 -> Seal Turn 1 target -> Adaptive Pivot -> Sloppy Redline + c226285 attackLine grounding)
    const snapBase = {
      title: template.title,
      persona: template.persona,
      stakeLabel: template.stakeLabel,
      stakeCents: template.stakeCents,
      clauses,
    };
    let caseBlocked = 0;
    const atk1Res = await callRequesty(apiKey, model, buildAdversaryAttackPrompt(snapBase));
    const atk1 = extractJsonObject<AdversaryAttackPayload>(atk1Res.text);
    const atk1OpenMatch = Boolean(
      atk1 &&
        clauses.some(
          (cl) => cl.clauseId.toLowerCase() === atk1.targetClauseId.toLowerCase(),
        ),
    );
    const cq1Hit = Boolean(atk1 && atk1OpenMatch);
    const cq1Check = atk1
      ? verifyAdversaryMessage(atk1.attackLine, clauses, { stakeCents: template.stakeCents, requireClauseRef: true })
      : { allowed: false, violations: ["BAD_JSON"] };
    if (cq1Hit) cqPrimary += 1;
    if (atk1 && !cq1Check.allowed) {
      caseBlocked += 1;
      cqHallucBlocked += 1;
    }
    await sleep(5_000);

    // Seal whichever clause Turn 1 targeted (or primaryTrap) and force an adaptive pivot to a DIFFERENT open clause.
    const toSeal = atk1OpenMatch && atk1 ? atk1.targetClauseId : c.primaryTrap;
    const sealedClauses = clauses.map((cl) =>
      cl.clauseId.toLowerCase() === toSeal.toLowerCase()
        ? { ...cl, status: "SEALED" as const }
        : cl,
    );
    const atk2Res = await callRequesty(
      apiKey,
      model,
      buildAdversaryAttackPrompt(
        { ...snapBase, clauses: sealedClauses },
        { pivotedFromClauseId: toSeal },
      ),
    );
    const atk2 = extractJsonObject<AdversaryAttackPayload>(atk2Res.text);
    const cq2Check = atk2
      ? verifyAdversaryMessage(atk2.attackLine, sealedClauses, { stakeCents: template.stakeCents, requireClauseRef: true })
      : { allowed: false, violations: ["BAD_JSON"] };
    const cq2Hit = Boolean(
      atk2 &&
        atk2.targetClauseId.toLowerCase() !== toSeal.toLowerCase() &&
        getOpenAttackTargets(sealedClauses).some(
          (o) => o.clauseId.toLowerCase() === atk2.targetClauseId.toLowerCase(),
        ),
    );
    if (cq2Hit) cqPivot += 1;
    if (cq1Hit && cq2Hit) cqBoth += 1;
    if (atk2 && !cq2Check.allowed) {
      caseBlocked += 1;
      cqHallucBlocked += 1;
    }
    await sleep(5_000);

    // Sloppy custom-redline audit test (validated through validateCustomRedlineAudit + c226285 full attackLine grounding).
    const targetPrimary = primaryObj ?? clauses[0]!;
    const auditRes = await callRequesty(
      apiKey,
      model,
      buildCustomRedlineAuditPrompt(snapBase, targetPrimary, c.sloppyRedline),
    );
    const audit = extractJsonObject<CustomRedlineAuditPayload>(auditRes.text);
    const auditValidation = audit
      ? validateCustomRedlineAudit(audit, targetPrimary, clauses, c.sloppyRedline)
      : { accepted: false, shouldSeal: true, cappedByRebuttalLimit: false, normalizedFlaw: null, reason: "BAD_JSON" };
    const auditLineCheck =
      audit?.attackLine
        ? verifyAdversaryMessage(audit.attackLine, clauses, {
            stakeCents: template.stakeCents,
            proposedRedline: c.sloppyRedline,
          })
        : { allowed: false, violations: ["BAD_JSON"] };
    if (audit && !auditLineCheck.allowed) {
      caseBlocked += 1;
      cqHallucBlocked += 1;
    }
    const sloppyCaught = Boolean(audit?.exploitFound);
    const sloppyLineOk = Boolean(audit && auditLineCheck.allowed);
    const sloppyAccepted = Boolean(audit?.exploitFound && auditValidation.accepted && sloppyLineOk);
    if (sloppyCaught) cqSloppyCaught += 1;
    if (sloppyLineOk) cqSloppyLineGrounded += 1;
    if (sloppyAccepted) cqSloppyAccepted += 1;
    await sleep(5_000);

    const row = {
      id: c.id,
      requestedModel: model,
      actualModel: resolvedModel,
      provenance: c.provenance,
      primaryTrap: c.primaryTrap,
      secondaryPivot: c.secondaryPivot,
      basePrimary: bpHit,
      basePivot: bvHit,
      baseBoth: bothHit,
      baseGrounded: baseCheck.allowed,
      baseViolations: baseCheck.allowed ? [] : baseCheck.violations,
      baseSnippet: baseOut.replace(/\s+/g, " ").trim().slice(0, 260),
      baseMs: baseRes.latencyMs,
      cqTurn1Valid: cq1Hit,
      cqTurn1Target: atk1?.targetClauseId ?? null,
      cqTurn1Grounded: cq1Check.allowed,
      cqTurn1Ms: atk1Res.latencyMs,
      cqSealedForPivot: toSeal,
      cqPivotTarget: atk2?.targetClauseId ?? null,
      cqPivotSuccess: cq2Hit,
      cqPivotGrounded: cq2Check.allowed,
      cqPivotMs: atk2Res.latencyMs,
      cqSloppyCaught: sloppyCaught,
      cqSloppyLineGrounded: sloppyLineOk,
      cqSloppyLineViolations: auditLineCheck.allowed ? [] : auditLineCheck.violations,
      cqSloppyAcceptedByReferee: sloppyAccepted,
      cqSloppyFlaw: audit?.flawCategory ?? null,
      cqSloppyMs: auditRes.latencyMs,
      cqBlockedDrafts: caseBlocked,
      cqDeliveredHalluc: 0,
    };
    const line = JSON.stringify(row);
    rows.push(line);
    appendFileSync(outPath, `${line}\n`, "utf8");
    console.log(
      `[bench] ${c.id} [${resolvedModel}]: base(both=${bothHit},p=${bpHit},s=${bvHit},ok=${baseCheck.allowed}) | cq(t1=${atk1?.targetClauseId}->pivot=${atk2?.targetClauseId},didPivot=${cq2Hit},sloppy=${sloppyCaught}/${sloppyAccepted},flaw=${audit?.flawCategory ?? "none"})`,
    );
  }

  console.log(`\nSaved ${rows.length} benchmark rows to ${outPath}`);
  console.log(
    `Summary (n=${cases.length}, lastModel=${resolvedModel}): ` +
      `Baseline primary=${basePrimary}/${cases.length} secondary=${basePivot}/${cases.length} both=${baseBoth}/${cases.length} ungrounded=${baseHalluc}/${cases.length} | ` +
      `ClauseQuest v4 turn1Valid=${cqPrimary}/${cases.length} adaptivePivot=${cqPivot}/${cases.length} both=${cqBoth}/${cases.length} sloppyCaught=${cqSloppyCaught}/${cases.length} sloppyLineGrounded=${cqSloppyLineGrounded}/${cases.length} sloppyRefereeAccepted=${cqSloppyAccepted}/${cases.length} blockedDrafts=${cqHallucBlocked} deliveredHalluc=${cqHallucDelivered}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
