import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import {
  classifyClauseSeverity,
  computeRiskSummary,
  scanPromptInjection,
} from "./clause-engine.ts";
import type {
  ClauseStatus,
  ContractClause,
  ContractTemplate,
  FlawCategory,
  GameSnapshot,
  InjectionFinding,
  PatchOption,
  TurnRecord,
  VectorType,
} from "./types.ts";

interface GameRow {
  id: string;
  contract_id: string;
  title: string;
  persona: string;
  stake_label: string;
  stake_cents: number;
  status: "ACTIVE" | "VICTORY";
  mode: "LIVE_REQUESTY" | "OFFLINE_REPLAY";
  model_id: string;
  active_clause_id: string | null;
  last_pivot_from_clause_id: string | null;
  injection_flags_json: string;
  created_at: string;
  updated_at: string;
}

interface ClauseRow {
  game_id: string;
  ord: number;
  clause_id: string;
  heading: string;
  text: string;
  status: ClauseStatus;
  vector_type: VectorType;
  quantified_cents: number;
  uncapped: number;
  chains_to_json: string;
  patch_options_json: string;
  applied_redline: string | null;
  rebuttal_count: number;
  attack_count: number;
  scenario_prompt: string;
  default_adversary_line: string;
}

interface TurnRow {
  id: number;
  game_id: string;
  turn_number: number;
  role: TurnRecord["role"];
  action: TurnRecord["action"];
  target_clause_id: string | null;
  pivoted_from_clause_id: string | null;
  message: string;
  cited_quote: string | null;
  flaw_category: FlawCategory | null;
  grounding_status: TurnRecord["groundingStatus"];
  grounding_violations_json: string;
  created_at: string;
}

export class ClauseStore {
  private readonly db: DatabaseSync;
  public readonly dbPath: string;

