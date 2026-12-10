// ============================================================================
// SPACE MONOPOLY PORT — DIALOG CORE MODULE (dialogs-core.ts) — rev 8
// Structural split of dialogs.ts rev 8 (Session 27): this module holds
// dialog CSS injection, shared DOM helpers, the modal wrapper + queue,
// and the generic boxes. History/rationale: ARCHIVE.md (Sections 0–5;
// former DIALOGS-NOTES §13.2 absorbed) / RENDERER-ARCHIVE.md (renderer
// deep history). Former notes files dissolved Session 28.
//
// rev 8 (Session 34): Lee ruling (option a — BROAD SCOPE): the rev-6
// stretch+center treatment moves to ALL modal tables (.sm-modal table,
// width:100% + auto margins + centered cells) — Game Over standings and
// High Scores tables join the event tables; future dialogs inherit the
// alignment automatically. Plus .sm-tabs centered (High Scores tab
// strip matched the left-read tables it sat above).
// rev 7 (Session 34): roster-redesign CSS — new .sm-rowglyph
// (compact ↑/↓/− row buttons), .sm-addrowwrap (centered Add), and
// .sm-modewrap (centered mode block) for the new-game dialog; DEAD
// pane rules removed (sm-players-pane family — superseded by the
// rev-11 dialogs-game redesign).
// rev 6 (Session 34): Lee ruling — event tables STRETCH to dialog width
// (width:100%, margin auto) so the split table matches the merger
// table's fill; all cells CENTER (supersedes rev 4's left-read Player
// column — with full-width tables a lone left cell looks stranded).
// rev 5 (Session 34): Lee's 1.0.4 findings — center dialog chrome:
// (1) .sm-actions truly gets justify-content:center (rev 4's comment
// claimed it but the declaration was missing from the shipped rule);
// (2) .sm-modal h3 centered — dialog titles ("New Company!", etc.)
// were default left-aligned. CSS only.
// rev 4 (Session 33): LEE VISUAL-PASS FOLLOW-UP (post trade-dialog
// close): (1) .sm-actions CENTERED (justify-content:center) — bottom
// buttons on ALL dialogs; (2) table cell centering scoped to EVENT
// TABLES via .sm-modal .sm-events table (name col keeps baseline-ish
// left read via text-align:left on :first-child);
// (3) .sm-actsame width-normalizer: uniform button widths (min 96px
// but flex-grow capped to the widest sibling via max-content floor).
// Style only — no logic changes.
// rev 3 (Session 33): ALIGNMENT SURVEY BATCH (Lee-approved scope):
//  (1) NEW named classes in DIALOG_CSS replacing trade-dialog inline
//      styles: .sm-tradeband / .sm-tradeband-flipper / .sm-tradeband-
//      name / .sm-tradebox / .sm-qty (values carried EXACT — zero
//      intended visual change; the band BACKGROUND stays a dynamic
//      inline fill set per-refresh by dialogs-game).
//  (2) NEW .sm-kv label/value grid (auto 1fr columns) shared by trade
//      dialog details, player details, and final standings — aligned
//      columns replacing ragged per-row flex; hint spans both columns.
//  (3) NEW .sm-aboutbody: About scroll cap PROMOTED from dialogs-meta
//      inline style (parked open item CLOSED).
// rev 2 (Session 31), three changes, rest carried VERBATIM from rev 1:
//  (1) FOLD-IN: the `modal` export patch (landed on disk as a chat patch
//      after rev 1) becomes official — zero behavior change, semantics
//      identical.
//  (2) Header history refs repointed to ARCHIVE.md (queued item).
//  (3) NEW — display company palette, DEVIATION:[company-color-contrast]
//      (Lee ruling Session 31): COMPANY_DISPLAY_COLORS +
//      companyDisplayColor(). Scaffold's frozen COMPANY_DEFS (orig
//      clYellow #ffff00 / clLime #00ff00, Players.cpp CreateComs) remains
//      the FIDELITY GROUND TRUTH in state; every DISPLAY site re-points
//      here instead of reading state colors. Lee-ruled display values:
//      yellow #e0e000, green #5eea2f (darkened so white text/dots stay
//      legible on fills); red/teal/blue unchanged.
// ============================================================================

// ============================================================================
// DIALOG CSS — modal/toast/tab classes (rev-3 FIX:[modal-inheritance] rules:
// modals live on document.body, outside .sm-root, so declare own styles).
// Injected by the host (renderer.ts) via injectDialogStyles().
// ============================================================================

