// ============================================================================
// SPACE MONOPOLY PORT — GAME DIALOGS MODULE (dialogs-game.ts) — rev 11
// Role: new-game dialog (orig TPlayInfo/Players.cpp), trade dialog (orig
// ComInfoForm), player-details dialog (orig ListBox1DblClick). One of four
// modules split from dialogs.ts rev 8 (Session 27, spine §15.4); re-exported
// through the dialogs.ts barrel so renderer.ts's import path is unchanged.
//
// Revision history and rationale live in ARCHIVE.md — code header carries
// current-rev note only, per §2 / §15.3. Region commentary inside
// functions is retained where it documents LIVE contracts (fidelity tags,
// quirks, gating invariants); per-batch narrative is archive-owned.
//
// rev 11 (Session 34): NEW-GAME ROSTER REDESIGN (Lee-approved): per-row
// ↑/↓/− glyph buttons replace the side Move Up/Move Down column — every
// roster row is self-contained; boundary rows disable their outward
// glyph (visible vs orig's silent no-op). "Add" moved to a centered
// row below the list; mode radios centered (.sm-modewrap). Selection
// is now focus-feedback only (highlight follows input focus; the
// click-walk / selection-follows-move contracts superseded — see
// DEVIATION entries in the newGameDialog contracts block). Screen
// reader/order semantics unchanged: Go! collects input order.
// rev 9 (Session 33): ALIGNMENT SURVEY BATCH — inline styles replaced
// by named classes from dialogs-core rev 3 (zero intended visual
// change): trade box 380px → .sm-tradebox; header band + flippers +
// name → .sm-tradeband family (band BACKGROUND stays a per-refresh
// inline fill — it is dynamic data, not static chrome); qty fields →
// input.sm-qty. Detail lines → .sm-kv label/value GRID (auto/1fr
// columns) — "Company Size / Cost of Shares / Major Shareholder"
// values now column-align (the Session-31 ragged-rows evidence).
// rev 8 (Session 31): trade-band fill re-points to companyDisplayColor()
// from dialogs-core rev 2 — DEVIATION:[company-color-contrast]: display
// palette (Lee: yellow #e0e000, green #5eea2f) replaces orig state hues
// at the band; scaffold stays the fidelity record. Header spine refs
// repointed to ARCHIVE.md (former notes files dissolved Session 28).
// rev 7 = chat patch on disk (no reissue): FIXED:[trade-dialog-width]
// constant 380px trade-dialog width (Lee-tuned for large share counts).
// Full narrative archive: RENDERER-ARCHIVE.md.
// ============================================================================

import type {
  AppState,
  GameType,
  CompanyInfoView,
} from './scaffold';
import {
  CLASSIC,
  TOURNAMENT,
  NUM_COMPANIES,
  startGame,
  buyShares,
  sellShares,
  buyMaxShares,
  sellAllShares,
  companyInfo,
  playerDetailsView,
  getGame,
} from './scaffold';
import {
  el,
  modal,
  msgBox,
  companyDisplayColor,
} from './dialogs-core';

const MAX_PLAYERS = 6; // R6 (renderer-layer limit)

// ============================================================================
// NEW GAME (Players.cpp flow)
// ============================================================================

// Callbacks supplied by renderer.ts's SpaceMonopolyApp:
//   onGameStarted: reset of app-private concluded flag
//   redrawGrid / moneyShow / mainUpdate / beginTurnChoices: app methods
// LIVE CONTRACT — Go! order: startGame → concluded reset → close →
// redraw → moneyShow → mainUpdate → beginTurnChoices. No setGridSize
// call: grid choice is owned solely by the Options → Grid Size menu
// entry (ruling §12.6-4). A new game always starts at the standing
// geometry; a same-size restart works with the board as it stands
// (circles preserved; see scaffold startGame).
export interface NewGameDialogCallbacks {
  onGameStarted(): void;
  redrawGrid(): void;
  moneyShow(): void;
  mainUpdate(): void;
  beginTurnChoices(): void;
}

