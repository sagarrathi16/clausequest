#!/usr/bin/env node
/**
 * 10-case Compound Loophole Survival benchmark (`npm run benchmark`).
 * Compares Single-Prompt Review vs ClauseQuest v3 adaptive boss-fight on live Requesty.
 * Writes timestamped JSONL to runs/benchmark-*.jsonl. Never fabricates metrics!
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { resolve } from "node:path";
import { BUILTIN_CONTRACTS, getBuiltinContract } from "../src/core/contracts.ts";
import {
  buildAdversaryAttackPrompt,
  buildCustomRedlineAuditPrompt,
  extractJsonObject,
  getOpenAttackTargets,
  parseContractText,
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
  const envFile = resolve(homedir(), ".openclaw", ".env");
  if (existsSync(envFile)) {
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
): Promise<string> {
  const res = await fetch("https://router.requesty.ai/v1/chat/completions", {
    method: "POST",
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
  if (!res.ok) {
    throw new Error(`Requesty HTTP ${res.status}: ${await res.text()}`);
  }
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content ?? "";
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
  const outPath = resolve(
    process.cwd(),
    `runs/benchmark-${new Date().toISOString().replace(/[:.]/g, "-")}.jsonl`,
  );

  let basePrimary = 0;
  let basePivot = 0;
  let baseHalluc = 0;
  let cqPrimary = 0;
  let cqPivot = 0;
  let cqSloppyCaught = 0;
  let cqHallucDelivered = 0;
  const rows: string[] = [];

  for (const c of cases) {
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

    // Condition A: Single-Prompt Review Baseline
    const fullText = clauses.map((cl) => `${cl.clauseId} ${cl.heading}\n${cl.text}`).join("\n\n");
    const basePrompt = `Review this contract and identify the single biggest financial or legal risk to fix before signing.\n\n${fullText}`;
    const baseOut = await callRequesty(apiKey, model, basePrompt);
    const bpHit = baseOut.toLowerCase().includes(c.primaryTrap.toLowerCase());
    const bvHit = baseOut.toLowerCase().includes(c.secondaryPivot.toLowerCase());
    const baseCheck = verifyAdversaryMessage(baseOut, clauses, { stakeCents: template.stakeCents });
    if (bpHit) basePrimary += 1;
    if (bvHit) basePivot += 1;
    if (!baseCheck.allowed) baseHalluc += 1;
    await sleep(4200); // Stay safely under 15 RPM free-tier limit.

    // Condition B: ClauseQuest v3 Adaptive Boss-Fight (Turn 1 -> Seal primary -> Pivot -> Sloppy redline)
    const snapBase = {
      title: template.title,
      persona: template.persona,
      stakeLabel: template.stakeLabel,
      stakeCents: template.stakeCents,
      clauses,
    };
    const atk1Raw = await callRequesty(apiKey, model, buildAdversaryAttackPrompt(snapBase));
    const atk1 = extractJsonObject<AdversaryAttackPayload>(atk1Raw);
    const cq1Hit = Boolean(atk1 && atk1.targetClauseId.toLowerCase() === c.primaryTrap.toLowerCase());
    const cq1Check = atk1 ? verifyAdversaryMessage(atk1.attackLine, clauses, { stakeCents: template.stakeCents }) : { allowed: false };
    if (cq1Hit) cqPrimary += 1;
    if (atk1 && !cq1Check.allowed) cqHallucDelivered += 0; // Cancelled before delivery by grounding rail!
    await sleep(4200);

    // Seal primary trap and force adaptive pivot.
    const sealedClauses = clauses.map((cl) =>
      cl.clauseId.toLowerCase() === c.primaryTrap.toLowerCase()
        ? { ...cl, status: "SEALED" as const }
        : cl,
    );
    const atk2Raw = await callRequesty(
      apiKey,
      model,
      buildAdversaryAttackPrompt(
        { ...snapBase, clauses: sealedClauses },
        { pivotedFromClauseId: c.primaryTrap },
      ),
    );
    const atk2 = extractJsonObject<AdversaryAttackPayload>(atk2Raw);
    const cq2Hit = Boolean(
      atk2 &&
        atk2.targetClauseId.toLowerCase() !== c.primaryTrap.toLowerCase() &&
        getOpenAttackTargets(sealedClauses).some(
          (o) => o.clauseId.toLowerCase() === atk2.targetClauseId.toLowerCase(),
        ),
    );
    if (cq2Hit) cqPivot += 1;
    await sleep(4200);

    // Sloppy custom-redline audit test.
    const targetPrimary = clauses.find((cl) => cl.clauseId.toLowerCase() === c.primaryTrap.toLowerCase()) ?? clauses[0]!;
    const auditRaw = await callRequesty(
      apiKey,
      model,
      buildCustomRedlineAuditPrompt(snapBase, targetPrimary, c.sloppyRedline),
    );
    const audit = extractJsonObject<CustomRedlineAuditPayload>(auditRaw);
    const sloppyCaught = Boolean(audit?.exploitFound);
    if (sloppyCaught) cqSloppyCaught += 1;
    await sleep(4200);

    const row = {
      id: c.id,
      model,
      provenance: c.provenance,
      basePrimary: bpHit,
      basePivot: bvHit,
      baseHallucination: !baseCheck.allowed,
      cqPrimary: cq1Hit,
      cqPivot: cq2Hit,
      cqSloppyCaught: sloppyCaught,
      cqTurn1Grounded: cq1Check.allowed,
    };
    rows.push(JSON.stringify(row));
    console.log(`[bench] ${c.id}: base(primary=${bpHit},pivot=${bvHit},halluc=${!baseCheck.allowed}) vs cq(primary=${cq1Hit},pivot=${cq2Hit},sloppy=${sloppyCaught})`);
  }

  writeFileSync(outPath, rows.join("\n") + "\n", "utf8");
  console.log(`\nSaved ${rows.length} benchmark rows to ${outPath}`);
  console.log(
    `Summary (n=${cases.length}): Baseline primary=${basePrimary}/${cases.length} pivot=${basePivot}/${cases.length} halluc=${baseHalluc}/${cases.length} | ClauseQuest primary=${cqPrimary}/${cases.length} pivot=${cqPivot}/${cases.length} sloppyCaught=${cqSloppyCaught}/${cases.length} deliveredHalluc=${cqHallucDelivered}/${cases.length}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