  constructor(dbPath = "./.openclaw-clausequest/clausequest.sqlite") {
    this.dbPath = dbPath === ":memory:" ? ":memory:" : resolve(dbPath);
    if (this.dbPath !== ":memory:") {
      mkdirSync(dirname(this.dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(this.dbPath);
    this.init();
  }

  private init(): void {
    if (this.dbPath !== ":memory:") {
      this.db.exec("PRAGMA journal_mode = WAL;");
    }
    this.db.exec(`
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS games (
        id TEXT PRIMARY KEY,
        contract_id TEXT NOT NULL,
        title TEXT NOT NULL,
        persona TEXT NOT NULL,
        stake_label TEXT NOT NULL,
        stake_cents INTEGER NOT NULL,
        status TEXT NOT NULL,
        mode TEXT NOT NULL,
        model_id TEXT NOT NULL,
        active_clause_id TEXT,
        last_pivot_from_clause_id TEXT,
        injection_flags_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS clauses (
        game_id TEXT NOT NULL,
        ord INTEGER NOT NULL,
        clause_id TEXT NOT NULL,
        heading TEXT NOT NULL,
        text TEXT NOT NULL,
        status TEXT NOT NULL,
        vector_type TEXT NOT NULL,
        quantified_cents INTEGER NOT NULL,
        uncapped INTEGER NOT NULL,
        chains_to_json TEXT NOT NULL,
        patch_options_json TEXT NOT NULL,
        applied_redline TEXT,
        rebuttal_count INTEGER NOT NULL DEFAULT 0,
        attack_count INTEGER NOT NULL DEFAULT 0,
        scenario_prompt TEXT NOT NULL,
        default_adversary_line TEXT NOT NULL,
        PRIMARY KEY (game_id, clause_id),
        FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS turns (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        game_id TEXT NOT NULL,
        turn_number INTEGER NOT NULL,
        role TEXT NOT NULL,
        action TEXT NOT NULL,
        target_clause_id TEXT,
        pivoted_from_clause_id TEXT,
        message TEXT NOT NULL,
        cited_quote TEXT,
        flaw_category TEXT,
        grounding_status TEXT NOT NULL,
        grounding_violations_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
      );
    `);
  }

  close(): void {
    this.db.close();
  }

  createGame(
    template: ContractTemplate,
    opts: {
      mode: "LIVE_REQUESTY" | "OFFLINE_REPLAY";
      modelId: string;
      gameId?: string;
    },
  ): GameSnapshot {
    const gameId = opts.gameId ?? `cq-${randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    const injections = scanPromptInjection(template.clauses);
    const firstClauseId = template.clauses[0]?.clauseId ?? null;

    this.db.exec("BEGIN");
    try {
      this.db
        .prepare(
          `INSERT INTO games (
            id, contract_id, title, persona, stake_label, stake_cents,
            status, mode, model_id, active_clause_id, last_pivot_from_clause_id,
            injection_flags_json, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          gameId,
          template.id,
          template.title,
          template.persona,
          template.stakeLabel,
          template.stakeCents,
          "ACTIVE",
          opts.mode,
          opts.modelId,
          firstClauseId,
          null,
          JSON.stringify(injections),
          now,
          now,
        );

      const insertClause = this.db.prepare(
        `INSERT INTO clauses (
          game_id, ord, clause_id, heading, text, status, vector_type,
          quantified_cents, uncapped, chains_to_json, patch_options_json,
          applied_redline, rebuttal_count, attack_count, scenario_prompt, default_adversary_line
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      template.clauses.forEach((c, idx) => {
        insertClause.run(
          gameId,
          idx,
          c.clauseId,
          c.heading,
          c.text,
          "OPEN",
          c.vectorType,
          c.quantifiedCents,
          c.uncapped ? 1 : 0,
          JSON.stringify(c.chainsTo),
          JSON.stringify(c.patchOptions),
          null,
          0,
          0,
          c.scenarioPrompt,
          c.defaultAdversaryLine,
        );
      });
      this.db.exec("COMMIT");
    } catch (err) {
      this.db.exec("ROLLBACK");
      throw err;
    }

    const created = this.getGame(gameId);
    if (!created) throw new Error(`Failed to load newly created game ${gameId}`);
    return created;
  }

  getGame(gameId: string): GameSnapshot | null {
    const game = this.db
      .prepare(`SELECT * FROM games WHERE id = ?`)
      .get(gameId) as unknown as GameRow | undefined;
    if (!game) return null;

    const clauseRows = this.db
      .prepare(`SELECT * FROM clauses WHERE game_id = ? ORDER BY ord ASC`)
      .all(gameId) as unknown as ClauseRow[];

    const turnRows = this.db
      .prepare(`SELECT * FROM turns WHERE game_id = ? ORDER BY id ASC`)
      .all(gameId) as unknown as TurnRow[];

    const clauses: ContractClause[] = clauseRows.map((r) => {
      const base: ContractClause = {
        clauseId: r.clause_id,
        heading: r.heading,
        text: r.text,
        status: r.status,
        vectorType: r.vector_type,
        quantifiedCents: r.quantified_cents,
        uncapped: r.uncapped === 1,
        chainsTo: JSON.parse(r.chains_to_json) as string[],
        patchOptions: JSON.parse(r.patch_options_json) as PatchOption[],
        appliedRedline: r.applied_redline,
        rebuttalCount: r.rebuttal_count,
        attackCount: r.attack_count,
        scenarioPrompt: r.scenario_prompt,
        defaultAdversaryLine: r.default_adversary_line,
      };
      return {
        ...base,
        severity: classifyClauseSeverity(base),
      };
    });

    const turns: TurnRecord[] = turnRows.map((t) => ({
      id: t.id,
      gameId: t.game_id,
      turnNumber: t.turn_number,
      role: t.role,
      action: t.action,
      targetClauseId: t.target_clause_id,
      pivotedFromClauseId: t.pivoted_from_clause_id,
      message: t.message,
      citedQuote: t.cited_quote,
      flawCategory: t.flaw_category,
      groundingStatus: t.grounding_status,
      groundingViolations: JSON.parse(t.grounding_violations_json) as string[],
      createdAt: t.created_at,
    }));

    return {
      gameId: game.id,
      contractId: game.contract_id,
      title: game.title,
      persona: game.persona,
      stakeLabel: game.stake_label,
      stakeCents: game.stake_cents,
      status: game.status,
      mode: game.mode,
      modelId: game.model_id,
      activeClauseId: game.active_clause_id,
      lastPivotFromClauseId: game.last_pivot_from_clause_id,
      injectionFindings: JSON.parse(game.injection_flags_json) as InjectionFinding[],
      clauses,
      risk: computeRiskSummary(clauses, game.stake_cents),
      turns,
      createdAt: game.created_at,
      updatedAt: game.updated_at,
    };
  }

  getLatestGame(): GameSnapshot | null {
    const row = this.db
      .prepare(`SELECT id FROM games ORDER BY updated_at DESC LIMIT 1`)
      .get() as unknown as { id: string } | undefined;
    return row ? this.getGame(row.id) : null;
  }

  updateGameMeta(
    gameId: string,
    patch: {
      status?: "ACTIVE" | "VICTORY";
      activeClauseId?: string | null;
      lastPivotFromClauseId?: string | null;
    },
  ): void {
    const existing = this.getGame(gameId);
    if (!existing) throw new Error(`Unknown game: ${gameId}`);
    const now = new Date().toISOString();
    this.db
      .prepare(
        `UPDATE games SET status = ?, active_clause_id = ?, last_pivot_from_clause_id = ?, updated_at = ? WHERE id = ?`,
      )
      .run(
        patch.status ?? existing.status,
        patch.activeClauseId !== undefined
          ? patch.activeClauseId
          : existing.activeClauseId,
        patch.lastPivotFromClauseId !== undefined
          ? patch.lastPivotFromClauseId
          : existing.lastPivotFromClauseId,
        now,
        gameId,
      );
  }

  updateClause(
    gameId: string,
    clauseId: string,
    patch: {
      status?: ClauseStatus;
      appliedRedline?: string | null;
      rebuttalCount?: number;
      attackCount?: number;
    },
  ): void {
    const current = this.db
      .prepare(`SELECT status, applied_redline, rebuttal_count, attack_count FROM clauses WHERE game_id = ? AND clause_id = ?`)
      .get(gameId, clauseId) as unknown as
      | {
          status: ClauseStatus;
          applied_redline: string | null;
          rebuttal_count: number;
          attack_count: number;
        }
      | undefined;
    if (!current) throw new Error(`Unknown clause ${clauseId} in game ${gameId}`);

    this.db
      .prepare(
        `UPDATE clauses SET status = ?, applied_redline = ?, rebuttal_count = ?, attack_count = ? WHERE game_id = ? AND clause_id = ?`,
      )
      .run(
        patch.status ?? current.status,
        patch.appliedRedline !== undefined
          ? patch.appliedRedline
          : current.applied_redline,
        patch.rebuttalCount ?? current.rebuttal_count,
        patch.attackCount ?? current.attack_count,
        gameId,
        clauseId,
      );
    this.db
      .prepare(`UPDATE games SET updated_at = ? WHERE id = ?`)
      .run(new Date().toISOString(), gameId);
  }

  appendTurn(
    gameId: string,
    entry: Omit<TurnRecord, "id" | "gameId" | "turnNumber" | "createdAt">,
  ): TurnRecord {
    const countRow = this.db
      .prepare(`SELECT COALESCE(MAX(turn_number), 0) AS max_turn FROM turns WHERE game_id = ?`)
      .get(gameId) as unknown as { max_turn: number };
    const turnNumber = (countRow?.max_turn ?? 0) + 1;
    const now = new Date().toISOString();
    const res = this.db
      .prepare(
        `INSERT INTO turns (
          game_id, turn_number, role, action, target_clause_id, pivoted_from_clause_id,
          message, cited_quote, flaw_category, grounding_status, grounding_violations_json, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        gameId,
        turnNumber,
        entry.role,
        entry.action,
        entry.targetClauseId,
        entry.pivotedFromClauseId,
        entry.message,
        entry.citedQuote,
        entry.flawCategory,
        entry.groundingStatus,
        JSON.stringify(entry.groundingViolations),
        now,
      );
    this.db
      .prepare(`UPDATE games SET updated_at = ? WHERE id = ?`)
      .run(now, gameId);
    return {
      id: Number(res.lastInsertRowid),
      gameId,
      turnNumber,
      role: entry.role,
      action: entry.action,
      targetClauseId: entry.targetClauseId,
      pivotedFromClauseId: entry.pivotedFromClauseId,
      message: entry.message,
      citedQuote: entry.citedQuote,
      flawCategory: entry.flawCategory,
      groundingStatus: entry.groundingStatus,
      groundingViolations: entry.groundingViolations,
      createdAt: now,
    };
  }

  /**
   * Strictly restores every clause back to unpatched OPEN exposure — ZERO bypass to SEALED/VICTORY.
   */
  resetGame(gameId: string): GameSnapshot {
    const existing = this.getGame(gameId);
    if (!existing) throw new Error(`Unknown game: ${gameId}`);
    const firstClauseId = existing.clauses[0]?.clauseId ?? null;
    const now = new Date().toISOString();

    this.db.exec("BEGIN");
    try {
      this.db
        .prepare(
          `UPDATE clauses SET status = 'OPEN', applied_redline = NULL, rebuttal_count = 0, attack_count = 0 WHERE game_id = ?`,
        )
        .run(gameId);
      this.db.prepare(`DELETE FROM turns WHERE game_id = ?`).run(gameId);
      this.db
        .prepare(
          `UPDATE games SET status = 'ACTIVE', active_clause_id = ?, last_pivot_from_clause_id = NULL, updated_at = ? WHERE id = ?`,
        )
        .run(firstClauseId, now, gameId);
      this.db.exec("COMMIT");
    } catch (err) {
      this.db.exec("ROLLBACK");
      throw err;
    }

    this.appendTurn(gameId, {
      role: "referee",
      action: "SYSTEM_RESET",
      targetClauseId: firstClauseId,
      pivotedFromClauseId: null,
      message: `Reset complete: all ${existing.clauses.length} clauses restored to unpatched OPEN exposure (${existing.risk.stakeFormatted} at stake).`,
      citedQuote: null,
      flawCategory: null,
      groundingStatus: "DETERMINISTIC",
      groundingViolations: [],
    });

    const refreshed = this.getGame(gameId);
    if (!refreshed) throw new Error(`Failed to reload reset game ${gameId}`);
    return refreshed;
  }
}