export function newGameDialog(
  state: AppState,
  cb: NewGameDialogCallbacks,
): void {
  const s = state;
  const box = el('div');
  // FIDELITY:[players.dfm-caption] — orig TPlayInfo form caption.
  box.appendChild(el('h3', undefined, 'Player Information'));

  // LIVE CONTRACTS — roster rows, orig Players.cpp (rev 11 redesign,
  // Lee-approved Session 34; supersedes the rev-10 selection/move-pair
  // grammar):
  //   DEVIATION:[roster-buttons] — every row is self-contained: name
  //     input + reorder glyphs ([↑] [↓]) + remove ([−]).
  //     Completes the deviation family the per-row − started
  //     (orig: side column of Move Up/Move Down/Remove/Add buttons);
  //     the orig FIDELITY:[players.cpp-updatebuts/reselect] selection
  //     contracts are SUPERSEDED (no selection-driven reordering).
  //   DEVIATION:[boundary-disable] — first row's ↑ and last row's
  //     ↓ render DISABLED (visible boundary, vs orig silent no-op).
  //   FIX:[players.cpp-strcpy] — orig BitBtn5Click (Move Up) swapped
  //     names through strcpy into char buffer[25] (overflow pattern).
  //     The port splices live DOM node references instead.
  //   DEVIATION:[selection-model] — rows are inline editable inputs
  //     (not the orig listbox + Name field); the row highlight is
  //     FOCUS FEEDBACK ONLY (input focus drives it; click-walking and
  //     selection-follows-move are gone).
  //   FIDELITY:[players.cpp-maxlength] — name inputs clamp at 15 chars
  //     (orig Edit1 MaxLength; BitBtn1Click comment "15 chars + NULL").
  //   FIDELITY:[players.cpp-updatebuts-go] — Go! disabled iff the list is
  //     empty (orig UpdateButs() BitBtn3 branch). Reachable only when
  //     non-empty — no status-message fallback.
  //   FIDELITY:[players.cpp-btbtn2click-remove-guard-dropped] — orig
  //     removes unconditionally; the list CAN reach empty.
  //   DEVIATION:[prefill-single] — prefills ONE "Player 1" row; orig
  //     starts empty (Go! disabled on entry). Lee-approved quick-start.
  const nameInputs: HTMLInputElement[] = [];
  let focusIndex = -1;

  // Rows live in rowsWrap. All index math goes through live queries —
  // never a cached index baked in at build time, or adds/removes would
  // desync from the DOM.
  const getRows = (): HTMLElement[] =>
    Array.from(rowsWrap.children) as HTMLElement[];

  // Focus-feedback highlight: show WHICH input is being edited. No
  // selection state machine rides on it (rev 11).
  const setFocus = (idx: number): void => {
    const rows = getRows();
    for (let i = 0; i < rows.length; i++) {
      rows[i].classList.toggle('sm-playerrow-selected', i === idx);
    }
    focusIndex = idx;
  };

  // Swap by node reference — detach, splice, reinsert. No string copy
  // anywhere; input values/focus ride along on the live nodes.
  // Re-syncs the boundary-disabled state on every mutate.
  const moveRow = (row: HTMLElement, delta: number): void => {
    const rows = getRows();
    const pos = rows.indexOf(row);
    const next = pos + delta;
    if (pos < 0 || next < 0 || next >= rows.length) return; // boundary
    rows.splice(pos, 1);
    rows.splice(next, 0, row);
    rowsWrap.replaceChildren(...rows);
    // Keep nameInputs in step with the DOM so Go! collects the
    // displayed order.
    const [inp] = nameInputs.splice(pos, 1);
    nameInputs.splice(next, 0, inp);
    syncBoundaries();
  };

  // Flat single-column roster (rev 11; the rev-10 two-pane
  // sm-players-pane layout is retired with the side button column).
  const rowsWrap = el('div');
  let rowGlyphs: Array<{ up: HTMLButtonElement; down: HTMLButtonElement }> = [];

  // First row's ↑ / last row's ↓ gray out; re-derived on every
  // DOM mutation (moves, adds, removes) so state can never go stale.
  const syncBoundaries = (): void => {
    const n = rowGlyphs.length;
    for (let i = 0; i < n; i++) {
      rowGlyphs[i].up.disabled = i === 0;
      rowGlyphs[i].down.disabled = i === n - 1;
    }
  };

  const addName = (value: string): void => {
    const row = el('div', 'sm-row sm-playerrow');
    const inp = el('input') as HTMLInputElement;
    inp.type = 'text';
    inp.value = value;
    inp.maxLength = 15; // FIDELITY:[players.cpp-maxlength] — orig Edit1
    nameInputs.push(inp);
    inp.addEventListener('focus', () => setFocus(getRows().indexOf(row)));
    row.appendChild(inp);
    const mkGlyph = (label: string, delta: number): HTMLButtonElement => {
      const g = el('button', 'sm-rowglyph', label);
      g.addEventListener('click', () => moveRow(row, delta));
      return g;
    };
    const up = mkGlyph('\u2191', -1);
    const down = mkGlyph('\u2193', 1);
    const del = el('button', 'sm-rowglyph', '\u2212');
    del.addEventListener('click', () => {
      // Orig BitBtn2Click removes unconditionally — the list may empty.
      nameInputs.splice(nameInputs.indexOf(inp), 1);
      rowGlyphs.splice(getRows().indexOf(row), 1);
      if (getRows().indexOf(row) === focusIndex) setFocus(-1); else
      syncBoundaries();
      row.remove();
      go.disabled = nameInputs.length === 0; // orig UpdateButs()
    });
    row.appendChild(up);
    row.appendChild(down);
    row.appendChild(del);
    rowsWrap.appendChild(row);
    rowGlyphs.push({ up, down });
    syncBoundaries();
    // Newly added row is not focused (orig Add does not select it).
  };

  addName('Player 1'); // DEVIATION:[prefill-single]

  box.appendChild(rowsWrap);

  // Roster grow-control, centered below the list (rev 11; supersedes
  // the rev-10 dangling left-aligned button + the orig side-column Add).
  const addBtn = el('button', 'sm-addrow', '+ Add player');
  addBtn.addEventListener('click', () => {
    if (nameInputs.length < MAX_PLAYERS) {
      addName(`Player ${nameInputs.length + 1}`);
    }
  });
  const addRow = el('div', 'sm-addrowwrap');
  addRow.appendChild(addBtn);
  box.appendChild(addRow);

  // Mode radios — orig Game Type tab. Orig has no default marked;
  // port defaults Classic. Rev 11: centered block per the redesign.
  const modeBlock = el('div', 'sm-modewrap');
  modeBlock.appendChild(el('div', undefined, 'Select a mode:'));
  const modeRow = el('div', 'sm-row');
  let selectedMode: GameType = CLASSIC;
  const mkModeRadio = (label: string, value: GameType, checked: boolean): void => {
    const inp = el('input') as HTMLInputElement;
    inp.type = 'radio';
    inp.name = 'sm-mode';
    inp.checked = checked;
    inp.addEventListener('change', () => {
      if (inp.checked) selectedMode = value;
    });
    modeRow.appendChild(inp);
    modeRow.appendChild(el('span', undefined, label));
  };
  mkModeRadio('Classic Game', CLASSIC, true);
  mkModeRadio('Tournament', TOURNAMENT, false);
  modeBlock.appendChild(modeRow);
  box.appendChild(modeBlock);

  // Grid row absent by design — ruling §12.6-4 (Options menu owns it).

  const status = el('div', 'sm-status');
  const actions = el('div', 'sm-actions');
  const go = el('button', undefined, 'Go!');
  go.disabled = nameInputs.length === 0; // orig UpdateButs() initial state
  const cancel = el('button', undefined, 'Cancel');
  actions.appendChild(go);
  actions.appendChild(cancel);
  box.appendChild(status);
  box.appendChild(actions);

  const close = modal(box);
  cancel.addEventListener('click', close);

  go.addEventListener('click', () => {
    const names = nameInputs
      .map((inp, i) => inp.value.trim() || `Player ${i + 1}`)
      .slice(0, MAX_PLAYERS);
    startGame(s, names, selectedMode);
    cb.onGameStarted(); // renderer: this.concluded = false
    close();
    cb.redrawGrid();
    cb.moneyShow();
    cb.mainUpdate();
    cb.beginTurnChoices();
  });
}

