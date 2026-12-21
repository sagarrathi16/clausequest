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
  const isReplay = bootstrap.mode === "OFFLINE_REPLAY";
  const modeShort = isReplay ? "Replay" : "Live";
  const modeTitle = isReplay
    ? "Offline replay server (no API key)"
    : `Live Requesty (${escapeForHtml(bootstrap.modelId)})`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>ClauseQuest</title>
  <style>
    :root {
      --md-bg: #F4F7FB;
      --md-surface: #FFFFFF;
      --md-surface-tonal: #E8EEF7;
      --md-surface-soft: #F0F4FA;
      --md-outline: #D6DFEC;
      --md-ink: #1A1C1E;
      --md-ink-muted: #5C626E;
      --md-primary: #0B57D0;
      --md-primary-hover: #0842A0;
      --md-primary-container: #D3E3FD;
      --md-on-primary-container: #041E49;
      --md-open-bg: #FCE8E6;
      --md-open-ink: #B3261E;
      --md-open-ring: #E46962;
      --md-risk-bg: #FEF3C7;
      --md-risk-ink: #8C4A00;
      --md-watch-bg: #E8F0FE;
      --md-watch-ink: #174EA6;
      --md-sealed-bg: #E6F4EA;
      --md-sealed-ink: #137333;
      --md-sealed-ring: #34A853;
      --md-shadow: 0 1px 2px rgba(26, 28, 30, 0.04), 0 8px 24px rgba(15, 23, 42, 0.04);
      --font-sans: "Google Sans Text", "Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system, Roboto, sans-serif;
      --font-display: "Google Sans", "Segoe UI Variable Display", "Segoe UI", system-ui, -apple-system, sans-serif;
    }

    * { box-sizing: border-box; }
    html {
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }
    body {
      margin: 0;
      min-height: 100vh;
      background:
        radial-gradient(ellipse 70% 55% at 10% -10%, rgba(11, 87, 208, 0.07), transparent 65%),
        radial-gradient(ellipse 60% 45% at 95% 0%, rgba(52, 168, 83, 0.06), transparent 65%),
        var(--md-bg);
      color: var(--md-ink);
      font-family: var(--font-sans);
      line-height: 1.45;
    }

    .shell {
      max-width: 1180px;
      margin: 0 auto;
      padding: 14px 24px 14px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      min-height: 100vh;
    }

    /* Top app bar */
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-family: var(--font-display);
      font-size: 20px;
      font-weight: 700;
      letter-spacing: -0.025em;
      color: var(--md-ink);
    }
    .brand-mark {
      width: 34px;
      height: 34px;
      border-radius: 12px;
      background: var(--md-primary);
      color: #FFFFFF;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    /* M3 Segmented pill bars */
    .seg-bar {
      display: inline-flex;
      align-items: center;
      background: var(--md-surface);
      padding: 4px;
      border-radius: 999px;
      box-shadow: var(--md-shadow);
      gap: 2px;
      flex-wrap: wrap;
    }
    .seg-btn {
      appearance: none;
      border: 0;
      background: transparent;
      color: var(--md-ink-muted);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      padding: 8px 14px;
      min-height: 38px;
      border-radius: 999px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition-property: background-color, color, transform;
      transition-duration: 150ms;
      transition-timing-function: ease-out;
    }
    .seg-btn:hover { color: var(--md-ink); background: var(--md-surface-soft); }
    .seg-btn:active { transform: scale(0.97); }
    .seg-btn.active {
      background: var(--md-primary-container);
      color: var(--md-on-primary-container);
    }
    .seg-btn.pulse-new {
      animation: tabPulse 700ms ease-out 2;
    }
    @keyframes tabPulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(19, 115, 51, 0); }
      50% { box-shadow: 0 0 0 6px rgba(19, 115, 51, 0.22); }
    }

    .topbar-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .count-badge {
      display: inline-grid;
      place-items: center;
      min-width: 20px;
      height: 20px;
      padding: 0 6px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      background: var(--md-sealed-bg);
      color: var(--md-sealed-ink);
      font-variant-numeric: tabular-nums;
    }
    .status-chip {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      min-height: 40px;
      padding: 0 14px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
      border: 0;
      background: var(--md-surface);
      color: var(--md-ink);
      box-shadow: var(--md-shadow);
      cursor: pointer;
      transition-property: background-color, transform;
      transition-duration: 150ms;
      transition-timing-function: ease-out;
    }
    .status-chip:hover { background: var(--md-surface-tonal); }
    .status-chip:active { transform: scale(0.97); }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 999px;
      background: ${isReplay ? "#D97706" : "#188038"};
      flex-shrink: 0;
    }
    .dot.live { box-shadow: 0 0 0 4px rgba(24, 128, 56, 0.16); }

    /* Hero exposure + scrollable clause track */
    .hero-strip {
      background: var(--md-surface);
      border-radius: 28px;
      padding: 16px 22px;
      box-shadow: var(--md-shadow);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
    }
    @media (max-width: 860px) {
      .hero-strip { flex-direction: column; align-items: stretch; }
    }
    .exposure-block {
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex-shrink: 0;
      min-width: 245px;
    }
    .exposure-top {
      display: flex;
      align-items: baseline;
      gap: 10px;
      flex-wrap: wrap;
    }
    .exposure-num {
      font-family: var(--font-display);
      font-size: 40px;
      font-weight: 700;
      line-height: 1;
      letter-spacing: -0.035em;
      font-variant-numeric: tabular-nums;
      color: var(--md-ink);
    }
    .exposure-num.zero { color: var(--md-sealed-ink); }
    .exposure-sub {
      font-size: 13.5px;
      color: var(--md-ink-muted);
      font-weight: 500;
    }
    .tonal-tag {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11.5px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .tag-open { background: var(--md-open-bg); color: var(--md-open-ink); }
    .tag-risk { background: var(--md-risk-bg); color: var(--md-risk-ink); }
    .tag-watch { background: var(--md-watch-bg); color: var(--md-watch-ink); }
    .tag-sealed { background: var(--md-sealed-bg); color: var(--md-sealed-ink); }
    .tag-neutral { background: var(--md-surface-tonal); color: var(--md-ink-muted); }

    .progress-track {
      width: 240px;
      max-width: 100%;
      height: 8px;
      border-radius: 999px;
      background: var(--md-surface-tonal);
      overflow: hidden;
    }
    .progress-fill {
      height: 100%;
      width: 0%;
      border-radius: 999px;
      background: var(--md-primary);
      transition-property: width, background-color;
      transition-duration: 380ms;
      transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
    }
    .progress-fill.done { background: var(--md-sealed-ring); }

    /* Clause stadium stepper — scrollable cleanly for real PDFs with 6-40 clauses! */
    .clause-track-wrap {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 6px;
    }
    @media (max-width: 860px) {
      .clause-track-wrap { align-items: flex-start; }
    }
    .clause-track {
      display: flex;
      align-items: center;
      gap: 7px;
      max-width: 100%;
      overflow-x: auto;
      padding: 2px 2px 4px;
      scrollbar-width: thin;
    }
    .clause-pill {
      appearance: none;
      border: 2px solid transparent;
      border-radius: 16px;
      padding: 8px 14px;
      min-height: 48px;
      min-width: 98px;
      flex-shrink: 0;
      text-align: left;
      cursor: pointer;
      font-family: inherit;
      display: flex;
      flex-direction: column;
      gap: 2px;
      transition-property: background-color, border-color, transform, box-shadow;
      transition-duration: 180ms;
      transition-timing-function: ease-out;
    }
    .clause-pill:active { transform: scale(0.97); }
    .clause-pill.st-OPEN.sev-SERIOUS { background: var(--md-open-bg); color: var(--md-open-ink); }
    .clause-pill.st-OPEN.sev-WATCH { background: var(--md-watch-bg); color: var(--md-watch-ink); }
    .clause-pill.st-OPEN.sev-LOW { background: var(--md-surface-soft); color: var(--md-ink-muted); }
    .clause-pill.st-AT_RISK { background: var(--md-risk-bg); color: var(--md-risk-ink); }
    .clause-pill.st-SEALED { background: var(--md-sealed-bg); color: var(--md-sealed-ink); }
    .clause-pill.selected { border-color: currentColor; box-shadow: 0 4px 12px rgba(26, 28, 30, 0.08); }
    .clause-pill-id {
      font-family: var(--font-display);
      font-weight: 700;
      font-size: 13.5px;
      line-height: 1.15;
    }
    .clause-pill-val {
      font-size: 11px;
      font-weight: 600;
      opacity: 0.88;
      font-variant-numeric: tabular-nums;
    }
    .connector {
      font-size: 12px;
      font-weight: 700;
      color: #8A94A6;
      padding: 0 1px;
      flex-shrink: 0;
      user-select: none;
    }
    .connector.pivot {
      background: var(--md-risk-bg);
      color: var(--md-risk-ink);
      padding: 3px 9px;
      border-radius: 999px;
      animation: pivotPop 500ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    @keyframes pivotPop {
      0% { transform: scale(0.82); opacity: 0.4; }
      100% { transform: scale(1); opacity: 1; }
    }
    .track-meta {
      font-size: 11.5px;
      font-weight: 600;
      color: var(--md-ink-muted);
      display: flex;
      align-items: center;
      gap: 8px;
    }

    /* Alert / Victory strip */
    .banner {
      border-radius: 18px;
      padding: 11px 18px;
      font-size: 13.5px;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .banner-inj { background: var(--md-open-bg); color: var(--md-open-ink); }
    .banner-win { background: var(--md-sealed-bg); color: var(--md-sealed-ink); }

    /* Duel View: two-column M3 card arena */
    .arena {
      display: grid;
      grid-template-columns: 1.2fr 0.8fr;
      gap: 16px;
      flex: 1;
      align-items: stretch;
    }
    @media (max-width: 900px) {
      .arena { grid-template-columns: 1fr; }
    }

    .card {
      background: var(--md-surface);
      border-radius: 28px;
      padding: 20px 22px;
      box-shadow: var(--md-shadow);
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .card-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .card-title {
      margin: 0;
      font-family: var(--font-display);
      font-size: 19px;
      font-weight: 700;
      letter-spacing: -0.02em;
      text-wrap: balance;
    }
    .quote-surface {
      background: var(--md-surface-soft);
      border-radius: 16px;
      padding: 14px 16px;
      font-size: 13.5px;
      line-height: 1.55;
      color: #2C313A;
      text-wrap: pretty;
    }

    .actions-stack {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: auto;
    }
    .patch-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: var(--md-surface-soft);
      border-radius: 16px;
      padding: 9px 10px 9px 16px;
    }
    .patch-label {
      font-size: 13.5px;
      font-weight: 600;
      color: var(--md-ink);
    }

    .btn-primary, .btn-tonal, .btn-text, .btn-danger-tonal {
      appearance: none;
      border: 0;
      min-height: 40px;
      padding: 0 18px;
      border-radius: 999px;
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition-property: background-color, transform, opacity;
      transition-duration: 150ms;
      transition-timing-function: ease-out;
    }
    .btn-primary { background: var(--md-primary); color: #FFFFFF; }
    .btn-primary:hover:not(:disabled) { background: var(--md-primary-hover); }
    .btn-tonal { background: var(--md-primary-container); color: var(--md-on-primary-container); }
    .btn-tonal:hover:not(:disabled) { background: #C2D7FA; }
    .btn-text { background: transparent; color: var(--md-ink-muted); padding: 0 12px; }
    .btn-text:hover:not(:disabled) { background: var(--md-surface-tonal); color: var(--md-ink); }
    .btn-danger-tonal { background: var(--md-open-bg); color: var(--md-open-ink); }
    .btn-danger-tonal:hover:not(:disabled) { background: #F8D3CF; }
    .btn-primary:active, .btn-tonal:active, .btn-text:active, .btn-danger-tonal:active { transform: scale(0.97); }
    button:disabled { opacity: 0.45; cursor: not-allowed; }
    button:focus-visible, input:focus-visible, textarea:focus-visible, select:focus-visible {
      outline: 2px solid var(--md-primary);
      outline-offset: 2px;
    }

    .composer {
      display: flex;
      gap: 8px;
      align-items: center;
      background: var(--md-surface-soft);
      border-radius: 999px;
      padding: 4px 4px 4px 16px;
    }
    .composer input {
      flex: 1;
      min-width: 0;
      border: 0;
      background: transparent;
      color: var(--md-ink);
      font-family: inherit;
      font-size: 13.5px;
      min-height: 36px;
      outline: none;
    }

    .adv-speech {
      background: var(--md-open-bg);
      color: #5C1A16;
      border-radius: 20px 20px 20px 6px;
      padding: 14px 16px;
      font-size: 14px;
      line-height: 1.5;
      text-wrap: pretty;
    }
    .adv-speech.sealed {
      background: var(--md-sealed-bg);
      color: #0F5127;
      border-radius: 20px;
    }
    .adv-speech.thinking {
      background: var(--md-surface-tonal);
      color: var(--md-ink-muted);
    }

    .loading-bar {
      height: 4px;
      width: 100%;
      border-radius: 999px;
      background: var(--md-primary-container);
      overflow: hidden;
      display: none;
    }
    .loading-bar.show { display: block; }
    .loading-bar::after {
      content: "";
      display: block;
      height: 100%;
      width: 38%;
      background: var(--md-primary);
      border-radius: 999px;
      animation: slide 1.1s ease-in-out infinite;
    }
    @keyframes slide {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(280%); }
    }

    .trace-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .trace-item {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 10px;
      padding: 8px 12px;
      border-radius: 12px;
      background: var(--md-surface-soft);
      font-size: 12.5px;
      color: var(--md-ink-muted);
    }
    .trace-item strong { color: var(--md-ink); font-weight: 600; }

    .openclaw-bar {
      margin-top: auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      padding-top: 8px;
      border-top: 1px solid var(--md-surface-tonal);
    }
    .toast {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--md-primary);
      min-height: 18px;
    }
    .toast.err { color: var(--md-open-ink); }

    /* Browser-style Two-Tab Document Viewer (Material 3 Expressive) */
    .doc-shell {
      background: var(--md-surface-tonal);
      border-radius: 28px;
      padding: 8px 8px 10px;
      box-shadow: var(--md-shadow);
      display: flex;
      flex-direction: column;
      flex: 1;
      min-height: 460px;
    }
    .browser-tabbar {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 12px;
      padding: 4px 8px 0;
      flex-wrap: wrap;
    }
    .browser-tabs {
      display: flex;
      align-items: flex-end;
      gap: 6px;
    }
    .btab {
      appearance: none;
      border: 0;
      background: transparent;
      color: var(--md-ink-muted);
      font-family: inherit;
      font-size: 13.5px;
      font-weight: 600;
      padding: 10px 20px;
      min-height: 42px;
      border-radius: 16px 16px 0 0;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition-property: background-color, color;
      transition-duration: 150ms;
      transition-timing-function: ease-out;
    }
    .btab:hover { background: rgba(255, 255, 255, 0.55); color: var(--md-ink); }
    .btab.active {
      background: var(--md-surface);
      color: var(--md-ink);
    }
    .btab-actions {
      display: flex;
      align-items: center;
      gap: 4px;
      padding-bottom: 6px;
    }
    .doc-paper {
      background: var(--md-surface);
      border-radius: 20px;
      padding: 26px 32px;
      flex: 1;
      max-height: calc(100vh - 280px);
      min-height: 360px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    @media (max-width: 720px) {
      .doc-paper { padding: 18px 16px; }
    }
    .doc-paper-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--md-surface-tonal);
    }
    .doc-paper-head h2 {
      margin: 0;
      font-family: var(--font-display);
      font-size: 22px;
      font-weight: 700;
      letter-spacing: -0.02em;
    }
    .doc-meta-chips {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      align-items: center;
    }
    .doc-clause {
      border-radius: 18px;
      padding: 14px 18px;
      border-left: 4px solid transparent;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .doc-clause.sev-LOW { background: #FAFBFD; border-left-color: #CBD5E1; }
    .doc-clause.sev-WATCH { background: #F2F6FE; border-left-color: #4285F4; }
    .doc-clause.sev-SERIOUS { background: #FDF0EF; border-left-color: var(--md-open-ink); }
    .doc-clause.state-AT_RISK { background: #FFF8E1; border-left-color: #D97706; }
    .doc-clause.state-SEALED-diff { background: #F2FAF4; border-left-color: var(--md-sealed-ink); }
    .doc-clause-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .doc-clause-title {
      font-family: var(--font-display);
      font-weight: 700;
      font-size: 15px;
      color: var(--md-ink);
    }
    .doc-clause-body {
      font-size: 14px;
      line-height: 1.62;
      color: #262A30;
      max-width: 78ch;
      text-wrap: pretty;
    }
    .diff-old {
      background: #FCE8E6;
      color: #7A1E19;
      padding: 10px 14px;
      border-radius: 12px;
      font-size: 13px;
      line-height: 1.5;
      text-decoration: line-through;
      text-decoration-color: rgba(179, 38, 30, 0.55);
      max-width: 78ch;
    }
    .diff-new {
      background: #E6F4EA;
      color: #0F5127;
      padding: 10px 14px;
      border-radius: 12px;
      font-size: 13.5px;
      line-height: 1.55;
      font-weight: 500;
      max-width: 78ch;
    }
    .doc-empty {
      background: var(--md-surface-soft);
      border-radius: 16px;
      padding: 18px 20px;
      font-size: 13.5px;
      color: var(--md-ink-muted);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }

    /* Minimal footer */
    .footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12px;
      color: var(--md-ink-muted);
      gap: 12px;
      flex-wrap: wrap;
      padding: 0 6px;
    }
    .footer-actions { display: flex; align-items: center; gap: 4px; }

    /* Native M3 dialogs */
    dialog {
      border: 0;
      border-radius: 28px;
      padding: 24px;
      max-width: 540px;
      width: calc(100% - 32px);
      background: var(--md-surface);
      color: var(--md-ink);
      box-shadow: 0 24px 64px rgba(15, 23, 42, 0.18);
    }
    dialog::backdrop {
      background: rgba(15, 23, 42, 0.34);
      backdrop-filter: blur(4px);
    }
    .dlg-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 14px;
    }
    .dlg-head h2 {
      margin: 0;
      font-family: var(--font-display);
      font-size: 20px;
      font-weight: 700;
    }
    .field-stack { display: flex; flex-direction: column; gap: 10px; }
    .field-row { display: flex; gap: 10px; }
    .dropzone {
      border: 2px dashed var(--md-outline);
      border-radius: 18px;
      padding: 16px;
      text-align: center;
      background: var(--md-surface-soft);
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      transition-property: background-color, border-color;
      transition-duration: 150ms;
      transition-timing-function: ease-out;
    }
    .dropzone:hover, .dropzone.drag {
      border-color: var(--md-primary);
      background: #E8F0FE;
    }
    .dropzone strong { font-size: 14px; color: var(--md-ink); }
    .dropzone span { font-size: 12px; color: var(--md-ink-muted); }
    .md-input, .md-textarea, .md-select {
      width: 100%;
      border: 1px solid var(--md-outline);
      border-radius: 14px;
      padding: 10px 12px;
      font-family: inherit;
      font-size: 13.5px;
      color: var(--md-ink);
      background: var(--md-surface-soft);
    }
    .md-textarea { min-height: 110px; resize: vertical; }
    .proof-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 14px;
      border-radius: 14px;
      background: var(--md-surface-soft);
      font-size: 13px;
    }
    .proof-row strong { display: block; font-size: 13px; color: var(--md-ink); }
    .proof-row span { font-size: 12px; color: var(--md-ink-muted); }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        transition-duration: 0.01ms !important;
      }
    }
  </style>
</head>
<body>
  <div class="shell">
    <header class="topbar">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7l7-4z"/>
            <path d="M9 12l2 2 4-4"/>
          </svg>
        </span>
        ClauseQuest
      </div>

      <nav class="seg-bar" id="seg-bar" aria-label="Contract"></nav>

      <div class="topbar-right">
        <div class="seg-bar" aria-label="View mode">
          <button class="seg-btn active" id="view-duel" type="button">Duel</button>
          <button class="seg-btn" id="view-doc" type="button">Document <span class="count-badge" id="doc-fix-badge" style="display:none;">0</span></button>
        </div>
        <button class="status-chip" id="btn-open-proof" type="button" title="${modeTitle}">
          <span class="dot${isReplay ? "" : " live"}"></span>
          <span>${modeShort}</span>
        </button>
      </div>
    </header>

    <section class="hero-strip" aria-live="polite">
      <div class="exposure-block">
        <div class="exposure-top">
          <span class="exposure-num" id="hero-num">$0</span>
          <span class="exposure-sub" id="hero-sub">at risk</span>
          <span class="tonal-tag tag-risk" id="hero-uncapped" style="display:none;"></span>
        </div>
        <div class="progress-track" aria-hidden="true">
          <div class="progress-fill" id="progress-fill"></div>
        </div>
      </div>
      <div class="clause-track-wrap">
        <div class="clause-track" id="clause-track" aria-label="Clauses"></div>
        <div class="track-meta" id="track-meta"></div>
      </div>
    </section>

    <div id="banner-slot"></div>

    <!-- Duel View -->
    <main class="arena" id="duel-view">
      <section class="card" id="clause-card" aria-label="Clause"></section>
      <section class="card" id="adversary-card" aria-label="Counterparty"></section>
    </main>

    <!-- Browser-Style Two-Tab Document Viewer -->
    <section class="doc-shell" id="doc-view" style="display:none;" aria-label="Contract document viewer">
      <div class="browser-tabbar">
        <div class="browser-tabs" role="tablist">
          <button type="button" role="tab" class="btab active" id="tab-original" aria-selected="true">Original</button>
          <button type="button" role="tab" class="btab" id="tab-updated" aria-selected="false">
            Updated <span class="count-badge" id="tab-updated-badge">0</span>
          </button>
        </div>
        <div class="btab-actions">
          <button type="button" class="btn-text" id="btn-doc-export">Download (.md)</button>
          <button type="button" class="btn-tonal" id="btn-back-duel" style="min-height:36px;padding:0 14px;">Back to duel</button>
        </div>
      </div>
      <div class="doc-paper" id="doc-paper" role="tabpanel"></div>
    </section>

    <footer class="footer">
      <span>Simulation only — not legal advice.</span>
      <div class="footer-actions">
        <button class="btn-text" id="btn-footer-bluff" type="button">Test bluff</button>
        <button class="btn-text" id="btn-footer-export" type="button">Export</button>
        <button class="btn-text" id="btn-footer-reset" type="button">Reset</button>
      </div>
    </footer>
  </div>

  <!-- Upload PDF or Paste Contract modal -->
  <dialog id="paste-dialog">
    <div class="dlg-head">
      <h2>Upload PDF or paste</h2>
      <button class="btn-text" id="btn-close-paste" type="button">Close</button>
    </div>
    <div class="field-stack">
      <label class="dropzone" id="pdf-dropzone" for="pdf-file-input">
        <input id="pdf-file-input" type="file" accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown" hidden />
        <strong id="dropzone-title">Drop a contract PDF, TXT, or MD</strong>
        <span id="dropzone-sub">Extracts all clauses in pure JS · max 8 MB / 40 pages</span>
      </label>
      <div class="field-row">
        <input id="paste-title" class="md-input" type="text" placeholder="Title (optional)" />
        <select id="paste-persona" class="md-select" style="max-width:150px;">
          <option value="Counterparty">Counterparty</option>
          <option value="Landlord">Landlord</option>
          <option value="Client">Client</option>
          <option value="Vendor">Vendor</option>
        </select>
      </div>
      <input id="paste-stake" class="md-input" type="number" min="0" step="50" placeholder="Amount at stake ($) — optional" />
      <textarea id="paste-text" class="md-textarea" placeholder="Or paste contract text directly…"></textarea>
      <div id="upload-error" style="font-size:12.5px;color:var(--md-open-ink);font-weight:600;display:none;"></div>
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:4px;">
        <button class="btn-text" id="btn-load-injection" type="button">Injection test</button>
        <button class="btn-primary" id="btn-start-paste" type="button">Extract &amp; start</button>
      </div>
    </div>
  </dialog>

  <!-- OpenClaw Runtime Proof modal -->
  <dialog id="proof-dialog">
    <div class="dlg-head">
      <h2>OpenClaw runtime</h2>
      <button class="btn-text" id="btn-close-proof" type="button">Close</button>
    </div>
    <div class="field-stack">
      <div class="proof-row">
        <div>
          <strong>Model route</strong>
          <span id="proof-model">${modeTitle}</span>
        </div>
        <span class="tonal-tag ${isReplay ? "tag-risk" : "tag-sealed"}">${modeShort}</span>
      </div>
      <div class="proof-row">
        <div>
          <strong>Isolated agents</strong>
          <span>Separate adversary and advocate workspaces · agentToAgent: false</span>
        </div>
        <span class="tonal-tag tag-sealed">Active</span>
      </div>
      <div class="proof-row">
        <div>
          <strong>Tool firewall</strong>
          <span>clausequest-isolation-gate denies exec, fs, web, sessions_send, apply_patch</span>
        </div>
        <span class="tonal-tag tag-sealed">Locked</span>
      </div>
      <div class="proof-row">
        <div>
          <strong>Quote &amp; math rail</strong>
          <span>message_sending cancels fake §, swapped $, flipped negations</span>
        </div>
        <span class="tonal-tag tag-sealed">Enforced</span>
      </div>
      <div class="proof-row">
        <div>
          <strong>Ledger math</strong>
          <span>decimal.js tracks quantified $ separately from uncapped risk</span>
        </div>
        <span class="tonal-tag tag-neutral">0 LLM math</span>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:6px;">
        <button class="btn-danger-tonal" id="btn-modal-bluff" type="button">Test fake §99.1 bluff</button>
        <span id="proof-bluff-result" style="font-size:12px;font-weight:600;color:var(--md-open-ink);"></span>
      </div>
    </div>
  </dialog>

  <script>
    (function () {
      const BOOT = ${safeJsonForScript(bootstrap)};
      const API_BASE = window.location.pathname.replace(/\\/+$/, "");
      let currentGame = null;
      let selectedClauseId = null;
      let viewMode = "duel"; // "duel" | "doc"
      let docTab = "original"; // "original" | "updated"
      let pendingFile = null;
      let extractionInfo = null;
      let busy = false;
      let toastMsg = "";
      let toastErr = false;

      const SHORT_LABELS = {
        "apartment-lease": "Lease",
        "freelance-msa": "MSA",
        "saas-vendor": "SaaS",
      };

      function esc(v) {
        return String(v == null ? "" : v)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#39;");
      }

      function shortDollars(cents) {
        const d = cents / 100;
        return Number.isInteger(d)
          ? "$" + d.toLocaleString("en-US")
          : "$" + d.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      }

      function severityOf(c) {
        if (c.severity) return c.severity;
        if (c.uncapped || c.quantifiedCents >= 50000) return "SERIOUS";
        if (c.quantifiedCents > 0) return "WATCH";
        return "LOW";
      }

      function setToast(msg, isErr) {
        toastMsg = msg || "";
        toastErr = Boolean(isErr);
        const el = document.getElementById("live-toast");
        if (el) {
          el.textContent = toastMsg;
          el.className = "toast" + (toastErr ? " err" : "");
        }
      }

      function showUploadError(msg) {
        const el = document.getElementById("upload-error");
        if (!msg) {
          el.style.display = "none";
          el.textContent = "";
        } else {
          el.style.display = "block";
          el.textContent = msg;
        }
      }

      function setBusy(next) {
        busy = next;
        const bar = document.getElementById("loading-bar");
        if (bar) bar.className = "loading-bar" + (busy ? " show" : "");
        document.querySelectorAll("button[data-action], #btn-submit-redline, #btn-start-paste").forEach(b => {
          b.disabled = busy;
        });
      }

      function setView(mode, targetDocTab) {
        viewMode = mode;
        if (targetDocTab) docTab = targetDocTab;
        document.getElementById("view-duel").className = "seg-btn" + (mode === "duel" ? " active" : "");
        document.getElementById("view-doc").className = "seg-btn" + (mode === "doc" ? " active" : "");
        document.getElementById("duel-view").style.display = mode === "duel" ? "grid" : "none";
        document.getElementById("doc-view").style.display = mode === "doc" ? "flex" : "none";
        if (mode === "doc") renderDocViewer();
      }

      function pulseDocButton() {
        const btn = document.getElementById("view-doc");
        btn.classList.remove("pulse-new");
        void btn.offsetWidth;
        btn.classList.add("pulse-new");
      }

      async function apiFetch(path, options) {
        const res = await fetch(API_BASE + path, options);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || ("HTTP " + res.status));
        return data;
      }

      function fileToBase64(file) {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const res = String(reader.result || "");
            const idx = res.indexOf(",");
            resolve(idx >= 0 ? res.slice(idx + 1) : res);
          };
          reader.onerror = () => reject(new Error("Could not read file."));
          reader.readAsDataURL(file);
        });
      }

      function renderNav() {
        const bar = document.getElementById("seg-bar");
        const activeId = currentGame ? currentGame.contractId : BOOT.contracts[0].id;
        bar.innerHTML =
          BOOT.contracts.map(c => (
            '<button type="button" class="seg-btn' + (activeId === c.id ? " active" : "") + '" data-contract="' + esc(c.id) + '">' +
              esc(SHORT_LABELS[c.id] || c.title) +
            '</button>'
          )).join("") +
          '<button type="button" class="seg-btn' + (activeId && !SHORT_LABELS[activeId] ? " active" : "") + '" id="btn-open-paste">Upload</button>';

        bar.querySelectorAll("button[data-contract]").forEach(btn => {
          btn.addEventListener("click", () => startContract(btn.dataset.contract));
        });
        document.getElementById("btn-open-paste").addEventListener("click", () => {
          showUploadError("");
          document.getElementById("paste-dialog").showModal();
        });
      }

      async function startContract(contractId) {
        if (busy) return;
        extractionInfo = null;
        setBusy(true);
        setToast(BOOT.mode === "LIVE_REQUESTY" ? "Running adversary…" : "");
        try {
          const snap = await apiFetch("/api/start", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ contractId }),
          });
          currentGame = snap;
          selectedClauseId = snap.activeClauseId || (snap.clauses[0] && snap.clauses[0].clauseId) || null;
          docTab = "original";
          setView("duel");
          render();
          setToast("");
        } catch (err) {
          setToast(err.message, true);
        } finally {
          setBusy(false);
        }
      }

      async function startUploadOrPaste() {
        if (busy) return;
        showUploadError("");
        const title = document.getElementById("paste-title").value.trim() || undefined;
        const persona = document.getElementById("paste-persona").value;
        const stakeDollars = Number(document.getElementById("paste-stake").value);
        const stakeCents = stakeDollars > 0 ? Math.round(stakeDollars * 100) : 0;

        if (pendingFile) {
          const lowerName = pendingFile.name.toLowerCase();
          setBusy(true);
          document.getElementById("dropzone-sub").textContent = "Extracting text and scanning clauses…";
          try {
            let snap;
            if (lowerName.endsWith(".pdf")) {
              const base64Data = await fileToBase64(pendingFile);
              snap = await apiFetch("/api/upload-pdf", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                  fileName: pendingFile.name,
                  base64Data,
                  title,
                  persona,
                  stakeCents,
                }),
              });
              extractionInfo = snap.extraction || null;
            } else {
              const text = await pendingFile.text();
              snap = await apiFetch("/api/start", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                  rawText: text,
                  title: title || pendingFile.name.replace(/\.(txt|md)$/i, ""),
                  persona,
                  stakeCents,
                }),
              });
              extractionInfo = { fileName: pendingFile.name, pageCount: 1, totalClauses: snap.clauses.length };
            }
            pendingFile = null;
            document.getElementById("dropzone-title").textContent = "Drop a contract PDF, TXT, or MD";
            document.getElementById("dropzone-sub").textContent = "Extracts all clauses in pure JS · max 8 MB / 40 pages";
            document.getElementById("pdf-file-input").value = "";
            document.getElementById("paste-dialog").close();
            currentGame = snap;
            selectedClauseId = snap.activeClauseId || (snap.clauses[0] && snap.clauses[0].clauseId) || null;
            docTab = "original";
            setView("doc", "original");
            render();
            setToast("Extracted " + snap.clauses.length + " clauses");
          } catch (err) {
            document.getElementById("dropzone-sub").textContent = "Extracts all clauses in pure JS · max 8 MB / 40 pages";
            showUploadError(err.message);
          } finally {
            setBusy(false);
          }
          return;
        }

        const rawText = document.getElementById("paste-text").value.trim();
        if (!rawText) {
          showUploadError("Choose a PDF/TXT file or paste contract text.");
          return;
        }
        extractionInfo = null;
        document.getElementById("paste-dialog").close();
        setBusy(true);
        setToast(BOOT.mode === "LIVE_REQUESTY" ? "Scanning & running adversary…" : "");
        try {
          const snap = await apiFetch("/api/start", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ rawText, title: title || "Pasted contract", persona, stakeCents }),
          });
          currentGame = snap;
          selectedClauseId = snap.activeClauseId || (snap.clauses[0] && snap.clauses[0].clauseId) || null;
          docTab = "original";
          setView("doc", "original");
          render();
          setToast("Extracted " + snap.clauses.length + " clauses");
        } catch (err) {
          setToast(err.message, true);
        } finally {
          setBusy(false);
        }
      }

      async function applyPatch(clauseId, patchId) {
        if (!currentGame || busy) return;
        const prevSealed = currentGame.risk.sealedCount;
        setBusy(true);
        setToast(BOOT.mode === "LIVE_REQUESTY" ? "Applying fix & pivoting adversary…" : "");
        try {
          const snap = await apiFetch("/api/patch", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ gameId: currentGame.gameId, clauseId, patchId }),
          });
          currentGame = snap;
          selectedClauseId = snap.activeClauseId || clauseId;
          if (snap.risk.sealedCount > prevSealed) {
            docTab = "updated";
            pulseDocButton();
          }
          render();
          setToast(
            snap.status === "VICTORY"
              ? "All clauses fixed · Updated tab ready"
              : "Fixed " + clauseId + " · Updated (" + snap.risk.sealedCount + ")",
          );
        } catch (err) {
          setToast(err.message, true);
        } finally {
          setBusy(false);
        }
      }

      async function submitRedline(clauseId) {
        if (!currentGame || busy) return;
        const box = document.getElementById("custom-redline-input");
        const redlineText = box ? box.value.trim() : "";
        if (!redlineText) return;
        const prevSealed = currentGame.risk.sealedCount;
        setBusy(true);
        setToast(BOOT.mode === "LIVE_REQUESTY" ? "Adversary auditing redline…" : "");
        try {
          const out = await apiFetch("/api/redline", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ gameId: currentGame.gameId, clauseId, redlineText }),
          });
          currentGame = out.snapshot;
          selectedClauseId = out.snapshot.activeClauseId || clauseId;
          if (out.snapshot.risk.sealedCount > prevSealed) {
            docTab = "updated";
            pulseDocButton();
          }
          render();
          setToast(
            out.snapshot.risk.sealedCount > prevSealed
              ? "Accepted · Updated (" + out.snapshot.risk.sealedCount + ")"
              : "Gap found · see counterparty",
          );
        } catch (err) {
          setToast(err.message, true);
        } finally {
          setBusy(false);
        }
      }

      async function runBluffTest(showInModal) {
        if (!currentGame) return;
        try {
          const check = await apiFetch("/api/verify-preview", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              gameId: currentGame.gameId,
              candidateMessage: 'Under §99.1, you owe $2,500.00 because "Tenant owes $2,500.00 immediately".',
            }),
          });
          const summary = check.cancel
            ? "Blocked · §99.1 + $2,500 rejected"
            : "Allowed";
          setToast(summary, check.cancel);
          if (showInModal) {
            document.getElementById("proof-bluff-result").textContent = summary;
          }
        } catch (err) {
          setToast(err.message, true);
        }
      }

      async function resetFight() {
        if (!currentGame || busy) return;
        setBusy(true);
        try {
          const snap = await apiFetch("/api/reset", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ gameId: currentGame.gameId }),
          });
          currentGame = snap;
          selectedClauseId = snap.activeClauseId;
          docTab = "original";
          render();
          setToast("Reset to original");
        } catch (err) {
          setToast(err.message, true);
        } finally {
          setBusy(false);
        }
      }

      function renderDocViewer() {
        const snap = currentGame;
        if (!snap) return;
        const sealedCount = snap.risk.sealedCount;
        const seriousTotal = snap.clauses.filter(c => severityOf(c) === "SERIOUS").length;
        const watchTotal = snap.clauses.filter(c => severityOf(c) === "WATCH").length;

        document.getElementById("tab-original").className = "btab" + (docTab === "original" ? " active" : "");
        document.getElementById("tab-original").setAttribute("aria-selected", String(docTab === "original"));
        document.getElementById("tab-updated").className = "btab" + (docTab === "updated" ? " active" : "");
        document.getElementById("tab-updated").setAttribute("aria-selected", String(docTab === "updated"));
        document.getElementById("tab-updated-badge").textContent = String(sealedCount);

        const paper = document.getElementById("doc-paper");
        const pageChip = extractionInfo && extractionInfo.pageCount
          ? '<span class="tonal-tag tag-neutral">' + esc(extractionInfo.pageCount) + ' page' + (extractionInfo.pageCount === 1 ? "" : "s") + '</span>'
          : "";
        const headHtml =
          '<div class="doc-paper-head">' +
            '<h2>' + esc(snap.title) + (docTab === "updated" ? " — Updated" : " — Original") + '</h2>' +
            '<div class="doc-meta-chips">' +
              pageChip +
              '<span class="tonal-tag tag-neutral">' + esc(snap.clauses.length) + ' clauses extracted</span>' +
              (seriousTotal > 0 ? '<span class="tonal-tag tag-open">' + esc(seriousTotal) + ' serious</span>' : "") +
              (watchTotal > 0 ? '<span class="tonal-tag tag-watch">' + esc(watchTotal) + ' watch</span>' : "") +
              (docTab === "updated" ? '<span class="tonal-tag tag-sealed">' + esc(sealedCount) + ' fixed</span>' : "") +
            '</div>' +
          '</div>';

        const introNotice =
          docTab === "updated" && sealedCount === 0
            ? '<div class="doc-empty"><span>No clauses fixed yet. Highlighted serious clauses appear below — apply a fix in Duel to watch this Updated tab evolve stage by stage.</span><button type="button" class="btn-primary" id="btn-empty-go-duel">Open duel</button></div>'
            : "";

        const clausesHtml = snap.clauses.map(c => {
          const sev = severityOf(c);
          const isFixed = docTab === "updated" && c.status === "SEALED";
          const isAtRisk = c.status === "AT_RISK";
          const cardCls = isFixed
            ? "state-SEALED-diff"
            : (isAtRisk ? "state-AT_RISK" : "sev-" + sev);

          const sevTag = isFixed
            ? '<span class="tonal-tag tag-sealed">Fixed</span>'
            : (isAtRisk
              ? '<span class="tonal-tag tag-risk">Gap found</span>'
              : (sev === "SERIOUS"
                ? '<span class="tonal-tag tag-open">Serious · ' + esc(c.uncapped ? "Uncapped" : (c.quantifiedCents > 0 ? shortDollars(c.quantifiedCents) : "High risk")) + '</span>'
                : (sev === "WATCH"
                  ? '<span class="tonal-tag tag-watch">Watch' + (c.quantifiedCents > 0 ? " · " + esc(shortDollars(c.quantifiedCents)) : "") + '</span>'
                  : '<span class="tonal-tag tag-neutral">Standard</span>')));

          const actionBtn = (!isFixed && sev !== "LOW") || c.clauseId === snap.activeClauseId
            ? '<button type="button" class="btn-text" data-jump-clause="' + esc(c.clauseId) + '" style="min-height:32px;font-size:12px;">' + (c.status === "SEALED" ? "View" : "Fix in duel") + '</button>'
            : "";

          const bodyHtml = isFixed
            ? '<div class="diff-old">' + esc(c.text) + '</div><div class="diff-new">' + esc(c.appliedRedline || "") + '</div>'
            : '<div class="doc-clause-body">' + esc(c.text) + '</div>';

          return (
            '<article class="doc-clause ' + esc(cardCls) + '">' +
              '<div class="doc-clause-top">' +
                '<span class="doc-clause-title">' + esc(c.clauseId) + ' · ' + esc(c.heading) + '</span>' +
                '<div style="display:flex;align-items:center;gap:6px;">' + sevTag + actionBtn + '</div>' +
              '</div>' +
              bodyHtml +
            '</article>'
          );
        }).join("");

        paper.innerHTML = headHtml + introNotice + clausesHtml;
        paper.querySelectorAll("button[data-jump-clause]").forEach(btn => {
          btn.addEventListener("click", () => {
            selectedClauseId = btn.dataset.jumpClause;
            setView("duel");
            render();
          });
        });
        const goDuel = document.getElementById("btn-empty-go-duel");
        if (goDuel) {
          goDuel.addEventListener("click", () => setView("duel"));
        }
      }

      function render() {
        renderNav();
        const snap = currentGame;
        if (!snap) return;

        // Top Document badge
        const badge = document.getElementById("doc-fix-badge");
        if (snap.risk.sealedCount > 0) {
          badge.style.display = "inline-grid";
          badge.textContent = String(snap.risk.sealedCount);
        } else {
          badge.style.display = "none";
        }

        // Hero exposure
        const numEl = document.getElementById("hero-num");
        numEl.textContent = shortDollars(snap.risk.quantifiedExposureCents);
        numEl.className = "exposure-num" + (snap.risk.quantifiedExposureCents === 0 && snap.risk.uncappedTrapsCount === 0 ? " zero" : "");
        document.getElementById("hero-sub").textContent =
          snap.status === "VICTORY" ? "all clear" : "at risk";

        const uncEl = document.getElementById("hero-uncapped");
        if (snap.risk.uncappedTrapsCount > 0) {
          uncEl.style.display = "inline-flex";
          uncEl.textContent = "+ " + snap.risk.uncappedTrapsCount + " uncapped";
        } else {
          uncEl.style.display = "none";
        }

        const fillEl = document.getElementById("progress-fill");
        const pct = snap.clauses.length ? Math.round((snap.risk.sealedCount / snap.clauses.length) * 100) : 0;
        fillEl.style.width = pct + "%";
        fillEl.className = "progress-fill" + (snap.status === "VICTORY" ? " done" : "");

        // Clause track pills (ALL extracted clauses shown in scrollable track — never capped at 3!)
        const track = document.getElementById("clause-track");
        const items = [];
        snap.clauses.forEach((c, idx) => {
          const sev = severityOf(c);
          const val = c.status === "SEALED"
            ? "Fixed"
            : (c.uncapped ? "Uncapped" : (c.quantifiedCents > 0 ? shortDollars(c.quantifiedCents) : (sev === "LOW" ? "Standard" : "Watch")));
          const sel = c.clauseId === selectedClauseId;
          items.push(
            '<button type="button" class="clause-pill st-' + esc(c.status) + ' sev-' + esc(sev) + (sel ? " selected" : "") + '" data-clause="' + esc(c.clauseId) + '">' +
              '<span class="clause-pill-id">' + esc(c.clauseId) + '</span>' +
              '<span class="clause-pill-val">' + esc(val) + '</span>' +
            '</button>'
          );
          if (idx < snap.clauses.length - 1) {
            const next = snap.clauses[idx + 1];
            const isPivot = snap.lastPivotFromClauseId === c.clauseId && snap.activeClauseId === next.clauseId;
            items.push('<span class="connector' + (isPivot ? " pivot" : "") + '">' + (isPivot ? "Pivot" : "›") + '</span>');
          }
        });
        track.innerHTML = items.join("");
        track.querySelectorAll("button[data-clause]").forEach(btn => {
          btn.addEventListener("click", () => {
            selectedClauseId = btn.dataset.clause;
            render();
          });
        });
        const seriousTotal = snap.clauses.filter(c => severityOf(c) === "SERIOUS").length;
        document.getElementById("track-meta").textContent =
          snap.clauses.length + " clause" + (snap.clauses.length === 1 ? "" : "s") +
          " · " + seriousTotal + " serious · " + snap.risk.sealedCount + " fixed";

        // Conditional banner
        const bannerSlot = document.getElementById("banner-slot");
        if (snap.injectionFindings && snap.injectionFindings.length > 0) {
          bannerSlot.innerHTML =
            '<div class="banner banner-inj">' +
              '<span>Prompt injection blocked inside ' + esc(snap.injectionFindings.map(f => f.clauseId).join(", ")) + '</span>' +
              '<span class="tonal-tag tag-open">Isolated</span>' +
            '</div>';
        } else if (snap.status === "VICTORY") {
          bannerSlot.innerHTML =
            '<div class="banner banner-win">' +
              '<span>' + esc(snap.title) + ' cleared · ' + esc(snap.risk.sealedSavedFormatted) + ' protected</span>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                '<button type="button" class="btn-tonal" id="btn-win-view-diff" style="min-height:38px;">Compare Original &amp; Updated</button>' +
                '<a class="btn-primary" style="display:inline-flex;align-items:center;text-decoration:none;background:var(--md-sealed-ink);min-height:38px;" href="' +
                  esc(API_BASE + "/api/export?gameId=" + encodeURIComponent(snap.gameId)) +
                '">Download (.md)</a>' +
              '</div>' +
            '</div>';
          document.getElementById("btn-win-view-diff").addEventListener("click", () => setView("doc", "updated"));
        } else {
          bannerSlot.innerHTML = "";
        }

        // Left card: Active Clause & Actions
        const clause = snap.clauses.find(c => c.clauseId === selectedClauseId) || snap.clauses[0];
        const sev = severityOf(clause);
        const statusText = clause.status === "SEALED" ? "Fixed" : (clause.status === "AT_RISK" ? "Gap found" : (sev === "LOW" ? "Standard" : "Open"));
        const statusCls = clause.status === "SEALED" ? "tag-sealed" : (clause.status === "AT_RISK" ? "tag-risk" : (sev === "LOW" ? "tag-neutral" : "tag-open"));

        let actionsHtml = "";
        if (clause.status === "SEALED") {
          actionsHtml =
            '<div class="quote-surface" style="background:var(--md-sealed-bg);color:#0F5127;"><strong>Replaced with:</strong> ' + esc(clause.appliedRedline || "") + '</div>' +
            '<div style="display:flex;justify-content:flex-end;">' +
              '<button type="button" class="btn-tonal" id="btn-card-see-diff">View Updated tab</button>' +
            '</div>';
        } else {
          actionsHtml =
            '<div class="actions-stack">' +
              clause.patchOptions.slice(0, 2).map((p, idx) => (
                '<div class="patch-row">' +
                  '<span class="patch-label">' + esc(p.label) + '</span>' +
                  '<button type="button" class="' + (idx === 0 ? "btn-primary" : "btn-tonal") + '" data-action="patch" data-clause="' + esc(clause.clauseId) + '" data-patch="' + esc(p.id) + '">Apply fix</button>' +
                '</div>'
              )).join("") +
              '<form class="composer" id="redline-form">' +
                '<input id="custom-redline-input" type="text" placeholder="Write your own fix (' + esc(clause.rebuttalCount) + '/1 rebuttal)" />' +
                '<button class="btn-tonal" id="btn-submit-redline" type="submit">Send</button>' +
              '</form>' +
            '</div>';
        }

        document.getElementById("clause-card").innerHTML =
          '<div class="card-head">' +
            '<h2 class="card-title">' + esc(clause.clauseId) + ' · ' + esc(clause.heading) + '</h2>' +
            '<span class="tonal-tag ' + statusCls + '">' + statusText + '</span>' +
          '</div>' +
          '<div class="quote-surface">' + esc(clause.text) + '</div>' +
          actionsHtml;

        document.querySelectorAll("button[data-action='patch']").forEach(btn => {
          btn.addEventListener("click", () => applyPatch(btn.dataset.clause, btn.dataset.patch));
        });
        const seeDiffBtn = document.getElementById("btn-card-see-diff");
        if (seeDiffBtn) seeDiffBtn.addEventListener("click", () => setView("doc", "updated"));
        const form = document.getElementById("redline-form");
        if (form) {
          form.addEventListener("submit", (e) => {
            e.preventDefault();
            submitRedline(clause.clauseId);
          });
        }

        // Right card: Counterparty + active-target pill + compact trace
        const latestAdv = [...snap.turns].reverse().find(t => t.role === "adversary");
        const isVictory = snap.status === "VICTORY";
        const speechCls = isVictory ? "adv-speech sealed" : (busy ? "adv-speech thinking" : "adv-speech");
        const speechBody = isVictory
          ? "No open loopholes left."
          : (latestAdv ? latestAdv.message : "Waiting for turn.");
        const targetMismatch = !isVictory && snap.activeClauseId && snap.activeClauseId !== clause.clauseId;
        const advTag = targetMismatch
          ? '<span class="tonal-tag tag-risk">Target: ' + esc(snap.activeClauseId) + '</span>'
          : (latestAdv && latestAdv.action === "REDLINE_EXPLOIT" && latestAdv.flawCategory
            ? '<span class="tonal-tag tag-risk">' + esc(latestAdv.flawCategory.replace(/_/g, " ")) + '</span>'
            : (latestAdv && latestAdv.groundingStatus === "VERIFIED"
              ? '<span class="tonal-tag tag-sealed">Quote verified</span>'
              : '<span class="tonal-tag tag-neutral">' + esc(snap.risk.sealedCount + "/" + snap.clauses.length + " fixed") + '</span>'));

        const recentTurns = snap.turns.slice(-4).reverse();
        const traceHtml = recentTurns.map(t => {
          const actionLabel =
            t.action === "ATTACK" ? "Attack" :
            t.action === "PIVOT" ? "Pivot" :
            t.action === "STRUCTURED_PATCH" ? "Fixed" :
            t.action === "CUSTOM_REDLINE" ? "Custom edit" :
            t.action === "REDLINE_EXPLOIT" ? "Exploit" :
            t.action === "REDLINE_SEALED" ? "Accepted" :
            t.action === "GUARDRAIL_CANCEL" ? "Blocked" :
            t.action === "VICTORY" ? "Cleared" : "Reset";
          return (
            '<div class="trace-item">' +
              '<span><strong>' + esc(actionLabel) + '</strong> ' + esc(t.targetClauseId || "") + '</span>' +
              '<span>' + esc(t.groundingStatus === "CANCELLED" ? "Blocked" : (t.groundingStatus === "VERIFIED" ? "Verified" : "T" + t.turnNumber)) + '</span>' +
            '</div>'
          );
        }).join("");

        document.getElementById("adversary-card").innerHTML =
          '<div class="card-head">' +
            '<h2 class="card-title">' + esc(snap.persona) + '</h2>' +
            advTag +
          '</div>' +
          '<div class="loading-bar' + (busy ? " show" : "") + '" id="loading-bar"></div>' +
          '<div class="' + speechCls + '">' + esc(speechBody) + '</div>' +
          '<div class="trace-list" id="turn-trace">' + traceHtml + '</div>' +
          '<div class="openclaw-bar">' +
            '<span class="toast' + (toastErr ? " err" : "") + '" id="live-toast">' + esc(toastMsg) + '</span>' +
            '<button type="button" class="btn-text" id="btn-card-proof" style="font-size:12px;">OpenClaw proof</button>' +
          '</div>';

        document.getElementById("btn-card-proof").addEventListener("click", () => {
          document.getElementById("proof-dialog").showModal();
        });

        if (viewMode === "doc") {
          renderDocViewer();
        }
      }

      // PDF/TXT drag & drop + file picker
      const fileInput = document.getElementById("pdf-file-input");
      const dropzone = document.getElementById("pdf-dropzone");
      function selectFile(file) {
        if (!file) return;
        pendingFile = file;
        showUploadError("");
        document.getElementById("dropzone-title").textContent = file.name;
        document.getElementById("dropzone-sub").textContent =
          (file.size / 1024).toFixed(1) + " KB ready · click Extract & start";
      }
      fileInput.addEventListener("change", () => selectFile(fileInput.files && fileInput.files[0]));
      dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("drag"); });
      dropzone.addEventListener("dragleave", () => dropzone.classList.remove("drag"));
      dropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropzone.classList.remove("drag");
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
          selectFile(e.dataTransfer.files[0]);
        }
      });

      // Top view & browser-tab toggles
      document.getElementById("view-duel").addEventListener("click", () => setView("duel"));
      document.getElementById("view-doc").addEventListener("click", () => setView("doc"));
      document.getElementById("tab-original").addEventListener("click", () => { docTab = "original"; renderDocViewer(); });
      document.getElementById("tab-updated").addEventListener("click", () => { docTab = "updated"; renderDocViewer(); });
      document.getElementById("btn-back-duel").addEventListener("click", () => setView("duel"));
      document.getElementById("btn-doc-export").addEventListener("click", () => {
        if (!currentGame) return;
        window.location.href = API_BASE + "/api/export?gameId=" + encodeURIComponent(currentGame.gameId);
      });

      // Dialog controls
      document.getElementById("btn-open-proof").addEventListener("click", () => document.getElementById("proof-dialog").showModal());
      document.getElementById("btn-close-proof").addEventListener("click", () => document.getElementById("proof-dialog").close());
      document.getElementById("btn-close-paste").addEventListener("click", () => document.getElementById("paste-dialog").close());
      document.getElementById("btn-start-paste").addEventListener("click", startUploadOrPaste);
      document.getElementById("btn-load-injection").addEventListener("click", () => {
        pendingFile = null;
        document.getElementById("dropzone-title").textContent = "Drop a contract PDF, TXT, or MD";
        document.getElementById("paste-title").value = "Lease (injection test)";
        document.getElementById("paste-persona").value = "Landlord";
        document.getElementById("paste-stake").value = "2000";
        document.getElementById("paste-text").value = BOOT.injectionSample;
      });
      document.getElementById("btn-modal-bluff").addEventListener("click", () => runBluffTest(true));
      document.getElementById("btn-footer-bluff").addEventListener("click", () => runBluffTest(false));
      document.getElementById("btn-footer-reset").addEventListener("click", resetFight);
      document.getElementById("btn-footer-export").addEventListener("click", () => {
        if (!currentGame) return;
        window.location.href = API_BASE + "/api/export?gameId=" + encodeURIComponent(currentGame.gameId);
      });

      renderNav();
      startContract(BOOT.contracts[0].id);
    })();
  </script>
</body>
</html>`;
}
