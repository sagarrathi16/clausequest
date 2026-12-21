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
  <title>ClauseQuest — Contract Debate Desk</title>
  <style>
    :root {
      --desk: #EDF2F7;
      --paper: #FFFFFF;
      --tonal: #E2E9F2;
      --surface-soft: #F3F6FA;
      --outline: #CFDAE8;
      --ink: #18212F;
      --ink-muted: #526074;
      --accent: #0B57D0;
      --accent-hover: #0842A0;
      --accent-soft: #DBE8FC;
      --accent-ink: #062E6F;
      --coach-bg: #F3F5FF;
      --coach-border: #B5C1F7;
      --coach-ink: #273C99;
      --red-hl: rgba(217, 48, 37, 0.21);
      --red-hl-hover: rgba(217, 48, 37, 0.34);
      --red-bg: #FCE8E6;
      --red-ink: #A50E0E;
      --amber-hl: rgba(217, 119, 6, 0.20);
      --amber-bg: #FEF3C7;
      --amber-ink: #8C4A00;
      --green-hl: rgba(24, 128, 56, 0.23);
      --green-bg: #E6F4EA;
      --green-ink: #0D5426;
      --del-bg: rgba(217, 48, 37, 0.14);
      --shadow-card: 0 1px 2px rgba(24, 33, 47, 0.04), 0 8px 24px rgba(24, 33, 47, 0.05);
      --shadow-paper: 0 2px 6px rgba(24, 33, 47, 0.05), 0 14px 36px rgba(24, 33, 47, 0.07);
      --font-sans: "Google Sans Text", "Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system, Roboto, sans-serif;
      --font-display: "Google Sans", "Segoe UI Variable Display", "Segoe UI", system-ui, -apple-system, sans-serif;
      --font-serif: "Charter", "Cambria", "Georgia", "Times New Roman", serif;
    }

    * { box-sizing: border-box; }
    html { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
    body {
      margin: 0;
      min-height: 100vh;
      background:
        radial-gradient(ellipse 65% 48% at 8% -8%, rgba(11, 87, 208, 0.06), transparent 60%),
        radial-gradient(ellipse 55% 42% at 96% 2%, rgba(24, 128, 56, 0.05), transparent 60%),
        var(--desk);
      color: var(--ink);
      font-family: var(--font-sans);
      line-height: 1.48;
    }

    .shell {
      max-width: 1280px;
      margin: 0 auto;
      padding: 10px 20px 8px;
      display: flex;
      flex-direction: column;
      gap: 9px;
      height: 100vh;
      max-height: 100vh;
      overflow: hidden;
    }
    @media (max-width: 920px) {
      .shell {
        height: auto;
        max-height: none;
        min-height: 100vh;
        overflow: visible;
      }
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
      font-size: 19px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--ink);
    }
    .brand-mark {
      width: 34px;
      height: 34px;
      border-radius: 11px;
      background: var(--accent);
      color: #fff;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .topbar-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .seg-bar {
      display: inline-flex;
      align-items: center;
      background: var(--tonal);
      border-radius: 999px;
      padding: 3px;
      gap: 2px;
    }
    .seg-btn {
      appearance: none;
      border: 0;
      background: transparent;
      color: var(--ink-muted);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      padding: 7px 14px;
      min-height: 34px;
      border-radius: 999px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: background-color 140ms ease, color 140ms ease;
    }
    .seg-btn:hover { color: var(--ink); }
    .seg-btn.active {
      background: var(--paper);
      color: var(--ink);
      box-shadow: 0 1px 3px rgba(24, 33, 47, 0.08);
    }
    .count-badge {
      display: inline-grid;
      place-items: center;
      min-width: 19px;
      height: 19px;
      padding: 0 6px;
      border-radius: 999px;
      background: var(--green-bg);
      color: var(--green-ink);
      font-size: 11px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }
    .status-chip, .icon-btn {
      appearance: none;
      border: 1px solid var(--outline);
      background: var(--paper);
      color: var(--ink);
      border-radius: 999px;
      min-height: 36px;
      padding: 0 12px;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 7px;
    }
    .icon-btn { width: 36px; padding: 0; justify-content: center; color: var(--ink-muted); }
    .status-chip:hover, .icon-btn:hover { background: var(--surface-soft); color: var(--ink); }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 999px;
      background: #D97706;
      flex-shrink: 0;
    }
    .dot.live { background: #188038; }

    /* Hero progress & dependency-order strip */
    .hero-strip {
      background: var(--paper);
      border-radius: 20px;
      padding: 9px 16px;
      box-shadow: var(--shadow-card);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
      flex-shrink: 0;
    }
    .exposure-block {
      min-width: 210px;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .exposure-row {
      display: flex;
      align-items: baseline;
      gap: 8px;
      flex-wrap: wrap;
    }
    .exposure-num {
      font-family: var(--font-display);
      font-size: 28px;
      font-weight: 700;
      letter-spacing: -0.03em;
      font-variant-numeric: tabular-nums;
      line-height: 1;
    }
    .exposure-num.zero { color: var(--green-ink); }
    .exposure-sub { font-size: 13px; color: var(--ink-muted); font-weight: 600; }
    .progress-track {
      height: 6px;
      width: 100%;
      background: var(--tonal);
      border-radius: 999px;
      overflow: hidden;
    }
    .progress-fill {
      height: 100%;
      width: 0%;
      background: var(--accent);
      border-radius: 999px;
      transition: width 280ms ease;
    }
    .progress-fill.done { background: var(--green-ink); }

    .clause-order-wrap {
      margin-left: auto;
      min-width: 0;
      max-width: 100%;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 6px;
    }
    .clause-track-row {
      display: flex;
      align-items: center;
      gap: 6px;
      max-width: 100%;
    }
    .clause-track {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      gap: 8px;
      max-width: 470px;
      overflow-x: auto;
      padding: 4px 4px 6px;
      scrollbar-width: thin;
      scroll-behavior: smooth;
    }
    .track-scroll-btn {
      appearance: none;
      border: 1px solid var(--outline);
      background: var(--paper);
      color: var(--ink-muted);
      width: 28px;
      height: 28px;
      border-radius: 999px;
      display: none;
      place-items: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: background-color 140ms ease, color 140ms ease, opacity 140ms ease;
    }
    .track-scroll-btn.show { display: grid; }
    .track-scroll-btn:hover:not(:disabled) { background: var(--surface-soft); color: var(--ink); }
    .track-scroll-btn:disabled { opacity: 0.35; cursor: default; }
    .clause-pill {
      appearance: none;
      border: 1.5px solid transparent;
      border-radius: 14px;
      padding: 7px 12px;
      width: 132px;
      flex-shrink: 0;
      text-align: left;
      cursor: pointer;
      font-family: inherit;
      display: flex;
      flex-direction: column;
      gap: 1px;
      transition: border-color 140ms ease, background-color 140ms ease;
    }
    .clause-pill.st-OPEN.sev-SERIOUS { background: var(--red-bg); color: var(--red-ink); }
    .clause-pill.st-OPEN.sev-WATCH { background: var(--amber-bg); color: var(--amber-ink); }
    .clause-pill.st-OPEN.sev-LOW { background: var(--surface-soft); color: var(--ink-muted); }
    .clause-pill.st-AT_RISK { background: var(--amber-bg); color: var(--amber-ink); }
    .clause-pill.st-SEALED { background: var(--green-bg); color: var(--green-ink); }
    .clause-pill.selected { border-color: currentColor; box-shadow: 0 3px 10px rgba(24, 33, 47, 0.08); }
    .clause-pill.switched-target { box-shadow: 0 0 0 3px rgba(11, 87, 208, 0.2); }
    .clause-pill-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-family: var(--font-display);
      font-weight: 700;
      font-size: 13px;
    }
    .step-num {
      display: inline-grid;
      place-items: center;
      width: 18px;
      height: 18px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.72);
      font-size: 10.5px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      flex-shrink: 0;
    }
    .clause-pill-val {
      font-size: 11px;
      font-weight: 600;
      opacity: 0.9;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .clause-pill-dep {
      font-size: 10.5px;
      opacity: 0.76;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .connector { color: #8A96A8; flex-shrink: 0; display: grid; place-items: center; }
    .track-meta {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      text-align: right;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 12px;
      color: var(--ink-muted);
    }
    @media (max-width: 820px) {
      .clause-order-wrap {
        margin-left: 0;
        width: 100%;
        align-items: stretch;
      }
      .clause-track-row { width: 100%; }
      .clause-track { max-width: 100%; flex: 1; }
      .track-meta { justify-content: flex-start; text-align: left; }
    }

    /* Tags & info button */
    .tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 600;
      white-space: nowrap;
    }
    .tag-red { background: var(--red-bg); color: var(--red-ink); }
    .tag-amber { background: var(--amber-bg); color: var(--amber-ink); }
    .tag-green { background: var(--green-bg); color: var(--green-ink); }
    .tag-blue { background: var(--accent-soft); color: var(--accent-ink); }
    .tag-coach { background: var(--coach-bg); color: var(--coach-ink); border: 1px solid var(--coach-border); }
    .tag-neutral { background: var(--surface-soft); color: var(--ink-muted); }

    .info-tip {
      position: relative;
      display: inline-grid;
      place-items: center;
      width: 17px;
      height: 17px;
      border-radius: 999px;
      border: 1px solid currentColor;
      background: transparent;
      color: inherit;
      font-family: var(--font-sans);
      font-size: 10.5px;
      font-weight: 700;
      padding: 0;
      cursor: help;
      opacity: 0.78;
      vertical-align: middle;
    }
    .info-tip:hover, .info-tip:focus-visible { opacity: 1; outline: none; }
    .info-tip::after {
      content: attr(data-tip);
      position: absolute;
      bottom: calc(100% + 7px);
      right: -4px;
      width: 230px;
      background: #1B2432;
      color: #F4F7FB;
      padding: 8px 10px;
      border-radius: 10px;
      font-size: 11.5px;
      font-weight: 500;
      line-height: 1.4;
      white-space: normal;
      text-align: left;
      pointer-events: none;
      opacity: 0;
      transform: translateY(4px);
      transition: opacity 130ms ease, transform 130ms ease;
      z-index: 40;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.24);
    }
    .info-tip:hover::after, .info-tip:focus-visible::after {
      opacity: 1;
      transform: translateY(0);
    }

    /* Banners */
    .banner {
      border-radius: 16px;
      padding: 10px 16px;
      font-size: 13px;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .banner-red { background: var(--red-bg); color: var(--red-ink); }
    .banner-green { background: var(--green-bg); color: var(--green-ink); }
    .banner-blue { background: var(--accent-soft); color: var(--accent-ink); }
    .banner-api-error {
      background: #FFF4E5;
      color: #7A3B00;
      border: 1px solid #F6CFA0;
      box-shadow: 0 2px 10px rgba(122, 59, 0, 0.08);
    }
    .banner-api-error-main {
      display: flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
      flex: 1;
    }
    .banner-api-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }

    /* Debate Ground: dual chat panes + SVG connector gutter */
    .clause-context-bar {
      background: var(--paper);
      border-radius: 16px;
      padding: 8px 14px;
      box-shadow: var(--shadow-card);
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex-shrink: 0;
    }
    .context-summary {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .context-title {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      font-family: var(--font-display);
      font-size: 15px;
      font-weight: 700;
    }
    .context-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .clause-drawer {
      background: var(--surface-soft);
      border-radius: 14px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .clause-verbatim {
      font-family: var(--font-serif);
      font-size: 14.5px;
      line-height: 1.62;
      color: var(--ink);
      max-width: 82ch;
    }
    .presets-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .preset-chip {
      appearance: none;
      border: 1px solid var(--outline);
      background: var(--paper);
      color: var(--ink);
      border-radius: 12px;
      padding: 7px 11px;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      text-align: left;
    }
    .preset-chip:hover:not(:disabled) { border-color: var(--accent); background: var(--accent-soft); color: var(--accent-ink); }

    .debate-stage {
      position: relative;
      display: grid;
      grid-template-columns: minmax(0, 1fr) 44px minmax(0, 1fr);
      gap: 0;
      align-items: stretch;
      flex: 1;
      min-height: 0;
    }
    .thread-svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 5;
      overflow: visible;
    }
    @media (max-width: 920px) {
      .debate-stage {
        grid-template-columns: 1fr;
        gap: 12px;
        min-height: auto;
      }
      .thread-gutter, .thread-svg { display: none; }
    }

    .chat-card {
      background: var(--paper);
      border-radius: 22px;
      box-shadow: var(--shadow-card);
      display: flex;
      flex-direction: column;
      min-height: 0;
      height: 100%;
      overflow: hidden;
      position: relative;
      z-index: 2;
    }
    @media (max-width: 920px) {
      .chat-card { height: auto; min-height: 420px; max-height: 75vh; }
    }
    .chat-head {
      padding: 11px 16px 10px;
      border-bottom: 1px solid var(--tonal);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      background: var(--paper);
      flex-shrink: 0;
    }
    .chat-head h2 {
      margin: 0;
      font-family: var(--font-display);
      font-size: 16px;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .chat-head-sub {
      font-size: 12px;
      color: var(--ink-muted);
      font-weight: 500;
    }
    .chat-scroll {
      flex: 1;
      overflow-y: auto;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      scroll-behavior: smooth;
    }
    .empty-chat {
      margin: auto 0;
      text-align: center;
      padding: 28px 18px;
      color: var(--ink-muted);
      font-size: 13.5px;
      background: var(--surface-soft);
      border-radius: 16px;
    }
    .switch-divider {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 11.5px;
      font-weight: 600;
      color: var(--ink-muted);
      margin: 4px 0;
    }
    .switch-divider::before, .switch-divider::after {
      content: "";
      flex: 1;
      height: 1px;
      background: var(--tonal);
    }

    /* Chat bubbles */
    .bubble {
      position: relative;
      border-radius: 18px;
      padding: 11px 14px;
      font-size: 13.5px;
      line-height: 1.54;
      border: 1.5px solid transparent;
      transition: border-color 140ms ease, box-shadow 140ms ease, background-color 140ms ease;
    }
    .bubble.role-player {
      background: #EEF4FE;
      color: #132238;
      margin-left: 14px;
      border-bottom-right-radius: 6px;
    }
    .bubble.role-player.proposal {
      background: #E8F0FE;
      border-color: #B4CEF9;
    }
    .bubble.role-adversary {
      background: #FDF1F0;
      color: #3D1210;
      margin-right: 12px;
      border-bottom-left-radius: 6px;
    }
    .bubble.role-adversary.agreed {
      background: var(--green-bg);
      color: var(--green-ink);
      border-color: #A8DAB5;
    }
    .bubble.role-adversary.gap {
      background: #FFF7E6;
      color: #5E3400;
      border-color: #F6D28B;
    }
    .bubble.role-coach {
      background: var(--coach-bg);
      color: #1D2A5C;
      border: 1.5px dashed var(--coach-border);
      border-radius: 16px;
    }
    .bubble.role-applied {
      background: var(--green-bg);
      color: var(--green-ink);
      border-color: #A8DAB5;
    }
    .bubble.role-blocked {
      background: var(--amber-bg);
      color: var(--amber-ink);
      font-size: 12.5px;
    }
    .bubble.linked-active {
      border-color: var(--accent) !important;
      box-shadow: 0 0 0 3px rgba(11, 87, 208, 0.14);
    }

    .bubble-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 6px;
      font-size: 11.5px;
      font-weight: 600;
    }
    .bubble-meta {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .msg-id {
      font-size: 11px;
      font-weight: 700;
      padding: 1px 7px;
      border-radius: 999px;
      background: rgba(24, 33, 47, 0.08);
      color: var(--ink);
      font-variant-numeric: tabular-nums;
    }
    .reply-ref {
      appearance: none;
      width: 100%;
      border: 0;
      border-left: 3px solid rgba(24, 33, 47, 0.25);
      background: rgba(255, 255, 255, 0.58);
      color: var(--ink-muted);
      border-radius: 8px;
      padding: 5px 9px;
      margin-bottom: 7px;
      text-align: left;
      font-family: inherit;
      font-size: 12px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .reply-ref:hover { background: rgba(255, 255, 255, 0.92); color: var(--ink); }
    .reply-ref span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    /* Rich chat typography */
    .rich-text p { margin: 0 0 7px; }
    .rich-text p:last-child { margin-bottom: 0; }
    .rich-text ul, .rich-text ol { margin: 4px 0 8px; padding-left: 18px; }
    .rich-text li { margin-bottom: 3px; }
    .rich-text blockquote {
      margin: 6px 0;
      padding: 5px 10px;
      border-left: 3px solid rgba(24, 33, 47, 0.22);
      background: rgba(255, 255, 255, 0.5);
      border-radius: 0 8px 8px 0;
      font-style: italic;
    }
    .clause-ref-btn {
      appearance: none;
      border: 0;
      background: rgba(11, 87, 208, 0.11);
      color: var(--accent-ink);
      border-radius: 5px;
      padding: 0 3px;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
    }
    .clause-ref-btn:hover { background: rgba(11, 87, 208, 0.22); }

    /* Coach recommendation actions */
    .coach-block {
      margin-top: 8px;
      padding: 9px 11px;
      border-radius: 11px;
      background: rgba(255, 255, 255, 0.78);
      border: 1px solid #D9E0FC;
      font-size: 12.8px;
    }
    .coach-block-title {
      font-size: 11.5px;
      font-weight: 700;
      color: var(--coach-ink);
      margin-bottom: 4px;
    }
    .coach-draft-text {
      font-family: var(--font-serif);
      font-size: 13.5px;
      line-height: 1.56;
      color: var(--ink);
    }
    .coach-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 9px;
    }

    /* More popover menu */
    .more-wrap { position: relative; }
    .more-btn {
      appearance: none;
      border: 0;
      background: transparent;
      color: var(--ink-muted);
      width: 28px;
      height: 28px;
      border-radius: 999px;
      display: grid;
      place-items: center;
      cursor: pointer;
    }
    .more-btn:hover { background: rgba(24, 33, 47, 0.08); color: var(--ink); }
    .more-menu {
      position: absolute;
      right: 0;
      top: 30px;
      min-width: 196px;
      background: var(--paper);
      border: 1px solid var(--outline);
      border-radius: 14px;
      padding: 5px;
      box-shadow: 0 12px 32px rgba(24, 33, 47, 0.16);
      z-index: 50;
      display: flex;
      flex-direction: column;
      gap: 1px;
    }
    .more-item {
      appearance: none;
      border: 0;
      background: transparent;
      color: var(--ink);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 500;
      padding: 7px 10px;
      border-radius: 9px;
      text-align: left;
      cursor: pointer;
    }
    .more-item:hover { background: var(--surface-soft); }

    /* Loading indicator */
    .loading-strip {
      display: none;
      align-items: center;
      gap: 8px;
      padding: 8px 14px;
      background: var(--accent-soft);
      color: var(--accent-ink);
      font-size: 12.5px;
      font-weight: 600;
    }
    .loading-strip.show { display: flex; }
    .spinner {
      width: 14px;
      height: 14px;
      border: 2px solid rgba(11, 87, 208, 0.25);
      border-top-color: var(--accent);
      border-radius: 999px;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Left Composer */
    .composer-area {
      border-top: 1px solid var(--tonal);
      padding: 8px 12px 10px;
      background: var(--paper);
      display: flex;
      flex-direction: column;
      gap: 7px;
      flex-shrink: 0;
    }
    .composer-tools {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .reply-banner {
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      background: var(--surface-soft);
      border-radius: 10px;
      padding: 5px 10px;
      font-size: 12px;
      color: var(--ink-muted);
    }
    .reply-banner.show { display: flex; }
    .composer-box {
      display: flex;
      align-items: flex-end;
      gap: 8px;
      background: var(--surface-soft);
      border: 1px solid var(--outline);
      border-radius: 16px;
      padding: 7px 7px 7px 12px;
    }
    .composer-box:focus-within {
      border-color: var(--accent);
      background: var(--paper);
      box-shadow: 0 0 0 3px rgba(11, 87, 208, 0.12);
    }
    .composer-box textarea {
      flex: 1;
      border: 0;
      background: transparent;
      color: var(--ink);
      font-family: inherit;
      font-size: 13.5px;
      line-height: 1.45;
      min-height: 38px;
      max-height: 120px;
      resize: none;
      outline: none;
      padding: 3px 0;
    }
    .composer-box textarea:focus,
    .composer-box textarea:focus-visible {
      outline: none;
      outline-offset: 0;
    }
    .composer-box textarea.formal-font { font-family: var(--font-serif); font-size: 14px; }
    .nudge-bar {
      background: var(--amber-bg);
      color: var(--amber-ink);
      border-radius: 11px;
      padding: 7px 11px;
      font-size: 12px;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }

    /* Buttons */
    .btn {
      appearance: none;
      border: 0;
      border-radius: 999px;
      min-height: 36px;
      padding: 0 14px;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      text-decoration: none;
      transition: background-color 140ms ease, opacity 140ms ease;
    }
    .btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .btn-primary { background: var(--accent); color: #fff; }
    .btn-primary:hover:not(:disabled) { background: var(--accent-hover); }
    .btn-tonal { background: var(--accent-soft); color: var(--accent-ink); }
    .btn-tonal:hover:not(:disabled) { background: #C7DDFB; }
    .btn-coach { background: var(--coach-bg); color: var(--coach-ink); border: 1px solid var(--coach-border); }
    .btn-coach:hover:not(:disabled) { background: #E3E8FF; }
    .btn-green { background: var(--green-ink); color: #fff; }
    .btn-ghost { background: transparent; color: var(--ink-muted); padding: 0 10px; }
    .btn-ghost:hover:not(:disabled) { background: var(--surface-soft); color: var(--ink); }
    .btn-danger-soft { background: var(--red-bg); color: var(--red-ink); }
    .btn-sm { min-height: 30px; padding: 0 11px; font-size: 12px; }
    button:focus-visible, input:focus-visible, textarea:focus-visible, select:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }

    /* Full-Document M3 Expressive Paper Viewer */
    .doc-shell {
      background: var(--tonal);
      border-radius: 24px;
      padding: 6px 8px 8px;
      box-shadow: var(--shadow-card);
      display: flex;
      flex-direction: column;
      gap: 7px;
      flex: 1;
      min-height: 0;
      overflow: hidden;
    }
    .browser-tabbar {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 12px;
      padding: 4px 10px 0;
      flex-wrap: wrap;
    }
    .browser-tabs { display: flex; align-items: flex-end; gap: 6px; }
    .btab {
      appearance: none;
      border: 0;
      background: transparent;
      color: var(--ink-muted);
      font-family: inherit;
      font-size: 13.5px;
      font-weight: 600;
      padding: 10px 20px;
      min-height: 42px;
      border-radius: 15px 15px 0 0;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 7px;
    }
    .btab:hover { background: rgba(255, 255, 255, 0.52); color: var(--ink); }
    .btab.active { background: var(--paper); color: var(--ink); }
    .btab-controls {
      display: flex;
      align-items: center;
      gap: 8px;
      padding-bottom: 6px;
      flex-wrap: wrap;
    }

    .doc-workspace {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 252px;
      gap: 10px;
      align-items: stretch;
      flex: 1;
      min-height: 0;
      overflow: hidden;
    }
    @media (max-width: 960px) {
      .doc-workspace { grid-template-columns: 1fr; overflow: visible; }
    }
    .doc-paper-wrap {
      background: var(--surface-soft);
      border-radius: 18px;
      padding: 20px 20px 32px;
      height: 100%;
      min-height: 0;
      overflow-y: auto;
      display: block;
    }
    .doc-paper {
      width: 100%;
      max-width: 74ch;
      margin: 0 auto;
      min-height: 100%;
      background: var(--paper);
      border-radius: 16px;
      box-shadow: var(--shadow-paper);
      padding: 36px 44px 44px;
      font-family: var(--font-serif);
      font-size: 15px;
      line-height: 1.74;
      color: #1D2530;
    }
    @media (max-width: 680px) {
      .doc-paper { padding: 24px 20px; font-size: 14.5px; }
    }
    .doc-content {
      white-space: pre-wrap;
      word-break: break-word;
    }
    .doc-title-line {
      font-family: var(--font-display);
      font-size: 19px;
      font-weight: 700;
      letter-spacing: -0.01em;
      color: var(--ink);
      margin: 0 0 14px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--tonal);
      white-space: normal;
    }
    mark.hl-red {
      background: linear-gradient(transparent 5%, var(--red-hl) 5%, var(--red-hl) 95%, transparent 95%);
      color: inherit;
      padding: 1px 4px;
      border-radius: 5px;
      box-decoration-break: clone;
      -webkit-box-decoration-break: clone;
      cursor: pointer;
    }
    mark.hl-red:hover, mark.hl-red.focused { background: var(--red-hl-hover); }
    mark.hl-watch {
      background: linear-gradient(transparent 5%, var(--amber-hl) 5%, var(--amber-hl) 95%, transparent 95%);
      color: inherit;
      padding: 1px 4px;
      border-radius: 5px;
      box-decoration-break: clone;
      -webkit-box-decoration-break: clone;
      cursor: pointer;
    }
    mark.hl-green {
      background: linear-gradient(transparent 5%, var(--green-hl) 5%, var(--green-hl) 95%, transparent 95%);
      color: var(--green-ink);
      padding: 1px 4px;
      border-radius: 5px;
      box-decoration-break: clone;
      -webkit-box-decoration-break: clone;
      cursor: pointer;
    }
    del.hl-del {
      background: var(--del-bg);
      color: var(--red-ink);
      text-decoration: line-through;
      padding: 1px 4px;
      border-radius: 4px;
      box-decoration-break: clone;
      -webkit-box-decoration-break: clone;
    }
    .hl-anchor {
      display: inline-flex;
      align-items: center;
      margin-left: 6px;
      padding: 0 7px;
      border-radius: 999px;
      font-family: var(--font-sans);
      font-size: 11px;
      font-weight: 700;
      vertical-align: middle;
      cursor: pointer;
      border: 0;
    }
    .hl-anchor-red { background: var(--red-bg); color: var(--red-ink); }
    .hl-anchor-amber { background: var(--amber-bg); color: var(--amber-ink); }
    .hl-anchor-green { background: var(--green-bg); color: var(--green-ink); }

    .doc-outline {
      background: var(--paper);
      border-radius: 18px;
      padding: 14px;
      box-shadow: var(--shadow-card);
      display: flex;
      flex-direction: column;
      gap: 10px;
      align-self: start;
      max-height: 100%;
      min-height: 0;
      overflow-y: auto;
    }
    .outline-title {
      font-family: var(--font-display);
      font-size: 14px;
      font-weight: 700;
      color: var(--ink);
    }
    .outline-list { display: flex; flex-direction: column; gap: 4px; }
    .outline-item {
      appearance: none;
      border: 0;
      background: transparent;
      width: 100%;
      padding: 7px 9px;
      border-radius: 10px;
      text-align: left;
      font-family: inherit;
      font-size: 12.5px;
      color: var(--ink);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .outline-item:hover { background: var(--surface-soft); }
    .outline-item-left { display: flex; align-items: center; gap: 7px; min-width: 0; }
    .outline-item-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }
    .outline-dot { width: 8px; height: 8px; border-radius: 999px; flex-shrink: 0; }
    .dot-red { background: #C5221F; }
    .dot-amber { background: #D97706; }
    .dot-green { background: #188038; }
    .dot-grey { background: #94A3B8; }
    .outline-legend {
      border-top: 1px solid var(--tonal);
      padding-top: 9px;
      display: flex;
      flex-direction: column;
      gap: 5px;
      font-size: 11.5px;
      color: var(--ink-muted);
    }
    .legend-row { display: flex; align-items: center; gap: 7px; }
    .swatch { width: 16px; height: 9px; border-radius: 3px; display: inline-block; }
    .sw-red { background: var(--red-hl); }
    .sw-amber { background: var(--amber-hl); }
    .sw-green { background: var(--green-hl); }

    /* Footer */
    .footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 11.5px;
      line-height: 1.2;
      color: var(--ink-muted);
      padding: 0 4px;
      flex-shrink: 0;
    }
    .footer-right { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
    .footer .btn-sm { min-height: 24px; padding: 0 9px; font-size: 11.5px; }
    .toast-inline {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--accent);
      min-height: 18px;
    }
    .toast-inline.err { color: var(--red-ink); }

    /* Dialogs */
    dialog {
      border: 0;
      border-radius: 26px;
      padding: 24px;
      max-width: 560px;
      width: calc(100% - 32px);
      background: var(--paper);
      color: var(--ink);
      box-shadow: 0 24px 64px rgba(15, 23, 42, 0.2);
    }
    dialog::backdrop { background: rgba(15, 23, 42, 0.34); backdrop-filter: blur(4px); }
    .dlg-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
    .dlg-head h2 { margin: 0; font-family: var(--font-display); font-size: 19px; font-weight: 700; }
    .field-stack { display: flex; flex-direction: column; gap: 10px; }
    .field-row { display: flex; gap: 10px; }
    .md-input, .md-textarea, .md-select {
      width: 100%;
      border: 1px solid var(--outline);
      border-radius: 12px;
      padding: 10px 12px;
      font-family: inherit;
      font-size: 13.5px;
      color: var(--ink);
      background: var(--surface-soft);
    }
    .md-textarea { min-height: 112px; resize: vertical; }
    .dropzone {
      border: 2px dashed var(--outline);
      border-radius: 16px;
      padding: 16px;
      text-align: center;
      background: var(--surface-soft);
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .dropzone:hover, .dropzone.drag { border-color: var(--accent); background: var(--accent-soft); }
    .proof-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 13px;
      border-radius: 12px;
      background: var(--surface-soft);
      font-size: 12.8px;
    }
    .proof-row strong { display: block; color: var(--ink); }
    .proof-row span { font-size: 12px; color: var(--ink-muted); }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
    }
  </style>
</head>
<body>
  <div class="shell">
    <header class="topbar">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7l7-4z"/>
            <path d="M9 12l2 2 4-4"/>
          </svg>
        </span>
        ClauseQuest
      </div>

      <nav class="seg-bar" id="contract-nav" aria-label="Agreement"></nav>

      <div class="topbar-right">
        <div class="seg-bar" aria-label="Workspace view">
          <button class="seg-btn active" id="view-debate" type="button">Debate</button>
          <button class="seg-btn" id="view-doc" type="button">Document <span class="count-badge" id="doc-badge" style="display:none;">0</span></button>
        </div>
        <button class="status-chip" id="btn-open-proof" type="button" title="${modeTitle}">
          <span class="dot${isReplay ? "" : " live"}"></span>
          <span>${modeShort}</span>
        </button>
        <button class="icon-btn" id="btn-open-guide" type="button" aria-label="How this works" title="How this works">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="9"/>
            <path d="M9.5 9.5a2.5 2.5 0 0 1 4.9.7c0 1.7-2.4 2.1-2.4 3.8"/>
            <circle cx="12" cy="17.2" r="0.6" fill="currentColor"/>
          </svg>
        </button>
      </div>
    </header>

    <section class="hero-strip" aria-live="polite">
      <div class="exposure-block">
        <div class="exposure-row">
          <span class="exposure-num" id="hero-num">$0</span>
          <span class="exposure-sub" id="hero-sub">at risk</span>
          <span class="tag tag-amber" id="hero-uncapped" style="display:none;"></span>
        </div>
        <div class="progress-track"><div class="progress-fill" id="progress-fill"></div></div>
        <span class="toast-inline" id="live-toast"></span>
      </div>

      <div class="clause-order-wrap">
        <div class="clause-track-row">
          <button type="button" class="track-scroll-btn" id="track-prev" aria-label="Scroll clauses left" title="Scroll left">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
          </button>
          <div class="clause-track" id="clause-track" aria-label="Dependency-ordered clauses"></div>
          <button type="button" class="track-scroll-btn" id="track-next" aria-label="Scroll clauses right" title="Scroll right">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
          </button>
        </div>
      </div>
    </section>

    <div id="banner-slot"></div>
    <div id="api-error-slot" aria-live="assertive"></div>

    <!-- Dual-Chat Debate View -->
    <main id="debate-view" style="display:flex;flex-direction:column;gap:9px;flex:1;min-height:0;">
      <section class="clause-context-bar" id="clause-context-bar"></section>

      <div class="debate-stage" id="debate-stage">
        <svg class="thread-svg" id="thread-svg" aria-hidden="true"></svg>

        <!-- Left Chat Window: You + Private Advocate Coach -->
        <section class="chat-card" aria-label="Your arguments and private coach">
          <div class="chat-head">
            <div>
              <h2>
                You and Advocate
                <button type="button" class="info-tip" data-tip="Your side of the negotiation. Advocate notes stay private; only messages you send or propose reach the counterparty." aria-label="About your side">i</button>
              </h2>
              <div class="chat-head-sub">Your arguments and private coaching</div>
            </div>
            <div class="seg-bar" aria-label="Thread filter">
              <button type="button" class="seg-btn active" id="filter-clause">This clause</button>
              <button type="button" class="seg-btn" id="filter-all">All clauses</button>
            </div>
          </div>

          <div class="chat-scroll" id="left-chat"></div>

          <div class="composer-area">
            <div id="nudge-slot"></div>
            <div class="reply-banner" id="reply-banner">
              <span id="reply-banner-text"></span>
              <button type="button" class="btn btn-ghost btn-sm" id="btn-clear-reply">Clear</button>
            </div>
            <div class="composer-tools">
              <div class="seg-bar" aria-label="Message type">
                <button type="button" class="seg-btn active" id="mode-argue">Argue</button>
                <button type="button" class="seg-btn" id="mode-propose">Propose clause</button>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" class="btn btn-coach btn-sm" id="btn-ask-advocate">Ask Advocate</button>
                <button type="button" class="btn btn-tonal btn-sm" id="btn-draft-clause">Draft formal clause</button>
              </div>
            </div>
            <form class="composer-box" id="composer-form">
              <textarea id="composer-input" rows="2" placeholder="Make your argument to the counterparty. Use Shift+Enter for a new line."></textarea>
              <button type="submit" class="btn btn-primary" id="btn-send">Send argument</button>
            </form>
          </div>
        </section>

        <!-- Center gutter reserved for SVG bezier thread connector -->
        <div class="thread-gutter" aria-hidden="true"></div>

        <!-- Right Chat Window: Counterparty -->
        <section class="chat-card" aria-label="Counterparty responses">
          <div class="chat-head">
            <div>
              <h2 id="adv-pane-title">Counterparty</h2>
              <div class="chat-head-sub" id="adv-pane-sub">Replies linked directly to your points</div>
            </div>
            <span class="tag tag-neutral" id="adv-pane-status">Waiting</span>
          </div>
          <div class="loading-strip" id="loading-strip">
            <span class="spinner" aria-hidden="true"></span>
            <span id="loading-label">Waiting for response...</span>
          </div>
          <div class="chat-scroll" id="right-chat"></div>
        </section>
      </div>
    </main>

    <!-- Full-Document Continuous M3 Expressive Paper Viewer -->
    <section class="doc-shell" id="doc-view" style="display:none;" aria-label="Full agreement viewer">
      <div class="browser-tabbar">
        <div class="browser-tabs" role="tablist">
          <button type="button" role="tab" class="btab active" id="tab-original" aria-selected="true">Original</button>
          <button type="button" role="tab" class="btab" id="tab-updated" aria-selected="false">
            Updated <span class="count-badge" id="tab-updated-badge">0</span>
          </button>
        </div>
        <div class="btab-controls">
          <div class="seg-bar" id="diff-mode-bar" style="display:none;" aria-label="Highlight display">
            <button type="button" class="seg-btn active" id="diff-clean">Clean highlight</button>
            <button type="button" class="seg-btn" id="diff-track">Track changes</button>
          </div>
          <button type="button" class="btn btn-ghost" id="btn-doc-export">Download (.md)</button>
          <button type="button" class="btn btn-tonal" id="btn-back-debate">Back to debate</button>
        </div>
      </div>

      <div class="doc-workspace">
        <div class="doc-paper-wrap" id="doc-paper-wrap">
          <article class="doc-paper" id="doc-paper"></article>
        </div>
        <aside class="doc-outline" aria-label="Document outline">
          <div class="outline-title">Agreement outline</div>
          <div class="outline-list" id="doc-outline-list"></div>
          <div class="outline-legend">
            <div class="legend-row"><span class="swatch sw-red"></span><span>Needs agreement</span></div>
            <div class="legend-row"><span class="swatch sw-amber"></span><span>Watch / gap found</span></div>
            <div class="legend-row"><span class="swatch sw-green"></span><span>Agreed and updated</span></div>
          </div>
        </aside>
      </div>
    </section>

    <footer class="footer">
      <span>Educational contract-clause simulation only — not legal advice.</span>
      <div class="footer-right">
        <button class="btn btn-ghost btn-sm" id="btn-footer-bluff" type="button">Test bluff rail</button>
        <button class="btn btn-ghost btn-sm" id="btn-footer-export" type="button">Export (.md)</button>
        <button class="btn btn-ghost btn-sm" id="btn-footer-reset" type="button">Reset</button>
      </div>
    </footer>
  </div>

  <!-- Upload / Paste Dialog -->
  <dialog id="paste-dialog">
    <div class="dlg-head">
      <h2>Upload PDF or paste agreement</h2>
      <button class="btn btn-ghost" id="btn-close-paste" type="button">Close</button>
    </div>
    <div class="field-stack">
      <label class="dropzone" id="pdf-dropzone" for="pdf-file-input">
        <input id="pdf-file-input" type="file" accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown" hidden />
        <strong id="dropzone-title">Drop a contract PDF, TXT, or MD</strong>
        <span id="dropzone-sub">Preserves the full agreement text in pure JS (max 8 MB, 40 pages)</span>
      </label>
      <div class="field-row">
        <input id="paste-title" class="md-input" type="text" placeholder="Title (optional)" />
        <select id="paste-persona" class="md-select" style="max-width:155px;">
          <option value="Counterparty">Counterparty</option>
          <option value="Landlord">Landlord</option>
          <option value="Client">Client</option>
          <option value="Vendor">Vendor</option>
        </select>
      </div>
      <input id="paste-stake" class="md-input" type="number" min="0" step="50" placeholder="Amount at stake ($) — optional" />
      <textarea id="paste-text" class="md-textarea" placeholder="Or paste the complete contract text here..."></textarea>
      <div id="upload-error" style="font-size:12.5px;color:var(--red-ink);font-weight:600;display:none;"></div>
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:4px;">
        <button class="btn btn-ghost" id="btn-load-injection" type="button">Load injection test</button>
        <button class="btn btn-primary" id="btn-start-paste" type="button">Extract and start</button>
      </div>
    </div>
  </dialog>

  <!-- OpenClaw Runtime Proof Dialog -->
  <dialog id="proof-dialog">
    <div class="dlg-head">
      <h2>OpenClaw runtime guarantees</h2>
      <button class="btn btn-ghost" id="btn-close-proof" type="button">Close</button>
    </div>
    <div class="field-stack">
      <div class="proof-row">
        <div><strong>Model route</strong><span>${modeTitle}</span></div>
        <span class="tag ${isReplay ? "tag-amber" : "tag-green"}">${modeShort}</span>
      </div>
      <div class="proof-row">
        <div><strong>Strict mutual-agreement gate</strong><span>Advocate edits the Updated agreement only after the counterparty explicitly agrees.</span></div>
        <span class="tag tag-green">Enforced</span>
      </div>
      <div class="proof-row">
        <div><strong>Private coaching isolation</strong><span>Separate workspaces with agentToAgent: false; counterparty never reads Advocate notes.</span></div>
        <span class="tag tag-green">Isolated</span>
      </div>
      <div class="proof-row">
        <div><strong>Tool firewall</strong><span>clausequest-isolation-gate denies shell, filesystem, web, and apply_patch to Adversary.</span></div>
        <span class="tag tag-green">Locked</span>
      </div>
      <div class="proof-row">
        <div><strong>Quote and dollar rail</strong><span>message_sending cancels fake section IDs, altered dollar figures, and flipped negations.</span></div>
        <span class="tag tag-green">Active</span>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:6px;">
        <button class="btn btn-danger-soft" id="btn-modal-bluff" type="button">Test fake section 99.1 bluff</button>
        <span id="proof-bluff-result" style="font-size:12px;font-weight:600;color:var(--red-ink);"></span>
      </div>
    </div>
  </dialog>

  <!-- Clause Problem & Wording Popup -->
  <dialog id="clause-dialog" style="max-width:640px;">
    <div class="dlg-head">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0;">
        <h2 id="clause-dlg-title" style="font-size:18px;">Clause</h2>
        <span class="tag tag-neutral" id="clause-dlg-status"></span>
        <span class="tag tag-neutral" id="clause-dlg-risk" style="display:none;"></span>
      </div>
      <button class="btn btn-ghost" id="btn-close-clause-dlg" type="button">Close</button>
    </div>
    <div class="field-stack" id="clause-dlg-body"></div>
  </dialog>

  <!-- Plain-English Guide Dialog -->
  <dialog id="guide-dialog">
    <div class="dlg-head">
      <h2>How this debate works</h2>
      <button class="btn btn-ghost" id="btn-close-guide" type="button">Close</button>
    </div>
    <div class="field-stack">
      <div class="proof-row">
        <div><strong>Clause order (independent first)</strong><span>Standalone clauses appear first and linked clauses appear last, so you close prerequisite traps before tackling clauses that reference them.</span></div>
      </div>
      <div class="proof-row">
        <div><strong>Argue vs. Propose clause</strong><span>Argue sends plain-English discussion that never alters the lease. Propose clause submits formal wording for counterparty sign-off.</span></div>
      </div>
      <div class="proof-row">
        <div><strong>Ask Advocate (private coach)</strong><span>On-demand coaching hidden from the counterparty. Send its suggested point straight into the debate or propose its formal draft wording.</span></div>
      </div>
      <div class="proof-row">
        <div><strong>Agreed vs. Found a gap</strong><span>Advocate updates the green highlighted Updated document only after the counterparty agrees with zero valid remaining objections.</span></div>
      </div>
      <div class="proof-row">
        <div><strong>Quote checked vs. Bluff blocked</strong><span>Every section ID, dollar amount, and quote from the counterparty is checked against the actual contract text before delivery.</span></div>
      </div>
    </div>
  </dialog>

  <script>
    (function () {
      const BOOT = ${safeJsonForScript(bootstrap)};
      const API_BASE = window.location.pathname.replace(/\\/+$/, "");
      let currentGame = null;
      let selectedClauseId = null;
      let viewMode = "debate"; // "debate" | "doc"
      let docTab = "original"; // "original" | "updated"
      let diffMode = "clean"; // "clean" | "track"
      let threadScope = "clause"; // "clause" | "all"
      let composerMode = "argue"; // "argue" | "propose"
      let highlightedPair = null; // { leftId: number|null, rightId: number|null }
      let openMenuTurnId = null;
      let activeApiError = null; // { message, code, retryable, retryFn }
      let replyQuoteText = "";
      let pendingFile = null;
      let shouldScrollBottom = true;
      let busy = false;
      let toastMsg = "";
      let toastErr = false;

      const SHORT_LABELS = {
        "apartment-lease": "Lease",
        "freelance-msa": "MSA",
        "saas-vendor": "SaaS",
      };

      const SVG_DOTS = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
      const SVG_CHEV = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
      const SVG_LOCK = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
      const SVG_REPLY = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>';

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

      function orderedClauses(snap) {
        if (!snap) return [];
        const byId = new Map(snap.clauses.map(c => [c.clauseId, c]));
        if (Array.isArray(snap.debateOrderClauseIds) && snap.debateOrderClauseIds.length > 0) {
          const out = snap.debateOrderClauseIds.map(id => byId.get(id)).filter(Boolean);
          snap.clauses.forEach(c => { if (!out.includes(c)) out.push(c); });
          return out;
        }
        return snap.clauses;
      }

      function setToast(msg, isErr) {
        toastMsg = msg || "";
        toastErr = Boolean(isErr);
        const el = document.getElementById("live-toast");
        if (el) {
          el.textContent = toastMsg;
          el.className = "toast-inline" + (toastErr ? " err" : "");
        }
      }

      function setBusy(next, label) {
        busy = next;
        const strip = document.getElementById("loading-strip");
        const lbl = document.getElementById("loading-label");
        if (strip) strip.className = "loading-strip" + (busy ? " show" : "");
        if (lbl && label) lbl.textContent = label;
        document.querySelectorAll("#btn-send, #btn-ask-advocate, #btn-draft-clause, #btn-start-paste, button[data-action]").forEach(b => {
          b.disabled = busy;
        });
      }

      function formatInline(escapedText) {
        // Safe inline markdown + clickable section ID pills (input MUST already be HTML-escaped).
        let out = escapedText
          .replace(/\\*\\*([^*]+)\\*\\*/g, "<strong>$1</strong>")
          .replace(/(^|[\\s(])\\*([^*]+)\\*(?=[\\s).,;:]|$)/g, "$1<em>$2</em>")
          .replace(/\`([^\`]+)\`/g, "<code>$1</code>");
        out = out.replace(/(§\\s?\\d+(?:\\.\\d+)*)/g, function (match) {
          const norm = match.replace(/\\s+/g, "");
          return '<button type="button" class="clause-ref-btn" data-ref-clause="' + esc(norm) + '">' + match + '</button>';
        });
        return out;
      }

      function formatChatHtml(rawText) {
        const safeRaw = String(rawText || "").replace(/\\r\\n/g, "\\n");
        // Normalize inline bullet separators ("I need: • Item 1 • Item 2") into separate lines cleanly.
        const expanded = safeRaw.replace(/\\s+[•]\\s+/g, "\\n- ").replace(/^\\s*[•]\\s+/gm, "- ");
        const lines = expanded.split("\\n");
        const html = [];
        let listType = null;
        let listItems = [];

        function flushList() {
          if (listType && listItems.length > 0) {
            html.push("<" + listType + ">" + listItems.join("") + "</" + listType + ">");
            listItems = [];
            listType = null;
          }
        }

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line) {
            flushList();
            continue;
          }
          const bullet = line.match(/^(?:[-*])\\s+(.*)$/);
          const ordered = line.match(/^\\d+\\.\\s+(.*)$/);
          const quote = line.match(/^&gt;\\s?(.*)$/) || (line.startsWith("> ") ? [line, line.slice(2)] : null);

          if (bullet) {
            if (listType !== "ul") flushList();
            listType = "ul";
            listItems.push("<li>" + formatInline(esc(bullet[1])) + "</li>");
          } else if (ordered) {
            if (listType !== "ol") flushList();
            listType = "ol";
            listItems.push("<li>" + formatInline(esc(ordered[1])) + "</li>");
          } else if (quote) {
            flushList();
            html.push("<blockquote>" + formatInline(esc(quote[1])) + "</blockquote>");
          } else {
            flushList();
            html.push("<p>" + formatInline(esc(line)) + "</p>");
          }
        }
        flushList();
        return '<div class="rich-text">' + html.join("") + "</div>";
      }

      function buildDocumentSegmentsClient(fullText, clauses) {
        const source = String(fullText || "").replace(/\\r\\n/g, "\\n");
        if (!source.trim()) {
          return clauses.map(c => ({ kind: "clause", text: c.text, clause: c }));
        }
        const spans = [];
        const unmatched = [];
        let hint = 0;

        for (const c of clauses) {
          const needle = String(c.text || "").trim();
          if (!needle) { unmatched.push(c); continue; }
          let idx = source.indexOf(needle, hint);
          let matchLen = needle.length;
          if (idx === -1) idx = source.indexOf(needle);
          if (idx === -1) {
            const tokens = needle.split(/\\s+/).filter(Boolean).slice(0, 50);
            if (tokens.length >= 2) {
              const escToks = tokens.map(t => t.replace(/[.*+?^$(){}|[\\]\\\\]/g, "\\\\$&"));
              const m = new RegExp(escToks.join("\\\\s+"), "m").exec(source);
              if (m && m.index !== undefined) { idx = m.index; matchLen = m[0].length; }
            }
          }
          if (idx === -1) { unmatched.push(c); continue; }
          const end = idx + matchLen;
          if (spans.some(s => !(end <= s.start || idx >= s.end))) { unmatched.push(c); continue; }
          spans.push({ start: idx, end, clause: c });
          hint = Math.max(hint, end);
        }

        spans.sort((a, b) => a.start - b.start);
        const segs = [];
        let pos = 0;
        for (const s of spans) {
          if (s.start > pos) segs.push({ kind: "plain", text: source.slice(pos, s.start) });
          segs.push({ kind: "clause", text: source.slice(s.start, s.end), clause: s.clause });
          pos = s.end;
        }
        if (pos < source.length) segs.push({ kind: "plain", text: source.slice(pos) });
        for (const c of unmatched) segs.push({ kind: "clause", text: "\\n" + c.text + "\\n", clause: c });
        return segs;
      }

      function plainLabelForAction(action, flawCategory) {
        if (action === "ATTACK") return "Opening point";
        if (action === "PIVOT") return "Switched clause";
        if (action === "DEBATE_ARGUMENT") return "Argument";
        if (action === "DEBATE_REPLY") return "Counter-argument";
        if (action === "CLAUSE_PROPOSAL") return "Formal proposal";
        if (action === "ADVOCATE_COACH") return "Private coach";
        if (action === "ADVOCATE_DRAFT") return "Drafted wording";
        if (action === "ADVOCATE_APPLIED_EDIT") return "Updated agreement";
        if (action === "REDLINE_EXPLOIT") {
          return flawCategory ? "Gap found: " + flawCategory.replace(/_/g, " ").toLowerCase() : "Gap found";
        }
        if (action === "REDLINE_SEALED") return "Agreed";
        if (action === "GUARDRAIL_CANCEL") return "Bluff blocked";
        if (action === "VICTORY") return "All agreed";
        return "System";
      }

      function tipForAction(action) {
        if (action === "ATTACK") return "The counterparty picked the first open clause based on dependency order and financial exposure.";
        if (action === "PIVOT") return "Once a clause is agreed and updated, the counterparty must drop it and move to the next open clause.";
        if (action === "DEBATE_ARGUMENT") return "Discussion message sent in the debate. Arguing never edits the contract wording.";
        if (action === "DEBATE_REPLY") return "Counterparty response linked directly to your argument above.";
        if (action === "CLAUSE_PROPOSAL") return "Formal replacement wording submitted for counterparty approval before editing the agreement.";
        if (action === "ADVOCATE_COACH") return "Private note visible only to you. The counterparty cannot read Advocate coaching.";
        if (action === "ADVOCATE_DRAFT") return "Formal third-person clause wording drafted privately from your negotiation.";
        if (action === "ADVOCATE_APPLIED_EDIT") return "Advocate updated this clause inside the Updated agreement after counterparty sign-off.";
        if (action === "REDLINE_EXPLOIT") return "Counterparty spotted a concrete missing cap, deadline, vague term, or conflicting clause.";
        if (action === "REDLINE_SEALED") return "Counterparty agreed with zero valid remaining objections.";
        if (action === "GUARDRAIL_CANCEL") return "OpenClaw blocked an ungrounded draft citing a fake section, altered dollar amount, or missing quote.";
        return "Turn recorded in the negotiation ledger.";
      }

      function setView(mode, targetDocTab) {
        viewMode = mode;
        if (targetDocTab) docTab = targetDocTab;
        document.getElementById("view-debate").className = "seg-btn" + (mode === "debate" ? " active" : "");
        document.getElementById("view-doc").className = "seg-btn" + (mode === "doc" ? " active" : "");
        document.getElementById("debate-view").style.display = mode === "debate" ? "flex" : "none";
        document.getElementById("doc-view").style.display = mode === "doc" ? "flex" : "none";
        if (mode === "doc") renderDocViewer();
        else requestAnimationFrame(drawThreadLink);
      }

      function setComposerMode(mode) {
        composerMode = mode;
        document.getElementById("mode-argue").className = "seg-btn" + (mode === "argue" ? " active" : "");
        document.getElementById("mode-propose").className = "seg-btn" + (mode === "propose" ? " active" : "");
        const input = document.getElementById("composer-input");
        const sendBtn = document.getElementById("btn-send");
        if (mode === "propose") {
          input.classList.add("formal-font");
          input.placeholder = "Enter formal third-person replacement wording for counterparty review...";
          sendBtn.textContent = "Propose clause";
        } else {
          input.classList.remove("formal-font");
          input.placeholder = "Make your argument to the counterparty. Use Shift+Enter for a new line.";
          sendBtn.textContent = "Send argument";
        }
      }

      function setReplyContext(text, label) {
        replyQuoteText = text || "";
        const banner = document.getElementById("reply-banner");
        const txt = document.getElementById("reply-banner-text");
        if (replyQuoteText) {
          txt.textContent = "Referencing " + label + ": " + replyQuoteText.slice(0, 72) + (replyQuoteText.length > 72 ? "..." : "");
          banner.classList.add("show");
        } else {
          banner.classList.remove("show");
        }
      }

      const SVG_ALERT = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>';

      function renderApiError() {
        const slot = document.getElementById("api-error-slot");
        if (!slot) return;
        if (!activeApiError) {
          slot.innerHTML = "";
          return;
        }
        const retryBtn = activeApiError.retryable && activeApiError.retryFn
          ? '<button type="button" class="btn btn-primary btn-sm" id="btn-api-retry">Retry</button>'
          : "";
        slot.innerHTML =
          '<div class="banner banner-api-error" role="alert">' +
            '<span class="banner-api-error-main">' + SVG_ALERT + '<span>' + esc(activeApiError.message) + '</span></span>' +
            '<span class="banner-api-actions">' + retryBtn + '<button type="button" class="btn btn-ghost btn-sm" id="btn-api-dismiss">Dismiss</button></span>' +
          '</div>';
        const dBtn = document.getElementById("btn-api-dismiss");
        if (dBtn) dBtn.addEventListener("click", clearApiError);
        const rBtn = document.getElementById("btn-api-retry");
        if (rBtn && activeApiError.retryFn) {
          const fn = activeApiError.retryFn;
          rBtn.addEventListener("click", () => { clearApiError(); fn(); });
        }
      }

      function showApiError(errOrObj, retryFn) {
        const message = typeof errOrObj === "string" ? errOrObj : (errOrObj && errOrObj.message ? errOrObj.message : "Request failed.");
        const code = errOrObj && errOrObj.code ? errOrObj.code : "API_ERROR";
        const retryable = errOrObj && typeof errOrObj.retryable === "boolean" ? errOrObj.retryable : true;
        activeApiError = { message, code, retryable, retryFn: retryFn || null };
        renderApiError();
      }

      function clearApiError() {
        activeApiError = null;
        renderApiError();
      }

      async function apiFetch(path, options) {
        const res = await fetch(API_BASE + path, options);
        const data = await res.json();
        if (!res.ok) {
          const err = new Error(data.error || ("HTTP " + res.status));
          err.status = res.status;
          err.code = data.code || "HTTP_" + res.status;
          err.retryable = typeof data.retryable === "boolean" ? data.retryable : res.status >= 429;
          err.data = data;
          throw err;
        }
        return data;
      }

      function renderNav() {
        const bar = document.getElementById("contract-nav");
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
          document.getElementById("upload-error").style.display = "none";
          document.getElementById("paste-dialog").showModal();
        });
      }

      function findLatestLinkedPair(snap, leftTurns, rightTurns) {
        const leftById = new Map(leftTurns.map(t => [t.id, t]));
        for (let i = rightTurns.length - 1; i >= 0; i -= 1) {
          const r = rightTurns[i];
          if (r.replyToTurnId && leftById.has(r.replyToTurnId)) {
            return { leftId: r.replyToTurnId, rightId: r.id };
          }
        }
        return null;
      }

      function drawThreadLink() {
        const svg = document.getElementById("thread-svg");
        const stage = document.getElementById("debate-stage");
        if (!svg || !stage || viewMode !== "debate" || window.innerWidth <= 920) {
          if (svg) svg.innerHTML = "";
          return;
        }
        if (!highlightedPair || !highlightedPair.leftId || !highlightedPair.rightId) {
          svg.innerHTML = "";
          return;
        }
        const leftEl = document.querySelector('[data-turn-id="' + highlightedPair.leftId + '"]');
        const rightEl = document.querySelector('[data-turn-id="' + highlightedPair.rightId + '"]');
        if (!leftEl || !rightEl) {
          svg.innerHTML = "";
          return;
        }
        const leftPaneEl = document.getElementById("left-chat");
        const rightPaneEl = document.getElementById("right-chat");
        if (!leftPaneEl.contains(leftEl) || !rightPaneEl.contains(rightEl)) {
          svg.innerHTML = "";
          return;
        }
        const stageRect = stage.getBoundingClientRect();
        const lRect = leftEl.getBoundingClientRect();
        const rRect = rightEl.getBoundingClientRect();
        const leftPane = leftPaneEl.getBoundingClientRect();
        const rightPane = rightPaneEl.getBoundingClientRect();

        // Clamp vertical anchors cleanly inside each visible scroll pane.
        const y1Raw = lRect.top + Math.min(28, lRect.height / 2);
        const y2Raw = rRect.top + Math.min(28, rRect.height / 2);
        const y1 = Math.max(leftPane.top + 12, Math.min(leftPane.bottom - 12, y1Raw)) - stageRect.top;
        const y2 = Math.max(rightPane.top + 12, Math.min(rightPane.bottom - 12, y2Raw)) - stageRect.top;
        const x1 = lRect.right - stageRect.left + 2;
        const x2 = rRect.left - stageRect.left - 2;
        const cx = (x1 + x2) / 2;

        svg.innerHTML =
          '<path d="M ' + x1 + ' ' + y1 + ' C ' + cx + ' ' + y1 + ', ' + cx + ' ' + y2 + ', ' + x2 + ' ' + y2 + '" ' +
          'fill="none" stroke="#0B57D0" stroke-width="2" stroke-opacity="0.72" />' +
          '<circle cx="' + x1 + '" cy="' + y1 + '" r="3.5" fill="#0B57D0" />' +
          '<circle cx="' + x2 + '" cy="' + y2 + '" r="3.5" fill="#0B57D0" />';
      }

      function focusLinkedPair(leftId, rightId, scrollSide) {
        highlightedPair = { leftId, rightId };
        document.querySelectorAll(".bubble.linked-active").forEach(el => el.classList.remove("linked-active"));
        const lEl = leftId ? document.querySelector('[data-turn-id="' + leftId + '"]') : null;
        const rEl = rightId ? document.querySelector('[data-turn-id="' + rightId + '"]') : null;
        if (lEl) lEl.classList.add("linked-active");
        if (rEl) rEl.classList.add("linked-active");
        if (scrollSide === "left" && lEl) lEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        if (scrollSide === "right" && rEl) rEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        requestAnimationFrame(drawThreadLink);
      }

      function renderMoreMenu(t, side) {
        if (openMenuTurnId !== t.id) return "";
        const items = [
          '<button type="button" class="more-item" data-menu-act="copy" data-turn-id="' + t.id + '">Copy text</button>',
          '<button type="button" class="more-item" data-menu-act="quote" data-turn-id="' + t.id + '">Reference in reply</button>',
          '<button type="button" class="more-item" data-menu-act="edit" data-turn-id="' + t.id + '">Edit in composer</button>',
        ];
        if (side === "right") {
          items.push('<button type="button" class="more-item" data-menu-act="coach" data-turn-id="' + t.id + '">Ask Advocate about this</button>');
        }
        if (t.targetClauseId) {
          items.push('<button type="button" class="more-item" data-menu-act="doc" data-turn-id="' + t.id + '">View clause in document</button>');
        }
        return '<div class="more-menu" role="menu">' + items.join("") + '</div>';
      }

      function renderLeftBubble(t, snap, linkedLeftId) {
        const isLinked = linkedLeftId === t.id;
        if (t.channel === "private_coach" || t.action === "ADVOCATE_COACH" || t.action === "ADVOCATE_DRAFT") {
          const meta = t.metadata || {};
          const sugArg = meta.suggestedArgument || "";
          const draft = meta.draftClauseText || "";
          const note = meta.tradeoffNote || "";
          const clauseObj = snap.clauses.find(c => c.clauseId === t.targetClauseId);
          const isClauseAgreed = Boolean(clauseObj && clauseObj.status === "SEALED");
          return (
            '<div class="bubble role-coach' + (isLinked ? " linked-active" : "") + '" data-turn-id="' + t.id + '">' +
              '<div class="bubble-head">' +
                '<span class="bubble-meta" style="color:var(--coach-ink);">' +
                  SVG_LOCK +
                  '<span>Advocate coach</span>' +
                  '<span class="tag tag-coach" style="font-size:10.5px;padding:1px 7px;">Private</span>' +
                  '<span class="tag tag-neutral" style="font-size:10.5px;padding:1px 7px;">' + (t.groundingStatus === "VERIFIED" ? "AI coach" : "Replay") + '</span>' +
                  '<button type="button" class="info-tip" data-tip="' + esc(tipForAction(t.action)) + '" aria-label="About Advocate note">i</button>' +
                '</span>' +
                '<div class="more-wrap">' +
                  '<button type="button" class="more-btn" data-menu-toggle="' + t.id + '" aria-label="More options">' + SVG_DOTS + '</button>' +
                  renderMoreMenu(t, "left") +
                '</div>' +
              '</div>' +
              formatChatHtml(t.message) +
              (sugArg
                ? '<div class="coach-block">' +
                    '<div class="coach-block-title">Recommended counter-argument</div>' +
                    formatChatHtml(sugArg) +
                    '<div class="coach-actions">' +
                      '<button type="button" class="btn btn-primary btn-sm" data-action="send-coach-arg" data-turn-id="' + t.id + '"' + (isClauseAgreed ? " disabled" : "") + '>Send as my argument</button>' +
                      '<button type="button" class="btn btn-tonal btn-sm" data-action="edit-coach-arg" data-turn-id="' + t.id + '">Edit in composer</button>' +
                    '</div>' +
                  '</div>'
                : "") +
              (draft
                ? '<div class="coach-block">' +
                    '<div class="coach-block-title">Formal replacement draft</div>' +
                    '<div class="coach-draft-text">' + esc(draft) + '</div>' +
                    (note ? '<div style="margin-top:5px;font-size:11.5px;color:var(--ink-muted);">' + esc(note) + '</div>' : "") +
                    '<div class="coach-actions">' +
                      '<button type="button" class="btn btn-green btn-sm" data-action="propose-coach-draft" data-turn-id="' + t.id + '"' + (isClauseAgreed ? " disabled" : "") + '>' + (isClauseAgreed ? "Already agreed" : "Propose clause") + '</button>' +
                      '<button type="button" class="btn btn-ghost btn-sm" data-action="edit-coach-draft" data-turn-id="' + t.id + '">Edit wording</button>' +
                    '</div>' +
                  '</div>'
                : "") +
            '</div>'
          );
        }

        if (t.action === "ADVOCATE_APPLIED_EDIT") {
          return (
            '<div class="bubble role-applied" data-turn-id="' + t.id + '">' +
              '<div class="bubble-head">' +
                '<span class="bubble-meta">' +
                  '<span>Agreement updated</span>' +
                  '<button type="button" class="info-tip" data-tip="' + esc(tipForAction(t.action)) + '" aria-label="About update">i</button>' +
                '</span>' +
                '<button type="button" class="btn btn-ghost btn-sm" data-action="open-updated-doc" data-clause="' + esc(t.targetClauseId || "") + '">Open Updated tab</button>' +
              '</div>' +
              formatChatHtml(t.message) +
            '</div>'
          );
        }

        const isProposal = t.action === "CLAUSE_PROPOSAL";
        return (
          '<div class="bubble role-player' + (isProposal ? " proposal" : "") + (isLinked ? " linked-active" : "") + '" data-turn-id="' + t.id + '">' +
            '<div class="bubble-head">' +
              '<span class="bubble-meta">' +
                (t.displayLabel ? '<span class="msg-id">' + esc(t.displayLabel) + '</span>' : "") +
                '<span>' + esc(plainLabelForAction(t.action, null)) + '</span>' +
                (t.targetClauseId ? '<span class="tag tag-neutral" style="padding:1px 7px;font-size:10.5px;">' + esc(t.targetClauseId) + '</span>' : "") +
                '<button type="button" class="info-tip" data-tip="' + esc(tipForAction(t.action)) + '" aria-label="About message">i</button>' +
              '</span>' +
              '<div class="more-wrap">' +
                '<button type="button" class="more-btn" data-menu-toggle="' + t.id + '" aria-label="More options">' + SVG_DOTS + '</button>' +
                renderMoreMenu(t, "left") +
              '</div>' +
            '</div>' +
            formatChatHtml(t.message) +
          '</div>'
        );
      }

      function renderRightBubble(t, turnById, linkedRightId) {
        const isLinked = linkedRightId === t.id;
        if (t.action === "GUARDRAIL_CANCEL") {
          return (
            '<div class="bubble role-blocked" data-turn-id="' + t.id + '">' +
              '<div class="bubble-head">' +
                '<span class="bubble-meta"><span>Bluff blocked</span><button type="button" class="info-tip" data-tip="' + esc(tipForAction(t.action)) + '" aria-label="About guardrail">i</button></span>' +
                '<span class="tag tag-amber">Blocked</span>' +
              '</div>' +
              formatChatHtml(t.message) +
            '</div>'
          );
        }

        const isAgreed = t.action === "REDLINE_SEALED";
        const isGap = t.action === "REDLINE_EXPLOIT";
        const parent = t.replyToTurnId ? turnById.get(t.replyToTurnId) : null;
        const parentLabel = parent ? (parent.displayLabel || "Turn " + parent.turnNumber) : "";
        const parentPreviewRaw = parent ? parent.message.replace(/\\s+/g, " ").trim() : "";
        const parentPreview = parentPreviewRaw.length > 74
          ? parentPreviewRaw.slice(0, 74).replace(/[.!?,;:\\s]+$/, "") + "..."
          : parentPreviewRaw;

        const checkBadge =
          t.groundingStatus === "VERIFIED"
            ? '<span class="tag tag-green" style="font-size:10.5px;padding:1px 7px;">Quote checked</span>'
            : (t.groundingStatus === "DETERMINISTIC"
                ? '<span class="tag tag-neutral" style="font-size:10.5px;padding:1px 7px;">Replay</span>'
                : "");

        return (
          '<div class="bubble role-adversary' + (isAgreed ? " agreed" : (isGap ? " gap" : "")) + (isLinked ? " linked-active" : "") + '" data-turn-id="' + t.id + '">' +
            '<div class="bubble-head">' +
              '<span class="bubble-meta">' +
                (t.displayLabel ? '<span class="msg-id">' + esc(t.displayLabel) + '</span>' : "") +
                '<span>' + esc(plainLabelForAction(t.action, t.flawCategory)) + '</span>' +
                (t.targetClauseId ? '<span class="tag tag-neutral" style="padding:1px 7px;font-size:10.5px;">' + esc(t.targetClauseId) + '</span>' : "") +
                checkBadge +
                '<button type="button" class="info-tip" data-tip="' + esc(tipForAction(t.action)) + '" aria-label="About reply">i</button>' +
              '</span>' +
              '<div class="more-wrap">' +
                '<button type="button" class="more-btn" data-menu-toggle="' + t.id + '" aria-label="More options">' + SVG_DOTS + '</button>' +
                renderMoreMenu(t, "right") +
              '</div>' +
            '</div>' +
            (parent
              ? '<button type="button" class="reply-ref" data-jump-parent="' + parent.id + '" data-self-id="' + t.id + '">' +
                  SVG_REPLY +
                  '<span>' + (parent.role === "adversary" ? "Following " : "Replying to ") + esc(parentLabel) + ': ' + esc(parentPreview) + '</span>' +
                '</button>'
              : "") +
            formatChatHtml(t.message) +
          '</div>'
        );
      }

      function renderDocViewer() {
        const snap = currentGame;
        if (!snap) return;

        document.getElementById("tab-original").className = "btab" + (docTab === "original" ? " active" : "");
        document.getElementById("tab-original").setAttribute("aria-selected", String(docTab === "original"));
        document.getElementById("tab-updated").className = "btab" + (docTab === "updated" ? " active" : "");
        document.getElementById("tab-updated").setAttribute("aria-selected", String(docTab === "updated"));
        document.getElementById("tab-updated-badge").textContent = String(snap.risk.sealedCount);

        const diffBar = document.getElementById("diff-mode-bar");
        diffBar.style.display = docTab === "updated" ? "inline-flex" : "none";
        document.getElementById("diff-clean").className = "seg-btn" + (diffMode === "clean" ? " active" : "");
        document.getElementById("diff-track").className = "seg-btn" + (diffMode === "track" ? " active" : "");

        const segs = buildDocumentSegmentsClient(snap.fullText, snap.clauses);
        const bodyParts = segs.map(seg => {
          if (seg.kind === "plain") {
            return esc(seg.text);
          }
          const c = seg.clause;
          const sev = severityOf(c);
          const idAttr = ' id="doc-clause-' + esc(c.clauseId.replace(/[^a-zA-Z0-9_-]/g, "_")) + '"';
          const isAgreed = c.status === "SEALED" && c.appliedRedline;

          if (docTab === "updated" && isAgreed) {
            const anchor = '<button type="button" class="hl-anchor hl-anchor-green" data-doc-jump="' + esc(c.clauseId) + '">Agreed ' + esc(c.clauseId) + '</button>';
            if (diffMode === "track") {
              return '<span' + idAttr + '><del class="hl-del">' + esc(seg.text) + '</del> <mark class="hl-green" data-doc-jump="' + esc(c.clauseId) + '">' + esc(c.appliedRedline) + '</mark>' + anchor + '</span>';
            }
            return '<mark' + idAttr + ' class="hl-green" data-doc-jump="' + esc(c.clauseId) + '">' + esc(c.appliedRedline) + '</mark>' + anchor;
          }

          if (sev === "LOW" && c.status !== "AT_RISK") {
            return '<span' + idAttr + '>' + esc(seg.text) + '</span>';
          }
          const hlClass = c.status === "AT_RISK" || sev === "WATCH" ? "hl-watch" : "hl-red";
          const ancClass = hlClass === "hl-watch" ? "hl-anchor-amber" : "hl-anchor-red";
          const label = c.status === "AT_RISK"
            ? "Gap found " + c.clauseId
            : (c.uncapped ? c.clauseId + " Uncapped" : (c.quantifiedCents > 0 ? c.clauseId + " " + shortDollars(c.quantifiedCents) : c.clauseId));
          return '<mark' + idAttr + ' class="' + hlClass + '" data-doc-jump="' + esc(c.clauseId) + '" title="Click to debate ' + esc(c.clauseId) + '">' + esc(seg.text) + '</mark>' +
            '<button type="button" class="hl-anchor ' + ancClass + '" data-doc-jump="' + esc(c.clauseId) + '">' + esc(label) + '</button>';
        });

        // Separate first non-empty line as editorial paper title if it looks like a document title.
        const paper = document.getElementById("doc-paper");
        let fullHtml = bodyParts.join("");
        const firstNewline = snap.fullText.indexOf("\\n");
        const firstLine = firstNewline > 0 ? snap.fullText.slice(0, firstNewline).trim() : "";
        if (firstLine && firstLine.length <= 72 && !firstLine.includes("§") && !/^(?:\\d+[.)]|section\\s|article\\s|clause\\s)/i.test(firstLine)) {
          const escTitle = esc(firstLine);
          if (fullHtml.startsWith(escTitle)) {
            fullHtml = '<h1 class="doc-title-line">' + escTitle + '</h1>' + fullHtml.slice(escTitle.length).replace(/^\\s*\\n+/, "");
          }
        }
        paper.innerHTML = '<div class="doc-content">' + fullHtml + '</div>';

        paper.querySelectorAll("[data-doc-jump]").forEach(el => {
          el.addEventListener("click", () => {
            selectedClauseId = el.getAttribute("data-doc-jump");
            setView("debate");
            render();
          });
        });

        // Slim outline rail in document order with step number.
        const outline = document.getElementById("doc-outline-list");
        outline.innerHTML = snap.clauses.map(c => {
          const sev = severityOf(c);
          const dotCls = c.status === "SEALED" ? "dot-green" : (c.status === "AT_RISK" ? "dot-amber" : (sev === "SERIOUS" ? "dot-red" : (sev === "WATCH" ? "dot-amber" : "dot-grey")));
          const val = c.status === "SEALED" ? "Agreed" : (c.uncapped ? "Uncapped" : (c.quantifiedCents > 0 ? shortDollars(c.quantifiedCents) : "Standard"));
          return (
            '<button type="button" class="outline-item" data-scroll-clause="' + esc(c.clauseId) + '">' +
              '<span class="outline-item-left"><span class="outline-dot ' + dotCls + '"></span><span class="outline-item-label">' + esc(c.clauseId) + '</span></span>' +
              '<span style="font-size:11px;color:var(--ink-muted);white-space:nowrap;">' + esc(val) + '</span>' +
            '</button>'
          );
        }).join("");
        outline.querySelectorAll("button[data-scroll-clause]").forEach(btn => {
          btn.addEventListener("click", () => {
            const safe = btn.dataset.scrollClause.replace(/[^a-zA-Z0-9_-]/g, "_");
            const target = document.getElementById("doc-clause-" + safe);
            if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
          });
        });
      }

      function openClausePopup(clause, snap) {
        const dlg = document.getElementById("clause-dialog");
        const sev = severityOf(clause);
        const statusCls = clause.status === "SEALED" ? "tag-green" : (clause.status === "AT_RISK" ? "tag-amber" : (sev === "SERIOUS" ? "tag-red" : "tag-neutral"));
        const statusText = clause.status === "SEALED" ? "Agreed" : (clause.status === "AT_RISK" ? "Gap found" : "Open");
        document.getElementById("clause-dlg-title").textContent = clause.clauseId + " " + clause.heading;
        const stEl = document.getElementById("clause-dlg-status");
        stEl.className = "tag " + statusCls;
        stEl.textContent = statusText;
        const rkEl = document.getElementById("clause-dlg-risk");
        if (clause.uncapped || clause.quantifiedCents > 0) {
          rkEl.style.display = "inline-flex";
          rkEl.textContent = clause.uncapped ? "Uncapped" : shortDollars(clause.quantifiedCents);
        } else {
          rkEl.style.display = "none";
        }
        const depIds = (clause.dependsOn || []).filter(id => id !== clause.clauseId);
        const depLine = depIds.length === 0 ? "Independent clause" : "Linked after " + depIds.join(", ");
        const presetHtml =
          clause.status !== "SEALED" && clause.patchOptions && clause.patchOptions.length > 0
            ? '<div style="font-size:12px;font-weight:600;color:var(--ink-muted);margin-top:2px;">Suggested formal proposals (reviewed by ' + esc(snap.persona) + ' before updating the agreement)</div>' +
              '<div class="presets-row">' +
                clause.patchOptions.map(p => (
                  '<button type="button" class="preset-chip" data-dlg-patch="' + esc(p.id) + '">Propose: ' + esc(p.label) + '</button>'
                )).join("") +
              '</div>'
            : (clause.status !== "SEALED"
                ? '<div class="proof-row" style="align-items:center;">' +
                    '<div><strong>No preset templates for this contract</strong><span>Ask your AI Advocate to draft tailored replacement wording.</span></div>' +
                    '<button type="button" class="btn btn-coach btn-sm" id="btn-dlg-draft">Draft with Advocate</button>' +
                  '</div>'
                : "");

        const body = document.getElementById("clause-dlg-body");
        const initialProblem = clause.scenarioPrompt ? clause.scenarioPrompt.trim() : "";
        body.innerHTML =
          '<div class="proof-row" style="align-items:flex-start;">' +
            '<div style="flex:1;min-width:0;">' +
              '<div style="display:flex;align-items:center;gap:6px;margin-bottom:2px;">' +
                '<strong>The problem</strong>' +
                '<span class="tag tag-neutral" id="clause-dlg-source" style="font-size:10.5px;padding:1px 7px;">' + (initialProblem ? (BOOT.mode === "OFFLINE_REPLAY" ? "Replay" : "Summary") : "Analyzing") + '</span>' +
              '</div>' +
              '<span id="clause-dlg-problem">' +
                (initialProblem ? esc(initialProblem + " (" + depLine + ")") : "Analyzing this clause with AI...") +
              '</span>' +
            '</div>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="btn-dlg-refresh-ai">' + (initialProblem ? "Refresh AI" : "Retry") + '</button>' +
          '</div>' +
          '<div class="clause-drawer">' +
            '<div style="font-size:11.5px;font-weight:700;color:var(--ink-muted);">' + (clause.status === "SEALED" && clause.appliedRedline ? "Agreed replacement wording" : "Original clause wording") + '</div>' +
            '<div class="clause-verbatim">' + esc(clause.status === "SEALED" && clause.appliedRedline ? clause.appliedRedline : clause.text) + '</div>' +
          '</div>' +
          presetHtml +
          '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;">' +
            '<button type="button" class="btn btn-tonal btn-sm" id="btn-dlg-read-doc">Read in document</button>' +
          '</div>';

        async function loadAiProblem(forceRefresh) {
          const probEl = document.getElementById("clause-dlg-problem");
          const srcEl = document.getElementById("clause-dlg-source");
          const refBtn = document.getElementById("btn-dlg-refresh-ai");
          if (!probEl || !srcEl || !refBtn || !currentGame) return;
          refBtn.disabled = true;
          srcEl.textContent = "Analyzing";
          probEl.textContent = "Analyzing this clause with AI...";
          try {
            const out = await apiFetch("/api/explain-clause", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ gameId: currentGame.gameId, clauseId: clause.clauseId, forceRefresh: Boolean(forceRefresh) }),
            });
            currentGame = out.snapshot;
            probEl.textContent = out.problemSummary + " (" + depLine + ")";
            srcEl.textContent = out.source === "ai" ? "AI analysis" : (out.source === "replay" ? "Replay" : "Cached");
            refBtn.textContent = "Refresh AI";
          } catch (err) {
            srcEl.textContent = "Error";
            probEl.textContent = err.message || "Could not analyze this clause right now.";
            refBtn.textContent = "Retry";
          } finally {
            refBtn.disabled = false;
          }
        }

        document.getElementById("btn-dlg-refresh-ai").addEventListener("click", () => loadAiProblem(true));
        if (!initialProblem) {
          loadAiProblem(false);
        }

        body.querySelectorAll("button[data-dlg-patch]").forEach(btn => {
          btn.addEventListener("click", () => {
            dlg.close();
            submitPresetProposal(clause.clauseId, btn.dataset.dlgPatch);
          });
        });
        const draftBtn = document.getElementById("btn-dlg-draft");
        if (draftBtn) {
          draftBtn.addEventListener("click", () => {
            dlg.close();
            askAdvocate("draft");
          });
        }
        document.getElementById("btn-dlg-read-doc").addEventListener("click", () => {
          dlg.close();
          setView("doc", clause.status === "SEALED" ? "updated" : "original");
          requestAnimationFrame(() => {
            const safe = clause.clauseId.replace(/[^a-zA-Z0-9_-]/g, "_");
            const el = document.getElementById("doc-clause-" + safe);
            if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
          });
        });
        dlg.showModal();
      }

      function render() {
        renderNav();
        const snap = currentGame;
        if (!snap) return;

        // Top doc badge
        const badge = document.getElementById("doc-badge");
        if (snap.risk.sealedCount > 0) {
          badge.style.display = "inline-grid";
          badge.textContent = String(snap.risk.sealedCount);
        } else {
          badge.style.display = "none";
        }

        // Hero exposure (never show fake "$0 at risk" for unquantified non-USD contracts)
        const numEl = document.getElementById("hero-num");
        const isUnquantified =
          snap.stakeCents === 0 &&
          snap.risk.quantifiedExposureCents === 0 &&
          snap.risk.uncappedTrapsCount === 0 &&
          snap.risk.openLoopholesCount > 0;
        numEl.textContent = isUnquantified
          ? "Review"
          : shortDollars(snap.risk.quantifiedExposureCents);
        numEl.className = "exposure-num" + (snap.status === "VICTORY" || (snap.risk.quantifiedExposureCents === 0 && snap.risk.uncappedTrapsCount === 0 && !isUnquantified) ? " zero" : "");
        document.getElementById("hero-sub").textContent =
          snap.status === "VICTORY"
            ? "all agreed"
            : isUnquantified
              ? "no dollar amounts found"
              : "at risk";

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

        // Dependency-ordered clause track (independent clauses FIRST, dependent LAST!)
        const ordClauses = orderedClauses(snap);
        const track = document.getElementById("clause-track");
        const parts = [];
        ordClauses.forEach((c, idx) => {
          const sev = severityOf(c);
          const depIds = (c.dependsOn || []).filter(id => id !== c.clauseId);
          const depText = depIds.length === 0 ? "Independent" : "After " + depIds.join(", ");
          const val = c.status === "SEALED"
            ? "Agreed"
            : (c.uncapped ? "Uncapped" : (c.quantifiedCents > 0 ? shortDollars(c.quantifiedCents) : (sev === "LOW" ? "Standard" : "Watch")));
          const isSel = c.clauseId === selectedClauseId;
          const isSwitched = snap.lastPivotFromClauseId && snap.activeClauseId === c.clauseId;
          parts.push(
            '<button type="button" class="clause-pill st-' + esc(c.status) + ' sev-' + esc(sev) + (isSel ? " selected" : "") + (isSwitched ? " switched-target" : "") + '" data-clause="' + esc(c.clauseId) + '">' +
              '<span class="clause-pill-top"><span>' + esc(c.clauseId) + '</span><span class="step-num">' + (idx + 1) + '</span></span>' +
              '<span class="clause-pill-val">' + esc(val) + '</span>' +
              '<span class="clause-pill-dep">' + esc(depText) + '</span>' +
            '</button>'
          );
          if (idx < ordClauses.length - 1) {
            parts.push('<span class="connector">' + SVG_CHEV + '</span>');
          }
        });
        track.innerHTML = parts.join("");
        track.querySelectorAll("button[data-clause]").forEach(btn => {
          btn.addEventListener("click", () => {
            selectedClauseId = btn.dataset.clause;
            openMenuTurnId = null;
            shouldScrollBottom = true;
            render();
          });
        });

        const hasOverflow = ordClauses.length > 3;
        const prevBtn = document.getElementById("track-prev");
        const nextBtn = document.getElementById("track-next");
        if (prevBtn && nextBtn) {
          prevBtn.className = "track-scroll-btn" + (hasOverflow ? " show" : "");
          nextBtn.className = "track-scroll-btn" + (hasOverflow ? " show" : "");
        }
        const selectedBtn = track.querySelector("button.clause-pill.selected");
        if (selectedBtn && hasOverflow) {
          const tRect = track.getBoundingClientRect();
          const bRect = selectedBtn.getBoundingClientRect();
          const targetLeft = track.scrollLeft + (bRect.left - tRect.left) - (track.clientWidth - bRect.width) / 2;
          track.scrollLeft = Math.max(0, targetLeft);
        }
        requestAnimationFrame(syncTrackScrollBtns);

        // Top banners
        const bannerSlot = document.getElementById("banner-slot");
        if (snap.injectionFindings && snap.injectionFindings.length > 0) {
          bannerSlot.innerHTML =
            '<div class="banner banner-red"><span>Prompt injection blocked inside ' + esc(snap.injectionFindings.map(f => f.clauseId).join(", ")) + '</span><span class="tag tag-red">Isolated</span></div>';
        } else if (snap.status === "VICTORY") {
          bannerSlot.innerHTML =
            '<div class="banner banner-green">' +
              '<span>All clauses agreed for ' + esc(snap.title) + ' — ' + esc(snap.risk.sealedSavedFormatted) + ' protected</span>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                '<button type="button" class="btn btn-tonal btn-sm" id="btn-win-doc">Open Updated document</button>' +
                '<a class="btn btn-green btn-sm" href="' + esc(API_BASE + "/api/export?gameId=" + encodeURIComponent(snap.gameId)) + '">Download (.md)</a>' +
              '</div>' +
            '</div>';
          document.getElementById("btn-win-doc").addEventListener("click", () => setView("doc", "updated"));
        } else if (snap.activeClauseId && selectedClauseId && snap.activeClauseId !== selectedClauseId) {
          bannerSlot.innerHTML =
            '<div class="banner banner-blue">' +
              '<span>Viewing ' + esc(selectedClauseId) + '. Live negotiation is focused on ' + esc(snap.activeClauseId) + '.</span>' +
              '<button type="button" class="btn btn-primary btn-sm" id="btn-jump-active">Jump to ' + esc(snap.activeClauseId) + '</button>' +
            '</div>';
          document.getElementById("btn-jump-active").addEventListener("click", () => {
            selectedClauseId = snap.activeClauseId;
            render();
          });
        } else {
          bannerSlot.innerHTML = "";
        }

        // Context strip for selected clause (compact single bar; full problem + wording opens in popup)
        const clause = snap.clauses.find(c => c.clauseId === selectedClauseId) || ordClauses[0];
        const ctxBar = document.getElementById("clause-context-bar");
        if (clause) {
          const sev = severityOf(clause);
          const statusCls = clause.status === "SEALED" ? "tag-green" : (clause.status === "AT_RISK" ? "tag-amber" : (sev === "SERIOUS" ? "tag-red" : "tag-neutral"));
          const statusText = clause.status === "SEALED" ? "Agreed" : (clause.status === "AT_RISK" ? "Gap found" : "Open");
          ctxBar.innerHTML =
            '<div class="context-summary">' +
              '<div class="context-title">' +
                '<span>' + esc(clause.clauseId) + ' ' + esc(clause.heading) + '</span>' +
                '<span class="tag ' + statusCls + '">' + esc(statusText) + '</span>' +
                (clause.uncapped || clause.quantifiedCents > 0
                  ? '<span class="tag tag-neutral">' + esc(clause.uncapped ? "Uncapped" : shortDollars(clause.quantifiedCents)) + '</span>'
                  : "") +
              '</div>' +
              '<div class="context-actions">' +
                '<button type="button" class="btn btn-ghost btn-sm" id="btn-open-clause-dlg">View problem</button>' +
                '<button type="button" class="btn btn-tonal btn-sm" id="btn-ctx-doc">Read in document</button>' +
              '</div>' +
            '</div>';
          document.getElementById("btn-open-clause-dlg").addEventListener("click", () => openClausePopup(clause, snap));
          document.getElementById("btn-ctx-doc").addEventListener("click", () => {
            setView("doc", clause.status === "SEALED" ? "updated" : "original");
            requestAnimationFrame(() => {
              const safe = clause.clauseId.replace(/[^a-zA-Z0-9_-]/g, "_");
              const el = document.getElementById("doc-clause-" + safe);
              if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
            });
          });
        }

        // Update filter buttons
        document.getElementById("filter-clause").className = "seg-btn" + (threadScope === "clause" ? " active" : "");
        document.getElementById("filter-all").className = "seg-btn" + (threadScope === "all" ? " active" : "");

        // Split turns cleanly into Left (Player + Private Advocate + Applied updates) and Right (Counterparty + Blocked bluffs)
        const turnById = new Map(snap.turns.map(t => [t.id, t]));
        const visibleTurns = snap.turns.filter(t => {
          if (t.action === "SYSTEM_RESET" || t.action === "VICTORY") return false;
          if (threadScope === "all") return true;
          return t.targetClauseId === (clause && clause.clauseId) || t.pivotedFromClauseId === (clause && clause.clauseId);
        });

        const leftTurns = visibleTurns.filter(t => t.role === "player" || t.role === "advocate");
        const rightTurns = visibleTurns.filter(t => t.role === "adversary" || (t.role === "referee" && t.action === "GUARDRAIL_CANCEL"));

        if (!highlightedPair || (!leftTurns.some(t => t.id === highlightedPair.leftId) && !rightTurns.some(t => t.id === highlightedPair.rightId))) {
          highlightedPair = findLatestLinkedPair(snap, leftTurns, rightTurns);
        }

        const linkedLeftId = highlightedPair ? highlightedPair.leftId : null;
        const linkedRightId = highlightedPair ? highlightedPair.rightId : null;

        const leftBox = document.getElementById("left-chat");
        leftBox.innerHTML = leftTurns.length === 0
          ? '<div class="empty-chat">No arguments sent on ' + esc(clause ? clause.clauseId : "this clause") + ' yet. Write a point below or click Ask Advocate for private coaching.</div>'
          : leftTurns.map(t => renderLeftBubble(t, snap, linkedLeftId)).join("");

        const rightBox = document.getElementById("right-chat");
        const rParts = [];
        let lastClauseSeen = null;
        for (const t of rightTurns) {
          if (t.pivotedFromClauseId && t.targetClauseId && t.targetClauseId !== lastClauseSeen) {
            rParts.push('<div class="switch-divider">Switched from ' + esc(t.pivotedFromClauseId) + ' to ' + esc(t.targetClauseId) + '</div>');
          }
          rParts.push(renderRightBubble(t, turnById, linkedRightId));
          if (t.targetClauseId) lastClauseSeen = t.targetClauseId;
        }
        rightBox.innerHTML = rParts.length === 0
          ? '<div class="empty-chat">No counterparty replies on ' + esc(clause ? clause.clauseId : "this clause") + ' yet.</div>'
          : rParts.join("");

        // Counterparty pane header
        document.getElementById("adv-pane-title").textContent = snap.persona;
        const advStatus = document.getElementById("adv-pane-status");
        if (snap.status === "VICTORY") {
          advStatus.className = "tag tag-green";
          advStatus.textContent = "All agreed";
        } else if (clause && clause.status === "SEALED") {
          advStatus.className = "tag tag-green";
          advStatus.textContent = "Agreed on " + clause.clauseId;
        } else if (clause && clause.status === "AT_RISK") {
          advStatus.className = "tag tag-amber";
          advStatus.textContent = "Waiting for revision";
        } else {
          advStatus.className = "tag tag-red";
          advStatus.textContent = "Reviewing " + (snap.activeClauseId || "");
        }

        // Debate nudge bar (advisory ONLY — never auto-seals!)
        const nudgeSlot = document.getElementById("nudge-slot");
        if (clause && clause.status !== "SEALED" && clause.debateTurnsCount >= 3) {
          nudgeSlot.innerHTML =
            '<div class="nudge-bar">' +
              '<span>Ready to lock concrete terms? Draft a formal clause to propose.</span>' +
              '<button type="button" class="btn btn-primary btn-sm" id="btn-nudge-draft">Draft formal clause</button>' +
            '</div>';
          document.getElementById("btn-nudge-draft").addEventListener("click", () => askAdvocate("draft"));
        } else {
          nudgeSlot.innerHTML = "";
        }

        // Bind bubble links, coach buttons, clause pills, and More menus
        bindChatEvents(snap, turnById, leftTurns, rightTurns);

        if (viewMode === "doc") renderDocViewer();
        const doScroll = shouldScrollBottom;
        shouldScrollBottom = false;
        requestAnimationFrame(() => {
          if (doScroll) {
            leftBox.scrollTop = leftBox.scrollHeight;
            rightBox.scrollTop = rightBox.scrollHeight;
          }
          drawThreadLink();
        });
      }

      function bindChatEvents(snap, turnById, leftTurns, rightTurns) {
        // Clickable inline §X badges
        document.querySelectorAll("button[data-ref-clause]").forEach(btn => {
          btn.addEventListener("click", () => {
            const target = snap.clauses.find(c => c.clauseId.toLowerCase() === btn.dataset.refClause.toLowerCase());
            if (target) {
              selectedClauseId = target.clauseId;
              render();
            }
          });
        });

        // Clicking reply-reference chip highlights & scrolls paired bubbles
        document.querySelectorAll("button[data-jump-parent]").forEach(btn => {
          btn.addEventListener("click", () => {
            const parentId = Number(btn.dataset.jumpParent);
            const selfId = Number(btn.dataset.selfId);
            const parentTurn = turnById.get(parentId);
            const parentOnRight = Boolean(parentTurn && parentTurn.role === "adversary");
            if (parentOnRight) {
              const pEl = document.querySelector('[data-turn-id="' + parentId + '"]');
              if (pEl) pEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
              return;
            }
            focusLinkedPair(parentId, selfId, "left");
          });
        });

        // Hovering a linked bubble updates the SVG bezier thread arc live
        leftTurns.forEach(t => {
          const el = document.querySelector('[data-turn-id="' + t.id + '"]');
          if (!el) return;
          el.addEventListener("mouseenter", () => {
            const reply =
              rightTurns.find(r => r.role === "adversary" && r.replyToTurnId === t.id) ||
              rightTurns.find(r => r.replyToTurnId === t.id);
            if (reply) focusLinkedPair(t.id, reply.id, null);
          });
        });
        rightTurns.forEach(t => {
          const el = document.querySelector('[data-turn-id="' + t.id + '"]');
          if (!el) return;
          el.addEventListener("mouseenter", () => {
            if (t.replyToTurnId && leftTurns.some(l => l.id === t.replyToTurnId)) {
              focusLinkedPair(t.replyToTurnId, t.id, null);
            }
          });
        });

        // More (...) menu toggles and actions
        document.querySelectorAll("button[data-menu-toggle]").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const id = Number(btn.dataset.menuToggle);
            openMenuTurnId = openMenuTurnId === id ? null : id;
            render();
          });
        });
        document.querySelectorAll("button[data-menu-act]").forEach(btn => {
          btn.addEventListener("click", async (e) => {
            e.stopPropagation();
            const act = btn.dataset.menuAct;
            const turn = turnById.get(Number(btn.dataset.turnId));
            openMenuTurnId = null;
            if (!turn) { render(); return; }
            const input = document.getElementById("composer-input");
            if (act === "copy") {
              try { await navigator.clipboard.writeText(turn.message); setToast("Copied message"); }
              catch { setToast("Copy unavailable in this browser", true); }
            } else if (act === "quote") {
              setReplyContext(turn.message, turn.displayLabel || "turn " + turn.turnNumber);
              setComposerMode("argue");
              input.value = 'Regarding ' + (turn.displayLabel || "") + ' ("' + turn.message.slice(0, 90).replace(/\\s+/g, " ") + '"): ';
              input.focus();
            } else if (act === "edit") {
              input.value = turn.message;
              setComposerMode(turn.action === "CLAUSE_PROPOSAL" ? "propose" : "argue");
              input.focus();
            } else if (act === "coach") {
              render();
              await askAdvocate("coach", turn.message);
              return;
            } else if (act === "doc" && turn.targetClauseId) {
              selectedClauseId = turn.targetClauseId;
              setView("doc", "original");
              requestAnimationFrame(() => {
                const safe = turn.targetClauseId.replace(/[^a-zA-Z0-9_-]/g, "_");
                const el = document.getElementById("doc-clause-" + safe);
                if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
              });
              return;
            }
            render();
          });
        });

        // Coach recommendation actions (User D2!)
        document.querySelectorAll("button[data-action='send-coach-arg']").forEach(btn => {
          btn.addEventListener("click", async () => {
            const turn = turnById.get(Number(btn.dataset.turnId));
            if (turn && turn.metadata && turn.metadata.suggestedArgument) {
              await sendDebateText(turn.metadata.suggestedArgument, "Advocate suggestion sent by you");
            }
          });
        });
        document.querySelectorAll("button[data-action='edit-coach-arg']").forEach(btn => {
          btn.addEventListener("click", () => {
            const turn = turnById.get(Number(btn.dataset.turnId));
            if (turn && turn.metadata && turn.metadata.suggestedArgument) {
              setComposerMode("argue");
              const input = document.getElementById("composer-input");
              input.value = turn.metadata.suggestedArgument;
              input.focus();
            }
          });
        });
        document.querySelectorAll("button[data-action='propose-coach-draft']").forEach(btn => {
          btn.addEventListener("click", async () => {
            const turn = turnById.get(Number(btn.dataset.turnId));
            if (turn && turn.metadata && turn.metadata.draftClauseText) {
              await sendProposalText(turn.metadata.draftClauseText, "advocate_draft");
            }
          });
        });
        document.querySelectorAll("button[data-action='edit-coach-draft']").forEach(btn => {
          btn.addEventListener("click", () => {
            const turn = turnById.get(Number(btn.dataset.turnId));
            if (turn && turn.metadata && turn.metadata.draftClauseText) {
              setComposerMode("propose");
              const input = document.getElementById("composer-input");
              input.value = turn.metadata.draftClauseText;
              input.focus();
            }
          });
        });
        document.querySelectorAll("button[data-action='open-updated-doc']").forEach(btn => {
          btn.addEventListener("click", () => {
            const targetCid = btn.dataset.clause;
            setView("doc", "updated");
            if (targetCid) {
              requestAnimationFrame(() => {
                const safe = targetCid.replace(/[^a-zA-Z0-9_-]/g, "_");
                const el = document.getElementById("doc-clause-" + safe);
                if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
              });
            }
          });
        });
      }

      async function retryOpeningTurn(gameId) {
        if (!gameId || busy) return;
        setBusy(true, "Retrying counterparty opening point...");
        clearApiError();
        try {
          const snap = await apiFetch("/api/retry-opening", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ gameId }),
          });
          currentGame = snap;
          selectedClauseId = snap.activeClauseId || selectedClauseId;
          shouldScrollBottom = true;
          render();
        } catch (err) {
          if (err.data && err.data.snapshot) {
            currentGame = err.data.snapshot;
            render();
          }
          showApiError(err, () => retryOpeningTurn(gameId));
        } finally {
          setBusy(false);
        }
      }

      async function startContract(contractId) {
        if (busy) return;
        setBusy(true, "Opening agreement...");
        setToast("");
        clearApiError();
        try {
          const snap = await apiFetch("/api/start", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ contractId }),
          });
          currentGame = snap;
          selectedClauseId = snap.activeClauseId || (orderedClauses(snap)[0] && orderedClauses(snap)[0].clauseId) || null;
          highlightedPair = null;
          shouldScrollBottom = true;
          docTab = "original";
          setView("debate");
          render();
        } catch (err) {
          if (err.data && err.data.snapshot) {
            currentGame = err.data.snapshot;
            selectedClauseId = err.data.snapshot.activeClauseId || (orderedClauses(err.data.snapshot)[0] && orderedClauses(err.data.snapshot)[0].clauseId) || null;
            render();
            showApiError(err, () => retryOpeningTurn(err.data.snapshot.gameId));
          } else {
            showApiError(err, () => startContract(contractId));
          }
        } finally {
          setBusy(false);
        }
      }

      async function sendDebateText(text, sourceLabel) {
        if (!currentGame || busy) return;
        const clauseId = selectedClauseId || currentGame.activeClauseId;
        if (!clauseId) return;
        setBusy(true, "Waiting for " + currentGame.persona + " reply...");
        setToast("");
        clearApiError();
        try {
          const out = await apiFetch("/api/debate", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              gameId: currentGame.gameId,
              clauseId,
              message: text,
              sourceLabel: sourceLabel || "You",
            }),
          });
          currentGame = out.snapshot;
          selectedClauseId = clauseId;
          setReplyContext("", "");
          highlightedPair = null;
          shouldScrollBottom = true;
          render();
          setToast(out.reachedDebateNudge ? "Ready to draft formal wording when you are." : "");
        } catch (err) {
          if (err.data && err.data.snapshot) {
            currentGame = err.data.snapshot;
            render();
          }
          showApiError(err, () => sendDebateText(text, sourceLabel));
        } finally {
          setBusy(false);
        }
      }

      async function askAdvocate(mode, focusNote) {
        if (!currentGame || busy) return;
        const clauseId = selectedClauseId || currentGame.activeClauseId;
        if (!clauseId) return;
        setBusy(true, mode === "draft" ? "Advocate is drafting formal wording..." : "Advocate is reviewing the debate...");
        setToast("");
        clearApiError();
        try {
          const out = await apiFetch("/api/coach", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ gameId: currentGame.gameId, clauseId, mode, focusNote }),
          });
          currentGame = out.snapshot;
          selectedClauseId = clauseId;
          shouldScrollBottom = true;
          render();
          setToast("Private Advocate suggestion ready.");
        } catch (err) {
          if (err.data && err.data.snapshot) {
            currentGame = err.data.snapshot;
            render();
          }
          showApiError(err, () => askAdvocate(mode, focusNote));
        } finally {
          setBusy(false);
        }
      }

      async function sendProposalText(formalText, proposalSource) {
        if (!currentGame || busy) return;
        const clauseId = selectedClauseId || currentGame.activeClauseId;
        if (!clauseId) return;
        setBusy(true, currentGame.persona + " is reviewing your formal proposal...");
        setToast("");
        clearApiError();
        try {
          const out = await apiFetch("/api/redline", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              gameId: currentGame.gameId,
              clauseId,
              redlineText: formalText,
              proposalSource: proposalSource || "player",
            }),
          });
          currentGame = out.snapshot;
          highlightedPair = null;
          shouldScrollBottom = true;
          if (out.agreed) {
            docTab = "updated";
            selectedClauseId = out.snapshot.activeClauseId || clauseId;
            setComposerMode("argue");
            setToast("Agreed. Updated " + clauseId + " in the Updated document.");
            if (out.apiWarning) {
              showApiError(out.apiWarning, () => retryOpeningTurn(out.snapshot.gameId));
            }
          } else {
            selectedClauseId = clauseId;
            setToast("Gap found on " + clauseId + ". Agreement unchanged.");
          }
          render();
        } catch (err) {
          if (err.data && err.data.snapshot) {
            currentGame = err.data.snapshot;
            render();
          }
          showApiError(err, () => sendProposalText(formalText, proposalSource));
        } finally {
          setBusy(false);
        }
      }

      async function submitPresetProposal(clauseId, patchId) {
        if (!currentGame || busy) return;
        setBusy(true, currentGame.persona + " is reviewing suggested proposal...");
        setToast("");
        clearApiError();
        try {
          const prevSealed = currentGame.risk.sealedCount;
          const snap = await apiFetch("/api/patch", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ gameId: currentGame.gameId, clauseId, patchId }),
          });
          currentGame = snap;
          highlightedPair = null;
          shouldScrollBottom = true;
          if (snap.risk.sealedCount > prevSealed) {
            docTab = "updated";
            selectedClauseId = snap.activeClauseId || clauseId;
            setComposerMode("argue");
            setToast("Agreed. Updated " + clauseId + " in the Updated document.");
            if (snap.apiWarning) {
              showApiError(snap.apiWarning, () => retryOpeningTurn(snap.gameId));
            }
          } else {
            selectedClauseId = clauseId;
            setToast("Counterparty raised an objection. Agreement unchanged.");
          }
          render();
        } catch (err) {
          if (err.data && err.data.snapshot) {
            currentGame = err.data.snapshot;
            render();
          }
          showApiError(err, () => submitPresetProposal(clauseId, patchId));
        } finally {
          setBusy(false);
        }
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

      async function startUploadOrPaste() {
        if (busy) return;
        const errBox = document.getElementById("upload-error");
        errBox.style.display = "none";
        const title = document.getElementById("paste-title").value.trim() || undefined;
        const persona = document.getElementById("paste-persona").value;
        const stakeDollars = Number(document.getElementById("paste-stake").value);
        const stakeCents = stakeDollars > 0 ? Math.round(stakeDollars * 100) : 0;

        try {
          let snap;
          if (pendingFile) {
            setBusy(true, "Extracting full agreement...");
            if (pendingFile.name.toLowerCase().endsWith(".pdf")) {
              const base64Data = await fileToBase64(pendingFile);
              snap = await apiFetch("/api/upload-pdf", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ fileName: pendingFile.name, base64Data, title, persona, stakeCents }),
              });
            } else {
              const rawText = await pendingFile.text();
              snap = await apiFetch("/api/start", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ rawText, title: title || pendingFile.name.replace(/\\.(txt|md)$/i, ""), persona, stakeCents }),
              });
            }
            pendingFile = null;
            document.getElementById("dropzone-title").textContent = "Drop a contract PDF, TXT, or MD";
            document.getElementById("pdf-file-input").value = "";
          } else {
            const rawText = document.getElementById("paste-text").value.trim();
            if (!rawText) {
              errBox.textContent = "Choose a PDF/TXT file or paste contract text first.";
              errBox.style.display = "block";
              return;
            }
            setBusy(true, "Parsing full agreement...");
            snap = await apiFetch("/api/start", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ rawText, title: title || "Uploaded Agreement", persona, stakeCents }),
            });
          }
          document.getElementById("paste-dialog").close();
          currentGame = snap;
          selectedClauseId = snap.activeClauseId || (orderedClauses(snap)[0] && orderedClauses(snap)[0].clauseId) || null;
          highlightedPair = null;
          docTab = "original";
          setView("doc", "original");
          render();
          setToast("Loaded " + snap.clauses.length + " clauses in dependency order.");
        } catch (err) {
          if (err.data && err.data.snapshot) {
            document.getElementById("paste-dialog").close();
            currentGame = err.data.snapshot;
            selectedClauseId = err.data.snapshot.activeClauseId || (orderedClauses(err.data.snapshot)[0] && orderedClauses(err.data.snapshot)[0].clauseId) || null;
            highlightedPair = null;
            docTab = "original";
            setView("doc", "original");
            render();
            showApiError(err, () => retryOpeningTurn(err.data.snapshot.gameId));
          } else {
            errBox.textContent = err.message;
            errBox.style.display = "block";
          }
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
          const msg = check.cancel
            ? ("Blocked: " + (check.reason || "ungrounded claim rejected by rail."))
            : "Allowed";
          setToast(msg, check.cancel);
          if (showInModal) document.getElementById("proof-bluff-result").textContent = msg;
        } catch (err) {
          setToast(err.message, true);
        }
      }

      async function resetFight() {
        if (!currentGame || busy) return;
        setBusy(true, "Resetting negotiation...");
        try {
          const snap = await apiFetch("/api/reset", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ gameId: currentGame.gameId }),
          });
          currentGame = snap;
          selectedClauseId = snap.activeClauseId;
          highlightedPair = null;
          shouldScrollBottom = true;
          docTab = "original";
          render();
          setToast("Reset to original agreement.");
        } catch (err) {
          setToast(err.message, true);
        } finally {
          setBusy(false);
        }
      }

      // Close open popover menu on outside click
      document.addEventListener("click", () => {
        if (openMenuTurnId !== null) {
          openMenuTurnId = null;
          render();
        }
      });

      function syncTrackScrollBtns() {
        const track = document.getElementById("clause-track");
        const prevBtn = document.getElementById("track-prev");
        const nextBtn = document.getElementById("track-next");
        if (!track || !prevBtn || !nextBtn) return;
        prevBtn.disabled = track.scrollLeft <= 2;
        nextBtn.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
      }

      // Redraw SVG thread line cleanly on scroll / resize
      document.getElementById("left-chat").addEventListener("scroll", () => requestAnimationFrame(drawThreadLink));
      document.getElementById("right-chat").addEventListener("scroll", () => requestAnimationFrame(drawThreadLink));
      document.getElementById("clause-track").addEventListener("scroll", () => requestAnimationFrame(syncTrackScrollBtns));
      document.getElementById("track-prev").addEventListener("click", () => {
        document.getElementById("clause-track").scrollBy({ left: -170, behavior: "smooth" });
      });
      document.getElementById("track-next").addEventListener("click", () => {
        document.getElementById("clause-track").scrollBy({ left: 170, behavior: "smooth" });
      });
      window.addEventListener("resize", () => {
        requestAnimationFrame(drawThreadLink);
        requestAnimationFrame(syncTrackScrollBtns);
      });

      // Composer events
      document.getElementById("mode-argue").addEventListener("click", () => setComposerMode("argue"));
      document.getElementById("mode-propose").addEventListener("click", () => setComposerMode("propose"));
      document.getElementById("btn-clear-reply").addEventListener("click", () => setReplyContext("", ""));
      document.getElementById("btn-ask-advocate").addEventListener("click", () => askAdvocate("coach"));
      document.getElementById("btn-draft-clause").addEventListener("click", () => askAdvocate("draft"));
      document.getElementById("composer-input").addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          document.getElementById("composer-form").requestSubmit();
        }
      });
      document.getElementById("composer-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const input = document.getElementById("composer-input");
        const val = input.value.trim();
        if (!val || busy) return;
        input.value = "";
        if (composerMode === "propose") {
          await sendProposalText(val, "player");
        } else {
          await sendDebateText(val, "You");
        }
      });

      // Filters & views
      document.getElementById("filter-clause").addEventListener("click", () => { threadScope = "clause"; highlightedPair = null; shouldScrollBottom = true; render(); });
      document.getElementById("filter-all").addEventListener("click", () => { threadScope = "all"; highlightedPair = null; shouldScrollBottom = true; render(); });
      document.getElementById("view-debate").addEventListener("click", () => setView("debate"));
      document.getElementById("view-doc").addEventListener("click", () => setView("doc"));
      document.getElementById("tab-original").addEventListener("click", () => { docTab = "original"; renderDocViewer(); });
      document.getElementById("tab-updated").addEventListener("click", () => { docTab = "updated"; renderDocViewer(); });
      document.getElementById("diff-clean").addEventListener("click", () => { diffMode = "clean"; renderDocViewer(); });
      document.getElementById("diff-track").addEventListener("click", () => { diffMode = "track"; renderDocViewer(); });
      document.getElementById("btn-back-debate").addEventListener("click", () => setView("debate"));
      document.getElementById("btn-doc-export").addEventListener("click", () => {
        if (!currentGame) return;
        window.location.href = API_BASE + "/api/export?gameId=" + encodeURIComponent(currentGame.gameId);
      });

      // File upload drag & drop
      const fileInput = document.getElementById("pdf-file-input");
      const dropzone = document.getElementById("pdf-dropzone");
      function selectFile(f) {
        if (!f) return;
        pendingFile = f;
        document.getElementById("dropzone-title").textContent = f.name;
        document.getElementById("dropzone-sub").textContent = (f.size / 1024).toFixed(1) + " KB ready";
      }
      fileInput.addEventListener("change", () => selectFile(fileInput.files && fileInput.files[0]));
      dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("drag"); });
      dropzone.addEventListener("dragleave", () => dropzone.classList.remove("drag"));
      dropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropzone.classList.remove("drag");
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) selectFile(e.dataTransfer.files[0]);
      });

      // Dialogs & footer
      document.getElementById("btn-close-clause-dlg").addEventListener("click", () => document.getElementById("clause-dialog").close());
      document.getElementById("btn-open-proof").addEventListener("click", () => document.getElementById("proof-dialog").showModal());
      document.getElementById("btn-close-proof").addEventListener("click", () => document.getElementById("proof-dialog").close());
      document.getElementById("btn-open-guide").addEventListener("click", () => document.getElementById("guide-dialog").showModal());
      document.getElementById("btn-close-guide").addEventListener("click", () => document.getElementById("guide-dialog").close());
      document.getElementById("btn-close-paste").addEventListener("click", () => document.getElementById("paste-dialog").close());
      document.getElementById("btn-start-paste").addEventListener("click", startUploadOrPaste);
      document.getElementById("btn-load-injection").addEventListener("click", () => {
        pendingFile = null;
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