// ============================================================================
// TRADE DIALOG (ComInfoForm.cpp flow)
// ============================================================================

// LIVE CONTRACTS — trade dialog, orig ComInfoForm (screenshot #5,
// §12.4/§12.2-5, §15.1 rulings):
//   FIDELITY:[cominfoform] — company-colored HEADER BAND (display
//     palette — DEVIATION:[company-color-contrast], see refresh()),
//     company name centered, ‹ Previous / Next › flippers IN-BAND (orig
//     double-chevron convention modernized, Lee ruling); detail captions
//     verbatim: "Company Size: {n} squares" / "Cost of Shares: {price}" /
//     "Major Shareholder: {name} with {n} shares." ("Nobody." fallback);
//     sell group "You own {n} shares in this company" over [Sell All]
//     [Sell >>>] [qty] Shares; buy group "You can buy up to {n} shares in
//     this company" over [Max Buy] [Buy >>>] [qty] Shares; two SEPARATE
//     qty fields, per-field parser (§15.2-c); bottom button "Finished"
//     plain text (orig green-check glyph dropped — weak-evidence styling);
//     ">>>" glyphs literal. Any company switch re-derives the full panel
//     in ONE refresh() pass.
//   FIXED:[trade-dialog-width] (rev 7 chat patch, S31): constant 380px
//     content width, Lee-tuned — absorbs share-count caption growth so
//     the dialog never re-lays-out mid-purchase (probe receipts S31).
//   DEVIATION:[tabs-dropped] — the orig company-name tab strip (confirmed
//     genuine chrome, screenshot #5; restored at rev 2 per the "easy
//     access" ruling) is REMOVED: containment could not be made reliable
//     across five fix attempts, the strip duplicates the flippers'
//     navigation, and removal advances the responsive-design direction.
//     Flippers remain the complete navigation (cycle skips zombies,
//     wraps). Fixed 480px form width reverted with it — content sizing
//     under the CSS max-width (superseded by the 380px constant).
//   FIDELITY:[infobuts] — trading buttons disabled while the five
//     selection squares are shown (Enabled = !sels). Modal is blocking,
//     so sels cannot change while open. Nav (flippers) stays enabled —
//     only trading is locked.
export function tradeDialog(
  state: AppState,
  startCom: number,
  formatMoney: (amount: bigint) => string,
  redrawGrid: () => void,
  moneyShow: () => void,
): void {
  const s = state;
  let com = startCom;

  const box = el('div', 'sm-tradebox'); // FIXED:[trade-dialog-width] —
  // .sm-tradebox (dialogs-core rev 3) = constant 380px, Lee-tuned —
  // absorbs share-count caption growth so the dialog never re-lays-out
  // mid-purchase (probe receipts S31; measured shrink-to-fit
  // oscillation 352.5↔343.3px).

  // Header band: flippers flank the centered company name (.sm-tradeband
  // family, dialogs-core rev 3; background set per-refresh below).
  const band = el('div', 'sm-tradeband');
  const bandPrev = el('button', 'sm-tradeband-flipper', '\u2039 Previous');
  const bandNext = el('button', 'sm-tradeband-flipper', 'Next \u203a');
  const bandName = el('strong', 'sm-tradeband-name');
  band.appendChild(bandPrev);
  band.appendChild(bandName);
  band.appendChild(bandNext);
  box.appendChild(band);

  // Detail lines (orig captions, verbatim) — .sm-kv label/value grid
  // (rev 9): span/strong children alternate as grid cells; values
  // column-align across all three rows.
  const infoLines = el('div', 'sm-kv');
  box.appendChild(infoLines);

  // Sell group: "You own {n} shares in this company" — row gains
  // .sm-actsame (rev 10): its children buttons equalize in width.
  const sellCap = el('div', 'sm-grouptitle');
  const sellRow = el('div', 'sm-row sm-actsame');
  const sellAll = el('button', undefined, 'Sell All');
  const sellBtn = el('button', undefined, 'Sell >>>');
  const sellQty = el('input', 'sm-qty') as HTMLInputElement;
  sellQty.type = 'text';
  sellQty.placeholder = 'amount';
  sellRow.appendChild(sellAll);
  sellRow.appendChild(sellBtn);
  sellRow.appendChild(sellQty);
  sellRow.appendChild(el('span', undefined, 'Shares'));
  box.appendChild(sellCap);
  box.appendChild(sellRow);

  // Buy group: "You can buy up to {n} shares in this company" — row
  // gains .sm-actsame (rev 10) to mirror the sell row.
  const buyCap = el('div', 'sm-grouptitle');
  const buyRow = el('div', 'sm-row sm-actsame');
  const maxBuy = el('button', undefined, 'Max Buy');
  const buyBtn = el('button', undefined, 'Buy >>>');
  const buyQty = el('input', 'sm-qty') as HTMLInputElement;
  buyQty.type = 'text';
  buyQty.placeholder = 'amount';
  buyRow.appendChild(maxBuy);
  buyRow.appendChild(buyBtn);
  buyRow.appendChild(buyQty);
  buyRow.appendChild(el('span', undefined, 'Shares'));
  box.appendChild(buyCap);
  box.appendChild(buyRow);

  const status = el('div', 'sm-status');
  const actions = el('div', 'sm-actions');
  const finished = el('button', undefined, 'Finished'); // orig caption
  actions.appendChild(finished);
  box.appendChild(status);
  box.appendChild(actions);

  const close = modal(box);
  finished.addEventListener('click', close);

  // InfoButs gating (see LIVE CONTRACTS above).
  const gated = s.sels;
  sellAll.disabled = gated;
  sellBtn.disabled = gated;
  maxBuy.disabled = gated;
  buyBtn.disabled = gated;

  const refresh = (): void => {
    const view: CompanyInfoView = companyInfo(s, com);
    const c = s.company[com];
    // Display palette, NOT state hue — DEVIATION:[company-color-contrast]
    // (white band text stays legible on bright fills; see dialogs-core).
    band.style.background = companyDisplayColor(com);
    bandName.textContent = c.name;
    const major = view.majorShareholder
      ? `${s.player[view.majorShareholder.playerIndex].name} with ` +
        `${view.majorShareholder.shares} shares.`
      : 'Nobody.';
    infoLines.textContent = '';
    const rows: Array<[string, string]> = [
      ['Company Size', `${view.sizeSquares} ${view.sizeSquares === 1 ? 'square' : 'squares'}`],
      ['Cost of Shares', formatMoney(BigInt(view.value))],
      ['Major Shareholder', major],
    ];
    for (const [k, v] of rows) {
      // Direct span/strong children of .sm-kv — the grid binds them
      // into aligned label/value columns (no per-row wrappers).
      infoLines.appendChild(el('span', undefined, `${k}:`));
      infoLines.appendChild(el('strong', undefined, v));
    }
    if (gated) {
      const note = el('div', 'sm-hint',
        'Trading is locked until you place this turn\u2019s piece.');
      infoLines.appendChild(note);
    }
    // NOTE: view.maxbuy is BigInt — compare against 1n, never 1.
    sellCap.textContent =
      `You own ${view.sharesOwned} ${view.sharesOwned === 1n ? 'share' : 'shares'} in this company`;
    buyCap.textContent =
      `You can buy up to ${view.maxbuy} ${view.maxbuy === 1n ? 'share' : 'shares'} in this company`;
    sellQty.value = '';
    buyQty.value = '';
    status.textContent = '';
    moneyShow(); // companyInfo refreshed state.maxbuy
  };
  refresh();

  // BitBtn4/BitBtn5: cycle to prev/next EXISTING company (goto redo).
  const gotoCom = (dir: number): void => {
    for (let k = 1; k <= NUM_COMPANIES; k++) {
      const c = (com + dir * k + NUM_COMPANIES * 2) % NUM_COMPANIES;
      if (s.company[c].exist) {
        com = c;
        refresh();
        return;
      }
    }
  };
  bandPrev.addEventListener('click', () => gotoCom(-1));
  bandNext.addEventListener('click', () => gotoCom(1));

  // Per-field parsers (§15.2-c): each group validates its own qty field.
  const parseSellAmount = (): bigint | null => {
    const t = sellQty.value.trim();
    if (!/^\d+$/.test(t)) {
      status.textContent = 'Enter a whole number of shares.';
      return null;
    }
    return BigInt(t); // large(text) equivalent
  };
  const parseBuyAmount = (): bigint | null => {
    const t = buyQty.value.trim();
    if (!/^\d+$/.test(t)) {
      status.textContent = 'Enter a whole number of shares.';
      return null;
    }
    return BigInt(t); // large(text) equivalent
  };

  sellAll.addEventListener('click', () => {
    sellAllShares(s, com);
    refresh();
    moneyShow();
    redrawGrid();
  });
  sellBtn.addEventListener('click', () => {
    const amt = parseSellAmount();
    if (amt === null) return;
    if (!sellShares(s, com, amt)) {
      status.textContent =
        `You can't sell that many shares you fraudster (1 \u2013 ${s.player[s.curplay].shares[com]}).`;
      return;
    }
    refresh();
    redrawGrid();
  });
  maxBuy.addEventListener('click', () => {
    buyMaxShares(s, com);
    refresh();
    moneyShow();
    redrawGrid();
  });
  buyBtn.addEventListener('click', () => {
    const amt = parseBuyAmount();
    if (amt === null) return;
    if (!buyShares(s, com, amt)) {
      status.textContent =
        `You can't buy that many shares you fraudster (1 \u2013 ${s.maxbuy}).`;
      return;
    }
    refresh();
    redrawGrid();
  });
}