const DIALOG_CSS = `
.sm-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.55);
  display: flex; align-items: center; justify-content: center; z-index: 100; }
.sm-modal { background: #23233a; border: 1px solid #5a5a85; border-radius: 8px;
  padding: 18px; min-width: 320px; max-width: 520px; max-height: 80vh; overflow: auto;
  color: #e8e8f2; font-family: 'Segoe UI', system-ui, sans-serif; }
.sm-modal button { background: #2a2a44; color: #e8e8f2;
  border: 1px solid #4a4a6a; border-radius: 4px; padding: 4px 12px; cursor: pointer; }
.sm-modal button:disabled { opacity: 0.4; cursor: default; }
.sm-modal h3 { margin: 0 0 10px 0; }
.sm-modal table { border-collapse: collapse; margin: 8px 0; }
.sm-modal td, .sm-modal th { border: 1px solid #4a4a6a; padding: 4px 10px;
  text-align: left; font-size: 13px; }
.sm-modal input[type=text] { background: #14141f; color: #e8e8f2;
  border: 1px solid #4a4a6a; border-radius: 4px; padding: 4px 8px; width: 140px; }
.sm-modal .sm-row { display: flex; gap: 8px; align-items: center; margin: 6px 0;
  flex-wrap: wrap; }
.sm-actions { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap;
  justify-content: center; }
.sm-modal h3 { margin: 0 0 10px 0; text-align: center; }
.sm-status { color: #ff9a9a; font-size: 13px; min-height: 18px; }
.sm-toast { position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%);
  background: #2e2e52; border: 1px solid #6a6aa0; border-radius: 6px; padding: 10px 18px;
  z-index: 200; box-shadow: 0 4px 16px rgba(0,0,0,0.5);
  color: #e8e8f2; font-family: 'Segoe UI', system-ui, sans-serif; }
.sm-hint { font-size: 12px; color: #7a7aa0; }
.sm-splitbanner { display: flex; align-items: center; gap: 10px; margin: 8px 0;
  flex-wrap: wrap; }
.sm-splitbanner .sm-swatch { width: 18px; height: 18px; }
/* FIDELITY:[highscores-tabs] (rev 12): tab strip approximating the orig
   3-grid PageControl; new-entry rows tinted (orig used row selection). */
/* Rev 8 (Lee ruling, broad scope): EVERY modal table stretches full
   width and centers its cells — supersedes the rev-6 sm-events-scoped
   rule. Any new dialog with a table inherits this automatically. */
.sm-modal table { width: 100%; margin: 8px auto; }
.sm-modal td, .sm-modal th { text-align: center; }
/* Rev 8: High Scores tab strip centered to match. */
.sm-tabs { display: flex; gap: 4px; margin: 8px 0; justify-content: center; }
.sm-tabs button { background: #1d1d30; color: #9a9ac0;
  border: 1px solid #3a3a58; border-radius: 4px 4px 0 0; padding: 4px 14px;
  cursor: pointer; }
.sm-tabs button.sm-tabactive { background: #2a2a44; color: #e8e8f2;
  border-color: #5a5a85; font-weight: 600; }
.sm-tabs button:focus { outline: none; }
tr.sm-newentry { background: #2e2e52; font-weight: 700; }
/* Rev 2: players pane + reorder buttons (orig Players.cpp right column).
   REV 11 RETIREMENT: sm-players-pane/sm-pane-left/sm-pane-right/
   sm-btn-group unused since the rev-11 roster redesign (per-row ↑↓−
   glyphs replaced the side button column) — rules removed, class names
   reserved. */
.sm-playerrow { border-radius: 4px; }
.sm-playerrow-selected { background: #2e2e52; }
/* Rev 8: preferences group sections (§12.4 Batch E). */
.sm-grouptitle { font-weight: 600; margin: 12px 0 2px 0; }
.sm-indent { margin-left: 22px; }
/* Rev 3 (Session 33 alignment survey): named classes replacing trade
   dialog inline styles + shared label/value column alignment. Flipper
   and qty rules use compound selectors so they outrank the generic
   .sm-modal button / input[type=text] rules above (specificity + order).
   .sm-kv: grid rows = label span + value strong pairs; row-gap 6px
   matches the old per-row 6px collapsed margins. */
.sm-kv { display: grid; grid-template-columns: auto 1fr; column-gap: 10px;
  row-gap: 6px; align-items: baseline; margin: 6px 0; }
.sm-kv > .sm-hint { grid-column: 1 / -1; }
.sm-tradebox { width: 380px; }
.sm-tradeband { display: flex; align-items: center; gap: 10px;
  margin: -4px 0 10px 0; padding: 8px 10px; border-radius: 6px;
  color: #ffffff; }
.sm-modal .sm-tradeband-flipper { background: rgba(255,255,255,0.15);
  color: #ffffff; border: 1px solid rgba(255,255,255,0.7); flex: 0 0 auto; }
.sm-tradeband-name { flex: 1 1 auto; text-align: center; font-size: 16px; }
.sm-modal input.sm-qty { width: 70px; }
.sm-aboutbody { max-height: 240px; overflow-y: auto; }
/* Rev 4 (Lee visual-pass follow-up): .sm-actsame = equal-width action
   buttons in a row (flex-grow equalizes, min-width 96px guarantees
   click/tap area, max-content floor stops extreme stretch on narrow
   buttons in wide rows). Event-table centering: numeric/share columns
   center; the Player name column keeps a left read. */
.sm-modal .sm-actsame button { flex: 1 1 0; min-width: 96px; }
/* Rev 6 (Lee ruling): event tables stretch to the full dialog width and
   center every cell. SUPERSEDED by the rev-8 broad-scope rule above
   (.sm-modal table) — scoped selectors removed; history here + header. */
/* Rev 4 (Lee visual pass): founding dialog body — orig centers every
   label (ComForm.cpp Left=180-Width/2); banner flex centers too. */
.sm-centercol { text-align: center; }
.sm-centercol .sm-splitbanner { justify-content: center; }
/* Rev 7 (Session 34 roster redesign): per-row glyph buttons + centered
   Add + centered mode block for the new-game dialog. */
.sm-rowglyph { padding: 4px 10px; flex: 0 0 auto; }
.sm-addrowwrap { display: flex; justify-content: center; margin-top: 8px; }
.sm-modewrap { text-align: center; margin-top: 8px; }
.sm-modewrap .sm-row { justify-content: center; }
`;

