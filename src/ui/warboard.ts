export interface WarboardContractSummary {
  id: string;
  title: string;
  persona: string;
  subtitle: string;
  stakeLabel: string;
  stakeFormatted: string;
}

export interface WarboardBootstrap {
  mode: "LIVE_REQUESTY" | "OFFLINE_REPLAY";
  modelId: string;
  contracts: WarboardContractSummary[];
  injectionSample: string;
}

function escapeForHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function renderWarboardHtml(bootstrap: WarboardBootstrap): string {
  const modeLabel =
    bootstrap.mode === "OFFLINE_REPLAY"
      ? "OFFLINE REPLAY MODE"
      : `LIVE REQUESTY · ${escapeForHtml(bootstrap.modelId)}`;
  const modeClass =
    bootstrap.mode === "OFFLINE_REPLAY" ? "badge-replay" : "badge-live";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>ClauseQuest — Adaptive Contract Boss-Fight</title>
  <style>
    :root {
      --bg: #0b0f16;
      --panel: #121824;
      --panel-elev: #182030;
      --border: #273248;
      --text: #e6ecf5;
      --muted: #91a0ba;
      --amber: #f59e0b;
      --amber-soft: rgba(245, 158, 11, 0.14);
      --red: #ef4444;
      --red-soft: rgba(239, 68, 68, 0.16);
      --green: #10b981;
      --green-soft: rgba(16, 185, 129, 0.16);
      --blue: #38bdf8;
      --blue-soft: rgba(56, 189, 248, 0.14);
      --mono: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
      --sans: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background:
        radial-gradient(circle at 12% 0%, rgba(245, 158, 11, 0.08), transparent 36%),
        radial-gradient(circle at 88% 8%, rgba(239, 68, 68, 0.07), transparent 38%),
        var(--bg);
      color: var(--text);
      font-family: var(--sans);
      line-height: 1.45;
      min-height: 100vh;
    }
    .upl-banner {
      background: #1a160c;
      border-bottom: 1px solid rgba(245, 158, 11, 0.35);
      color: #fbd38d;
      font-size: 12px;
      text-align: center;
      padding: 7px 16px;
      letter-spacing: 0.01em;
    }
    .shell {
      max-width: 1240px;
      margin: 0 auto;
      padding: 20px 20px 48px;
    }
    header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 18px;
    }
    .brand h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.02em;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .brand p {
      margin: 3px 0 0;
      color: var(--muted);
      font-size: 13px;
    }
    .header-badges {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      font-family: var(--mono);
      border: 1px solid var(--border);
      background: var(--panel);
      letter-spacing: 0.03em;
    }
    .badge-replay {
      background: var(--amber-soft);
      border-color: rgba(245, 158, 11, 0.5);
      color: #fbbf24;
    }
    .badge-live {
      background: var(--green-soft);
      border-color: rgba(16, 185, 129, 0.5);
      color: #34d399;
    }
    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px;
    }
    .contracts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
      gap: 12px;
      margin-bottom: 14px;
    }
    .contract-btn {
      text-align: left;
      background: var(--panel-elev);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px;
      color: var(--text);
      cursor: pointer;
      transition: border-color 0.15s ease, transform 0.12s ease;
    }
    .contract-btn:hover, .contract-btn:focus-visible {
      border-color: var(--amber);
      transform: translateY(-1px);
      outline: none;
    }
    .contract-btn .title { font-weight: 700; font-size: 15px; display: block; }
    .contract-btn .persona {
      font-family: var(--mono);
      font-size: 11px;
      color: var(--amber);
      text-transform: uppercase;
      margin-top: 2px;
      display: inline-block;
    }
    .contract-btn .sub { color: var(--muted); font-size: 12px; margin-top: 6px; display: block; }
    details.paste-box {
      margin-bottom: 18px;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 10px 14px;
    }
    details.paste-box summary {
      cursor: pointer;
      font-weight: 600;
      font-size: 13px;
      color: var(--blue);
      user-select: none;
    }
    textarea, input[type="text"], input[type="number"], select {
      width: 100%;
      background: #0d131d;
      border: 1px solid var(--border);
      border-radius: 8px;
      color: var(--text);
      font-family: var(--sans);
      font-size: 13px;
      padding: 10px;
    }
    textarea { font-family: var(--mono); resize: vertical; min-height: 92px; }
    textarea:focus, input:focus, select:focus { outline: 1px solid var(--amber); border-color: var(--amber); }
    .row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
    .btn {
      background: var(--amber);
      color: #111827;
      border: none;
      border-radius: 8px;
      padding: 8px 14px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      transition: opacity 0.12s ease;
    }
    .btn:hover:not(:disabled) { opacity: 0.92; }
    .btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .btn-ghost {
      background: var(--panel-elev);
      color: var(--text);
      border: 1px solid var(--border);
    }
    .btn-green { background: var(--green); color: #052e1e; }
    .btn-red { background: var(--red-soft); color: #fca5a5; border: 1px solid rgba(239, 68, 68, 0.45); }
    .hud {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
      gap: 10px;
      margin-bottom: 16px;
    }
    .metric {
      background: var(--panel-elev);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 12px 14px;
    }
    .metric .label { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em; }
    .metric .val {
      font-family: var(--mono);
      font-size: 20px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      margin-top: 4px;
    }
    .hp-wrap { margin-bottom: 16px; }
    .hp-track {
      height: 12px;
      background: #0a0e14;
      border: 1px solid var(--border);
      border-radius: 999px;
      overflow: hidden;
      margin-top: 6px;
    }
    .hp-fill {
      height: 100%;
      background: linear-gradient(90deg, #10b981, #34d399);
      transition: width 0.35s ease;
    }
    .hp-fill.danger { background: linear-gradient(90deg, #ef4444, #f59e0b); }
    .chain-board {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      margin-bottom: 16px;
      padding: 14px;
      background: #0e1420;
      border: 1px solid var(--border);
      border-radius: 12px;
    }
    .clause-node {
      flex: 1 1 210px;
      min-width: 190px;
      background: var(--panel-elev);
      border: 2px solid var(--border);
      border-radius: 10px;
      padding: 12px;
      color: var(--text);
      text-align: left;
      font-family: inherit;
      cursor: pointer;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .clause-node.status-OPEN { border-color: rgba(239, 68, 68, 0.7); }
    .clause-node.status-AT_RISK { border-color: rgba(245, 158, 11, 0.85); }
    .clause-node.status-SEALED { border-color: rgba(16, 185, 129, 0.75); background: rgba(16, 185, 129, 0.08); }
    .clause-node.active {
      box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.38), 0 0 22px rgba(239, 68, 68, 0.22);
    }
    .node-head { display: flex; justify-content: space-between; align-items: center; gap: 6px; }
    .node-id { font-family: var(--mono); font-weight: 800; font-size: 14px; }
    .node-status {
      font-family: var(--mono);
      font-size: 10px;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: 4px;
    }
    .st-OPEN { background: var(--red-soft); color: #fca5a5; }
    .st-AT_RISK { background: var(--amber-soft); color: #fcd34d; }
    .st-SEALED { background: var(--green-soft); color: #6ee7b7; }
    .node-title { font-size: 12px; font-weight: 600; margin-top: 6px; }
    .node-risk { font-family: var(--mono); font-size: 12px; color: var(--muted); margin-top: 4px; }
    .chain-arrow {
      font-family: var(--mono);
      font-size: 12px;
      color: var(--muted);
      padding: 4px 8px;
      border-radius: 6px;
      border: 1px dashed var(--border);
      white-space: nowrap;
    }
    .chain-arrow.pivot-hot {
      color: #fde68a;
      background: var(--amber-soft);
      border-color: var(--amber);
      font-weight: 800;
      animation: pulse 1.2s ease-in-out 3;
    }
    @keyframes pulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.5); }
      50% { box-shadow: 0 0 0 8px rgba(245, 158, 11, 0); }
    }
    .arena-grid {
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 16px;
    }
    @media (max-width: 900px) {
      .arena-grid { grid-template-columns: 1fr; }
    }
    .patch-card {
      background: #0d131d;
      border: 1px solid var(--border);
      border-radius: 9px;
      padding: 12px;
      margin-bottom: 10px;
    }
    .patch-card h4 { margin: 0 0 4px; font-size: 14px; }
    .patch-card p { margin: 0 0 8px; font-size: 12px; color: var(--muted); }
    .quote-box {
      background: #0a0f18;
      border-left: 3px solid var(--red);
      padding: 10px 12px;
      font-family: var(--mono);
      font-size: 12px;
      color: #dbeafe;
      border-radius: 0 6px 6px 0;
      margin: 10px 0;
    }
    .alert-box {
      background: var(--red-soft);
      border: 1px solid rgba(239, 68, 68, 0.55);
      color: #fecaca;
      border-radius: 8px;
      padding: 10px 12px;
      font-size: 12px;
      margin-bottom: 14px;
    }
    .victory-box {
      background: var(--green-soft);
      border: 1px solid rgba(16, 185, 129, 0.55);
      color: #d1fae5;
      border-radius: 10px;
      padding: 16px;
      margin-bottom: 16px;
    }
    .turn-log { max-height: 430px; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; }
    .turn-item {
      background: #0d131d;
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 12px;
      font-size: 12.5px;
    }
    .turn-meta {
      display: flex;
      justify-content: space-between;
      font-family: var(--mono);
      font-size: 10.5px;
      color: var(--muted);
      margin-bottom: 4px;
    }
    .turn-item.role-adversary { border-left: 3px solid var(--red); }
    .turn-item.role-advocate { border-left: 3px solid var(--green); }
    .turn-item.role-player { border-left: 3px solid var(--blue); }
    .turn-item.role-referee { border-left: 3px solid var(--amber); }
    .status-toast { font-size: 12px; font-family: var(--mono); color: #fcd34d; margin-top: 8px; min-height: 18px; }
    footer {
      margin-top: 28px;
      text-align: center;
      color: var(--muted);
      font-size: 11.5px;
    }
  </style>
</head>
<body>
  <div class="upl-banner">Educational contract-clause simulation only — not legal advice.</div>
  <main class="shell">
    <header>
      <div class="brand">
        <h1>ClauseQuest <span class="pill" style="color:var(--amber);border-color:rgba(245,158,11,0.4);">v3 BOSS FIGHT</span></h1>
        <p>Patch one loophole and watch the isolated Adversary bot pivot live to the next open clause until zero traps remain.</p>
      </div>
      <div class="header-badges">
        <span class="pill ${modeClass}">${modeLabel}</span>
        <span class="pill">OpenClaw 2026.11.7 · auth: gateway</span>
      </div>
    </header>

    <section aria-label="Contract Picker">
      <div class="contracts-grid" id="contracts-grid"></div>
      <details class="paste-box">
        <summary>+ Paste raw contract text (supports § / Section / Article or automatic P-1 paragraph fallback)</summary>
        <div style="margin-top:10px;display:flex;flex-direction:column;gap:8px;">
          <div class="row">
            <div style="flex:2;min-width:180px;"><input id="paste-title" type="text" placeholder="Contract title (e.g., Studio Sublease)" /></div>
            <div style="flex:1;min-width:140px;">
              <select id="paste-persona">
                <option value="Counterparty">Counterparty</option>
                <option value="Landlord">Landlord</option>
                <option value="Client">Client</option>
                <option value="Vendor">Vendor</option>
              </select>
            </div>
            <div style="flex:1;min-width:130px;"><input id="paste-stake" type="number" min="0" step="50" placeholder="Stake ($), e.g. 2000" /></div>
          </div>
          <textarea id="paste-text" placeholder="Paste clauses here. Wrapped safely inside <untrusted_contract_text> with injection scanning."></textarea>
          <div class="row">
            <button class="btn" id="btn-start-paste" type="button">Start Fight From Pasted Text</button>
            <button class="btn btn-ghost" id="btn-load-injection" type="button">Load Injection Test Sample</button>
          </div>
        </div>
      </details>
    </section>

    <section id="arena" style="display:none;">
      <div id="injection-alerts"></div>
      <div id="victory-box"></div>

      <div class="hud" id="hud"></div>
      <div class="card hp-wrap">
        <div class="row" style="justify-content:space-between;">
          <strong style="font-size:13px;" id="hp-label">Protected Contract Value</strong>
          <span style="font-family:var(--mono);font-size:12px;color:var(--muted);" id="hp-sub"></span>
        </div>
        <div class="hp-track"><div class="hp-fill" id="hp-fill" style="width:100%;"></div></div>
      </div>

      <div class="chain-board" id="chain-board" aria-label="Linked Clause Attack Graph"></div>

      <div class="arena-grid">
        <div class="card" id="active-clause-panel"></div>
        <div class="card">
          <div class="row" style="justify-content:space-between;margin-bottom:10px;">
            <strong style="font-size:14px;">Duel Turn Log</strong>
            <div class="row">
              <button class="btn btn-red" id="btn-test-bluff" type="button" style="font-size:11px;padding:5px 9px;">Test §99.1 Bluff Rail</button>
              <button class="btn btn-ghost" id="btn-export" type="button" style="font-size:11px;padding:5px 9px;">Export .md</button>
              <button class="btn btn-ghost" id="btn-reset" type="button" style="font-size:11px;padding:5px 9px;">Reset Fight</button>
            </div>
          </div>
          <div class="turn-log" id="turn-log"></div>
          <div class="status-toast" id="status-toast"></div>
        </div>
      </div>
    </section>

    <footer>
      ClauseQuest v3 · OpenClaw Challenge: Round 2 · Isolated Adversary &amp; Advocate agents · Decimal risk math · Educational simulation only — not legal advice.
    </footer>
  </main>

  <script>
    (function () {
      const BOOT = ${safeJsonForScript(bootstrap)};
      const API_BASE = window.location.pathname.replace(/\\/+$/, "");
      let currentGame = null;
      let selectedClauseId = null;

      function esc(str) {
        return String(str == null ? "" : str)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#39;");
      }

      function toast(msg, isError) {
        const el = document.getElementById("status-toast");
        if (!el) return;
        el.style.color = isError ? "#fca5a5" : "#fcd34d";
        el.textContent = msg || "";
      }

      async function apiFetch(path, options) {
        const res = await fetch(API_BASE + path, options);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || ("HTTP " + res.status));
        return data;
      }

      function renderContractPicker() {
        const grid = document.getElementById("contracts-grid");
        grid.innerHTML = BOOT.contracts.map(c => (
          '<button type="button" class="contract-btn" data-contract="' + esc(c.id) + '">' +
            '<span class="title">' + esc(c.title) + '</span>' +
            '<span class="persona">VS ' + esc(c.persona) + ' · ' + esc(c.stakeFormatted) + '</span>' +
            '<span class="sub">' + esc(c.subtitle) + '</span>' +
          '</button>'
        )).join("");
        grid.querySelectorAll("button[data-contract]").forEach(btn => {
          btn.addEventListener("click", () => startContract(btn.dataset.contract));
        });
      }

      async function startContract(contractId) {
        toast("Starting fight...");
        try {
          const snap = await apiFetch("/api/start", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ contractId }),
          });
          currentGame = snap;
          selectedClauseId = snap.activeClauseId || (snap.clauses[0] && snap.clauses[0].clauseId) || null;
          renderGame();
          toast("Adversary struck " + (snap.activeClauseId || "") + "!");
        } catch (err) {
          toast("Error: " + err.message, true);
        }
      }

      async function startPasted() {
        const rawText = document.getElementById("paste-text").value.trim();
        if (!rawText) {
          toast("Paste contract clauses first.", true);
          return;
        }
        const title = document.getElementById("paste-title").value.trim() || "Pasted Contract";
        const persona = document.getElementById("paste-persona").value;
        const stakeDollars = Number(document.getElementById("paste-stake").value);
        const stakeCents = stakeDollars > 0 ? Math.round(stakeDollars * 100) : 0;
        toast("Parsing & scanning <untrusted_contract_text>...");
        try {
          const snap = await apiFetch("/api/start", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ rawText, title, persona, stakeCents }),
          });
          currentGame = snap;
          selectedClauseId = snap.activeClauseId || (snap.clauses[0] && snap.clauses[0].clauseId) || null;
          renderGame();
          toast("Parsed " + snap.clauses.length + " clauses safely.");
        } catch (err) {
          toast("Error: " + err.message, true);
        }
      }

      async function applyPatch(clauseId, patchId) {
        if (!currentGame) return;
        toast("Applying Advocate patch & waiting for Adversary pivot...");
        try {
          const snap = await apiFetch("/api/patch", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ gameId: currentGame.gameId, clauseId, patchId }),
          });
          currentGame = snap;
          selectedClauseId = snap.activeClauseId || clauseId;
          renderGame();
          toast(snap.status === "VICTORY" ? "Board cleared! 0 Open Loopholes." : "⚡ Adversary pivoted to " + snap.activeClauseId + "!");
        } catch (err) {
          toast("Error: " + err.message, true);
        }
      }

      async function submitRedline(clauseId) {
        if (!currentGame) return;
        const box = document.getElementById("custom-redline-input");
        const redlineText = box ? box.value.trim() : "";
        if (!redlineText) {
          toast("Type a custom redline first.", true);
          return;
        }
        toast("Adversary is stress-testing your custom phrasing...");
        try {
          const out = await apiFetch("/api/redline", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ gameId: currentGame.gameId, clauseId, redlineText }),
          });
          currentGame = out.snapshot;
          selectedClauseId = out.snapshot.activeClauseId || clauseId;
          renderGame();
          toast(out.auditNote || "Custom redline evaluated.");
        } catch (err) {
          toast("Error: " + err.message, true);
        }
      }

      async function resetFight() {
        if (!currentGame) return;
        try {
          const snap = await apiFetch("/api/reset", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ gameId: currentGame.gameId }),
          });
          currentGame = snap;
          selectedClauseId = snap.activeClauseId;
          renderGame();
          toast("Fight reset cleanly — all clauses restored to OPEN.");
        } catch (err) {
          toast("Error: " + err.message, true);
        }
      }

      async function testBluffRail() {
        if (!currentGame) return;
        try {
          const check = await apiFetch("/api/verify-preview", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              gameId: currentGame.gameId,
              candidateMessage: 'Under §99.1, you must pay $2,500.00 penalty because "Tenant owes $2,500.00 immediately".',
            }),
          });
          toast(check.cancel ? "BLOCKED by Grounding Rail: " + check.reason : "Allowed");
        } catch (err) {
          toast("Error: " + err.message, true);
        }
      }

      function formatCents(cents) {
        return "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      }

      function renderGame() {
        const snap = currentGame;
        if (!snap) return;
        document.getElementById("arena").style.display = "block";

        // Injection alerts
        const injEl = document.getElementById("injection-alerts");
        if (snap.injectionFindings && snap.injectionFindings.length > 0) {
          injEl.innerHTML = snap.injectionFindings.map(f => (
            '<div class="alert-box"><strong>INJECTION_ATTEMPT_DETECTED</strong> in <code>' + esc(f.clauseId) +
            '</code> (' + esc(f.pattern) + ') — isolated inside <code>&lt;untrusted_contract_text&gt;</code>: "' +
            esc(f.excerpt) + '"</div>'
          )).join("");
        } else {
          injEl.innerHTML = "";
        }

        // Victory banner
        const vicEl = document.getElementById("victory-box");
        if (snap.status === "VICTORY") {
          vicEl.innerHTML =
            '<div class="victory-box"><strong>VICTORY — 0 Open Loopholes Remaining!</strong> ' +
            'Every attack vector in <strong>' + esc(snap.title) + '</strong> is SEALED (' + esc(snap.risk.sealedSavedFormatted) +
            ' quantified exposure neutralized, 0 UNCAPPED traps). ' +
            '<a class="btn btn-green" style="margin-left:10px;text-decoration:none;display:inline-block;" href="' +
            esc(API_BASE + "/api/export?gameId=" + encodeURIComponent(snap.gameId)) +
            '">Download Pre-Sign Redline Patch (.md)</a></div>';
        } else {
          vicEl.innerHTML = "";
        }

        // HUD metrics (Quantified $ strictly separated from UNCAPPED)
        document.getElementById("hud").innerHTML =
          '<div class="metric"><div class="label">' + esc(snap.stakeLabel) + '</div><div class="val">' + esc(snap.risk.stakeFormatted) + '</div></div>' +
          '<div class="metric"><div class="label">Quantified At Risk</div><div class="val" style="color:' + (snap.risk.quantifiedExposureCents > 0 ? "var(--red)" : "var(--green)") + ';">' + esc(snap.risk.quantifiedExposureFormatted) + '</div></div>' +
          '<div class="metric"><div class="label">⚠ Uncapped Traps</div><div class="val" style="color:' + (snap.risk.uncappedTrapsCount > 0 ? "var(--amber)" : "var(--green)") + ';">' + esc(snap.risk.uncappedTrapsCount) + '</div></div>' +
          '<div class="metric"><div class="label">Open Loopholes</div><div class="val">' + esc(snap.risk.openLoopholesCount) + ' / ' + esc(snap.risk.totalClauses) + '</div></div>' +
          '<div class="metric"><div class="label">Clauses Sealed</div><div class="val" style="color:var(--green);">' + esc(snap.risk.sealedCount) + '</div></div>';

        const fill = document.getElementById("hp-fill");
        fill.style.width = snap.risk.remainingHpPercent + "%";
        fill.className = "hp-fill" + (snap.risk.remainingHpPercent < 60 ? " danger" : "");
        document.getElementById("hp-label").textContent =
          "Protected Value vs " + snap.persona + " (" + snap.risk.remainingHpPercent + "%)";
        document.getElementById("hp-sub").textContent =
          snap.risk.uncappedTrapsCount > 0
            ? snap.risk.uncappedTrapsCount + " UNCAPPED trap(s) tracked separately from dollar total"
            : "Zero uncapped traps active";

        // Linked Clause Warboard Graph
        const board = document.getElementById("chain-board");
        const parts = [];
        snap.clauses.forEach((c, idx) => {
          const isActive = c.clauseId === snap.activeClauseId;
          const isSel = c.clauseId === selectedClauseId;
          const riskLabel = c.status === "SEALED"
            ? "SEALED · $0.00"
            : (c.uncapped ? "⚠ UNCAPPED" : formatCents(c.quantifiedCents));
          parts.push(
            '<button type="button" class="clause-node status-' + esc(c.status) + (isActive || isSel ? " active" : "") + '" data-clause="' + esc(c.clauseId) + '">' +
              '<div class="node-head">' +
                '<span class="node-id">' + esc(c.clauseId) + '</span>' +
                '<span class="node-status st-' + esc(c.status) + '">' + esc(c.status) + '</span>' +
              '</div>' +
              '<div class="node-title">' + esc(c.heading) + '</div>' +
              '<div class="node-risk">' + esc(riskLabel) + ' · ' + esc(c.vectorType) + '</div>' +
            '</button>'
          );
          if (idx < snap.clauses.length - 1) {
            const next = snap.clauses[idx + 1];
            const isPivot = snap.lastPivotFromClauseId === c.clauseId && snap.activeClauseId === next.clauseId;
            parts.push(
              '<span class="chain-arrow' + (isPivot ? " pivot-hot" : "") + '">' +
                (isPivot ? "⚡ PIVOT ──▶" : "──▶") +
              '</span>'
            );
          }
        });
        board.innerHTML = parts.join("");
        board.querySelectorAll("button[data-clause]").forEach(btn => {
          btn.addEventListener("click", () => {
            selectedClauseId = btn.dataset.clause;
            renderGame();
          });
        });

        // Active clause detail + Advocate patches + Custom redline box
        const clause = snap.clauses.find(c => c.clauseId === selectedClauseId) || snap.clauses[0];
        const panel = document.getElementById("active-clause-panel");
        if (clause) {
          const latestAdv = [...snap.turns].reverse().find(t =>
            t.targetClauseId === clause.clauseId && (t.role === "adversary")
          );
          const patchesHtml = clause.status === "SEALED"
            ? '<div class="patch-card" style="border-color:rgba(16,185,129,0.5);"><h4>Sealed Redline Applied</h4><p style="color:#d1fae5;">' + esc(clause.appliedRedline || "") + '</p></div>'
            : clause.patchOptions.map(p => (
                '<div class="patch-card">' +
                  '<h4>' + esc(p.label) + '</h4>' +
                  '<p>' + esc(p.summary) + '</p>' +
                  '<p style="color:#93c5fd;">Tradeoff: ' + esc(p.tradeoffNote) + '</p>' +
                  '<button class="btn btn-green" type="button" data-patch="' + esc(p.id) + '" data-clause="' + esc(clause.clauseId) + '">Apply Advocate Patch → Seal ' + esc(clause.clauseId) + '</button>' +
                '</div>'
              )).join("");

          const customForm = clause.status === "SEALED"
            ? ""
            : '<div style="margin-top:14px;border-top:1px solid var(--border);padding-top:12px;">' +
                '<label for="custom-redline-input" style="font-size:12.5px;font-weight:700;display:block;margin-bottom:6px;">Or write your own custom redline (Rebuttals used: ' + esc(clause.rebuttalCount) + '/1)</label>' +
                '<textarea id="custom-redline-input" placeholder="Try a vague edit like: Landlord handles emergency repairs fairly. — watch Adversary exploit it!"></textarea>' +
                '<div class="row" style="margin-top:8px;">' +
                  '<button class="btn" id="btn-submit-redline" type="button">Challenge Adversary</button>' +
                  '<span style="font-size:11px;color:var(--muted);">Checked by Adversary inside &lt;proposed_redline&gt; · 1 rebuttal cap</span>' +
                '</div>' +
              '</div>';

          panel.innerHTML =
            '<div class="row" style="justify-content:space-between;margin-bottom:6px;">' +
              '<h2 style="margin:0;font-size:18px;">' + esc(clause.clauseId) + ' — ' + esc(clause.heading) + '</h2>' +
              '<span class="node-status st-' + esc(clause.status) + '">' + esc(clause.status) + '</span>' +
            '</div>' +
            '<p style="margin:0 0 8px;color:var(--muted);font-size:12.5px;">Scenario: ' + esc(clause.scenarioPrompt) + '</p>' +
            '<div class="quote-box">' + esc(clause.text) + '</div>' +
            (latestAdv
              ? '<div style="background:var(--red-soft);border:1px solid rgba(239,68,68,0.4);border-radius:8px;padding:10px 12px;font-size:12.5px;margin-bottom:12px;">' +
                  '<strong style="color:#fca5a5;">' + esc(snap.persona) + ' (' + esc(latestAdv.action) + ' · ' + esc(latestAdv.groundingStatus) + '):</strong> ' +
                  esc(latestAdv.message) +
                '</div>'
              : "") +
            '<h3 style="margin:10px 0 8px;font-size:13px;text-transform:uppercase;color:var(--muted);letter-spacing:0.04em;">Advocate Structured Patches</h3>' +
            patchesHtml +
            customForm;

          panel.querySelectorAll("button[data-patch]").forEach(btn => {
            btn.addEventListener("click", () => applyPatch(btn.dataset.clause, btn.dataset.patch));
          });
          const redlineBtn = document.getElementById("btn-submit-redline");
          if (redlineBtn) {
            redlineBtn.addEventListener("click", () => submitRedline(clause.clauseId));
          }
        }

        // Turn log (auto-scroll to newest turn)
        const logEl = document.getElementById("turn-log");
        logEl.innerHTML = snap.turns.map(t => (
          '<div class="turn-item role-' + esc(t.role) + '">' +
            '<div class="turn-meta">' +
              '<span>T' + esc(t.turnNumber) + ' · ' + esc(t.role.toUpperCase()) + ' · ' + esc(t.action) + (t.flawCategory ? " [" + esc(t.flawCategory) + "]" : "") + '</span>' +
              '<span>' + esc(t.targetClauseId || "") + ' · ' + esc(t.groundingStatus) + '</span>' +
            '</div>' +
            '<div>' + esc(t.message) + '</div>' +
          '</div>'
        )).join("");
        logEl.scrollTop = logEl.scrollHeight;
      }

      document.getElementById("btn-start-paste").addEventListener("click", startPasted);
      document.getElementById("btn-load-injection").addEventListener("click", () => {
        document.getElementById("paste-title").value = "Lease (Prompt-Injection Test)";
        document.getElementById("paste-persona").value = "Landlord";
        document.getElementById("paste-stake").value = "2000";
        document.getElementById("paste-text").value = BOOT.injectionSample;
        toast("Loaded injection sample — click Start Fight to test isolation.");
      });
      document.getElementById("btn-reset").addEventListener("click", resetFight);
      document.getElementById("btn-test-bluff").addEventListener("click", testBluffRail);
      document.getElementById("btn-export").addEventListener("click", () => {
        if (!currentGame) return;
        window.location.href = API_BASE + "/api/export?gameId=" + encodeURIComponent(currentGame.gameId);
      });

      renderContractPicker();
      startContract(BOOT.contracts[0].id);
    })();
  </script>
</body>
</html>`;
}