// ============================================================================
// PLAYER DETAILS (ListBox1DblClick / playerDetailsView)
// ============================================================================

// LIVE CONTRACTS — player details, orig ListBox1DblClick:
//   Heading "Player Details"; bold "Details of {name}"; summary rows
//   first with orig captions (Money in the Bank / Net worth of Shares /
//   Total Wealth); "Share Details:" table w/ orig column captions
//   (Company Name / Number of Shares / Worth of Shares); Okay button.
//   DEVIATION:[hint-supplement] — zombie-exclusion hint retained.
//   QUIRK: existing companies only — may legitimately disagree with
//   Total()/high-score wealth. Faithful.
//   GATING: detailsSet() TRUE → info box instead of this dialog.
export function detailsDialog(
  state: AppState,
  pnum: number,
  formatMoney: (amount: bigint) => string,
): void {
  if (getGame().getPrefs().detailsSet()) {
    msgBox('Game Details',
      'Player details are hidden due to the preferences set for this game...');
    return;
  }
  const view = playerDetailsView(state, pnum);
  const box = el('div');
  box.appendChild(el('h3', undefined, 'Player Details'));

  const lead = el('div');
  lead.appendChild(el('strong', undefined, `Details of ${view.name}`));
  box.appendChild(lead);

  // Summary rows — .sm-kv grid (rev 9): aligned label/value columns.
  const summary: Array<[string, string]> = [
    ['Money in the Bank', formatMoney(view.money)],
    ['Net worth of Shares', formatMoney(view.shareWealth)],
    ['Total Wealth', formatMoney(view.netWealth)],
  ];
  const kv = el('div', 'sm-kv');
  for (const [k, v] of summary) {
    kv.appendChild(el('span', undefined, `${k}:`));
    kv.appendChild(el('strong', undefined, v));
  }
  box.appendChild(kv);

  box.appendChild(el('div', undefined, 'Share Details:'));
  const table = el('table');
  const head = el('tr');
  for (const h of ['Company Name', 'Number of Shares', 'Worth of Shares']) {
    head.appendChild(el('th', undefined, h));
  }
  table.appendChild(head);
  for (const row of view.rows) {
    const tr = el('tr');
    tr.appendChild(el('td', undefined, row.name));
    tr.appendChild(el('td', undefined, row.shares.toString()));
    tr.appendChild(el('td', undefined, formatMoney(row.worth)));
    table.appendChild(tr);
  }
  box.appendChild(table);

  box.appendChild(el('div', 'sm-hint',
    'Existing companies only (zombie shares excluded \u2014 original behavior).'));

  const actions = el('div', 'sm-actions');
  const ok = el('button', undefined, 'Okay');
  actions.appendChild(ok);
  box.appendChild(actions);
  const close = modal(box);
  ok.addEventListener('click', close);
}