export function injectDialogStyles(): void {
  const style = el('style');
  style.textContent = DIALOG_CSS;
  document.head.appendChild(style);
}

// ============================================================================
// SHARED DOM HELPER (exported — renderer.ts chrome reuses it)
// ============================================================================

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

// ============================================================================
// MODAL WRAPPER + QUEUE (moved from renderer.ts; mechanics unchanged)
// ============================================================================

export function modal(content: HTMLElement): () => void {
  const overlay = el('div', 'sm-overlay');
  const box = el('div', 'sm-modal');
  box.appendChild(content);
  overlay.appendChild(box);
  document.body.appendChild(overlay);
  return () => overlay.remove();
}

// Sequential modal presentation for game-event announcements. Our modals
// are non-blocking DOM overlays (the orig ShowModal() halted everything);
// queueing preserves "one at a time" if multiple events fire inside a
// single action() (mergers can chain; a merger can trigger a split).
// REV-6 CONTRACT (FIX:[splitdialog-close]): the open() callback receives a
// release() that MUST be called when the dialog closes; callers pair it
// with their own overlay dismissal — dismiss the overlay FIRST, THEN call
// release(). Discarding the modal() return value wedges the queue.
export function queueModal(open: (release: () => void) => void): void {
  modalQueue.push(open);
  pumpQueue();
}

let modalQueue: Array<(release: () => void) => void> = [];
let queueActive = false;

function pumpQueue(): void {
  if (queueActive || modalQueue.length === 0) return;
  queueActive = true;
  const open = modalQueue.shift()!;
  open(() => {
    queueActive = false;
    pumpQueue();
  });
}

// ============================================================================
// DISPLAY COMPANY PALETTE — DEVIATION:[company-color-contrast] (rev 2)
// ============================================================================

// Display values for the five companies, INDEX-ALIGNED with scaffold's
// frozen COMPANY_DEFS (0–4). Scaffold/state keep the orig VCL hues as the
// fidelity record; every DISPLAY site must read THESE, not state colors,
// so the user-visible palette stays consistent across side-panel swatches,
// board tokens, and dialogs. Lee-ruled Session 31: yellow/green darkened
// so white text (band captions, A–E initials) and the white affordability
// dot stay legible on the fills.
export const COMPANY_DISPLAY_COLORS: ReadonlyArray<string> = [
  '#ff0000', // 0 Atlantis Ltd.   — clRed, unchanged
  '#5eea2f', // 1 Betelguese      — orig clLime #00ff00, darkened (Lee)
  '#e0e000', // 2 Cannon Inc.     — orig clYellow #ffff00, darkened (Lee)
  '#008080', // 3 Debenese        — clTeal, unchanged
  '#0000ff', // 4 Eridnus Corp.   — clBlue, unchanged
];

// Display color for company index `com`. `nonexistent` is the caller's
// gray-filler for absent/out-of-range indices (board paints '#888',
// side-panel repaint uses '#555' — pass your site's value to preserve
// its existing behavior exactly).
export function companyDisplayColor(
  com: number,
  nonexistent: string = '#888',
): string {
  return COMPANY_DISPLAY_COLORS[com] ?? nonexistent;
}

// ============================================================================
// GENERIC BOXES (msgBox, toast)
// ============================================================================

export function msgBox(title: string, text: string): void {
  const box = el('div');
  box.appendChild(el('h3', undefined, title));
  box.appendChild(el('div', undefined, text));
  const actions = el('div', 'sm-actions');
  const ok = el('button', undefined, 'OK');
  actions.appendChild(ok);
  box.appendChild(actions);
  const close = modal(box);
  ok.addEventListener('click', close);
}

export function toast(text: string): void {
  const t = el('div', 'sm-toast', text);
  document.body.appendChild(t);
  window.setTimeout(() => t.remove(), 2500);
}
