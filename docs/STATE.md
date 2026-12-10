# STATE.md — SPACE MONOPOLY PORT — LIVE STATE (rev 14)
# Sole source of live truth. Successor to the five-spine notes regime
# (dissolved Session 28 — migration CLOSED; see ARCHIVE.md Section 0).
# Decision rationale & full history: ARCHIVE.md (Sections 0–5, all
# CLOSED). Pre-split renderer deep history (revs 16–23):
# RENDERER-ARCHIVE.md (append-only). Frozen-scaffold rationale:
# SCAFFOLD-NOTES.md (frozen, +redirect banner).
#
# Transport regime: STATE.md = small, full reissue on change; rev = disk
# contents. ARCHIVE.md = append-only; chunk-built; anchored patches with
# marker receipts; interior never modified (errata appended, dated).
# FRESH_BOOTSTRAP.md = derived pointer, regenerated each session close,
# non-authoritative.
#
# rev 14 (Session 33): DIALOG ALIGNMENT SURVEY CLOSED (queue item 1) +
# LEE VISUAL-PASS FOLLOW-UP. PART 1 (approved scope, all-approval via
# question card): inline trade-dialog styles promoted to named classes
# (dialogs-core rev 3: .sm-tradebox/.sm-tradeband*/.sm-qty; dialogs-game
# rev 9 class re-points, zero intended visual change), .sm-kv label/value
# GRID adopted by trade details + player details (dialogs-game) + final
# standings (dialogs-meta rev 4), About scroll cap PROMOTED to
# .sm-aboutbody (parked open item CLOSED). Lee verified: "Trade dialog
# looks good" + six screenshot findings. PART 2 (follow-up batch,
# dialogs-core rev 4 / dialogs-events rev 3 / dialogs-game rev 10 /
# renderer-chrome rev 3): .sm-actions CENTERED on ALL dialogs; event
# tables (merger/split) cell-centered via .sm-events wrapper (name col
# stays left); sell/buy rows gain .sm-actsame equal-width buttons;
# founding dialog body centered via .sm-centercol (matches orig VCL
# Left=180-Width/2 centering); side-panel current-player box centered;
# Finish Turn tap area enlarged (padding 10px 0); SEVENTH finding
# (assistant-discovered, orig-evidenced): double-period defect — orig
# captions append NO period after company names (ComForm.cpp:41,
# Merger.cpp:26/29), port templates did; period guards added. FOLLOW-UP
# BATCH NOT YET LEE-VERIFIED — verification is the FIRST task of the
# next session per rule 2. PROCESS NOTE: one mishap mid-batch (Python
# split-loop ate founding's box line; tsc caught TS2304 instantly,
# restored cleanly — gate did its job); one duplicated-comment artifact
# found and cleaned. Bundles: 96.9→97.6kb. VERSION 1.0.3. Queue after
# close: responsive-design survey now item 1; bootstrap regen item 2.
# rev 13 (Session 33): TODO-RESIDUALS BATCH CLOSED (queue item 1) —
# all four residuals RESOLVED FROM LOCAL ORIG SOURCES (direct file
# access made the "Lee-supplied materials" prerequisite obsolete):
# (a) BUILDINGS: CONSCIOUSLY DROPPED (Lee ruling) — full-source grep
#     finds NO buildings entity in the orig; grid values are 1=circle,
#     2=diamond, >2=company terrain (ImageList art). The drawCellEntity
#     3-entity set is COMPLETE. Zero code impact (branch never existed).
# (b) PLAYER-TOKEN COLOR SOURCE (B5): CLOSED VERIFIED-FAITHFUL — orig
#     board has NO player dimension; placed pieces become company
#     terrain drawn company-colored. Port's company-colored cross-
#     tokens match; no change.
# (c) BETELGUESE SPELLING: CLOSED VERIFIED-FAITHFUL — orig
#     Players.cpp:127 = "Betelguese" (the orig's own misspelling,
#     handler literally BetelgueseClick). Port spelling is faithful.
# (d) PRE-GAME MENU ENABLEMENT (§11.7): CLOSED VERIFIED-FAITHFUL —
#     decoded the ORIG BINARY DFM (temp/SMMain.dfm.txt = TPF0 stream,
#     NOT text; file(1) mis-sniffs it as JPEG XL due to magic-byte
#     collision): exactly TWO Enabled props exist — EndGame1.Enabled=
#     False (design time), all else VCL-default True. Boot state:
#     setup menus live, End Game dead = exactly what the port's
#     mainUpdate does. BONUS SETTLEMENTS from the same decode:
#     Timer1.Interval = 250 (retires the "unknown interval" debt —
#     rev 1's blind 250 was EXACTLY the orig value) and orig window
#     caption "Space Monopoly v1.2 - 2001 David Vivash" (confirms
#     About credit line). Renderer-board rev 2→3, COMMENT-ONLY,
#     bundle verified BYTE-IDENTICAL post-reissue. Next per-task
#     bump: 1.0.2 pending at commit.
# rev 12 (Session 33): TWO TASKS CLOSED. (1) RELEASE v1.0.0 CUT AND
# SHIPPED — first deploy.sh run: merge dev → main (ff), build gate,
# annotated tag v1.0.0 at b570f43, push origin main --tags, scp
# bundle-then-index to VPS. LIVE: leeforest.dev/spacemonopoly.
# (2) ABOUT-DIALOG VERSION LINE CLOSED (queue item 3) — dialogs-meta
# rev 2→3: "Port v" + PORT_VERSION as last line of the scrollable
# About body, sm-hint styling, Lee-verified in local browser
# ("small text at the bottom, which is fine"). VERSION SOURCE =
# build.sh reads repo-root VERSION, passes esbuild
# --define:PORT_VERSION=...; declare const in dialogs-meta ABOUT
# region satisfies check.sh tsc; bundle verified: identifier fully
# consumed (zero residual PORT_VERSION in bundle.js). FIRST PER-TASK
# PATCH BUMP: 1.0.1 (About line lands displaying its own completed
# state). Gate receipt: check.sh caught a mid-edit missing
# declaration on first attempt (identifier referenced before
# declaration landed); fixed; check + build green. Zero splice
# events; §1 baseline untouched (dialog content only, no geometry
# contracts). Disk table below: dialogs-meta 2→3. Chrome zygote
# "broken pipe" stderr at local launch = Chrome-internal noise,
# not our code (Lee-raised, ruled irrelevant: game rendered fine).
# rev 11 (Session 33 open, PRE-RELEASE BOOKKEEPING): RELEASE REGIME
# ADOPTED (Lee rulings): versioned releases x.y.z. VERSION file at repo
# root = single source of release version (starts 1.0.0); the file
# lives ON DEV and is bumped there as part of stable-state work,
# flowing to main via the merge (Lee ruling, S33). BUMP POLICY
# (Lee ruling, S33): every COMPLETED TASK bumps the dev VERSION
# patch digit (1.0.1, 1.0.2, …); intermediate patch states are
# never published. A release-worthy milestone jumps the MINOR
# digit (1.1.0) and that is what merges to main and deploys.
# Per-task bumping STARTS after v1.0.0 ships (= current
# Session-32 stable state). deploy.sh
# (LOCAL-ONLY, gitignored, supersedes the stray upload.sh, which was
# deleted) = the release ritual: refuse unless on clean, dev-fully-
# merged main → build gate (build.sh) → tag v$(VERSION) annotated →
# push ORIGIN MAIN --TAGS (explicit ref; dev is NEVER published —
# broken sources stay off GitHub; local testing runs against the
# local build) → scp bundle.js THEN index.html to the VPS (bundle
# first so the live page never references a missing bundle mid-swap;
# tag-at-HEAD resume is safe after a late scp failure). Git workflow:
# develop on dev; merge dev → main when stable; deploy from main.
# First tagged release = v1.0.0 = current Session-32 stable state,
# to be cut at next deploy.sh run. About-dialog version line
# (reads VERSION via esbuild --define into dialogs-meta; NO scaffold
# touch, declare const lives in dialogs-meta itself) = QUEUED CODE
# ITEM, dialogs-meta rev 3 candidate — lands AFTER v1.0.0, so first
# release ships without it and the About line arrives as a later
# patch release showing its own version. Zero .ts revs changed this
# session-so-far; disk table below unchanged.
# rev 10 (Session 32 close): ABOUT-DIALOG DESCRIPTION CLOSED (queue
# item 2) — a clean single-file session; zero splice events.
# Rule-5 full re-read of dialogs-meta.ts rev 1 CONFIRMED About lives
# there (aboutDialog()). LEE CONTENT RULINGS recorded: compact
# scrollable card; one-line credit to original author (David Vivash);
# one-line port description (logic-faithful / renderer-approximates,
# carried forward from rev 1's hint line); six-beat gameplay list
# (hotseat 2–4 players @ £6,000; place pieces to claim squares;
# adjacent squares join into companies whose share price rises as
# they grow; buy/sell shares each turn; takeovers buy out the engulfed
# company's shareholders; highest net wealth — cash + shares — wins).
# Prose sourced from README.md "The Original Game" section (proven
# skeleton, per the Session-31 open-item note). Scroll implemented
# INLINE (maxHeight 240px / overflowY auto on a body wrapper) —
# deliberately NOT a chrome CSS class, so the change stayed a
# single-file reissue with no cross-module coupling; promotion to a
# named CSS class PARKED as an option inside the responsive/alignment
# CSS survey batch. Orig AboutForm was finished/trivial — the content
# is a LEE-SANCTIONED PORT ADDITION beyond the orig card, recorded in
# the module header (not fidelity restoration). dialogs-meta rev 1→2,
# Lee-applied; build-green receipt; Lee-verified ("About dialog looks
# good"); 240px accepted as-tuned, no retune requested. §1 baseline:
# structural re-verify NOT rerun this session — dialog CONTENT only,
# no geometry contracts touched; next structural change re-verifies.
# rev 9 (Session 31 close): BOTH SESSION-31 DEFECTS CLOSED.
# (1) Trade-dialog width fix CLOSED — probe-first executed (rule 1):
# computed width 352.48px fresh-open vs 343.33px post-purchase →
# CONFIRMED OSCILLATION (caption-length-driven shrink-to-fit), not
# fixed-floor pinning. Patch = pinned explicit width; Lee-tuned
# constant 380px (headroom for multi-digit share growth; supersedes
# the measured+10 figure and the queue's old fixed-columns hypothesis).
# dialogs-game rev 6→7, Lee-applied; verified on Lee's eyes (rule 2).
# (2) Company-color contrast fix CLOSED — display-palette architecture:
# dialogs-core rev 2 = palette home (COMPANY_DISPLAY_COLORS, index-
# aligned with COMPANY_DEFS 0–4; companyDisplayColor(com, nonexistent?)
# helper with per-site gray-filler arg). Values LEE-RULED: yellow
# #e0e000 (Cannon Inc.), green #5eea2f (Betelguese); red/teal/blue
# verbatim. Also folded: `modal` patch (old queue item 4 CLOSED) and
# header repoints to ARCHIVE.md. FIVE consumers re-pointed:
# renderer-chrome rev 2 (build-time swatch fill) · renderer.ts rev 27
# (moneyShow LIVE repaint — the critical pairing site) · renderer-board
# rev 2 (token fill; '#888' fallback preserved) · dialogs-game rev 8
# (trade band) · dialogs-events rev 2 (4 banner swatches: founding/
# split/merger-absorbed/merger-survivor). All build-green with receipts.
# DEVIATION:[company-color-contrast]. §1 baseline: structurally clean;
# company colors changed INTENTIONALLY (expectation recorded at plan
# time, not discovered at verify).
# PERMANENT-DIVERGENCE WARNING (standing): scaffold state colors (orig
# clYellow #ffff00 / clLime #00ff00) are the FIDELITY RECORD and are
# never painted; every display surface uses the display palette. Do
# not "fix" a display fill back to a state hue — the divergence is
# the design.
# Shelved-but-available: trade-band text-shadow booster
# (text-shadow: 2px 2px 2px black) if the new values ever prove
# insufficient on Lee's monitor.
# rev 8 LINEAGE NOTE: rev 8 was a mid-session draft (contrast defect +
# About-dialog additions); the close-time re-read returned the rev 7
# text, so rev 8's disk-landing is UNCONFIRMED. rev 9 supersedes
# regardless — paste over whatever is on disk.
# Repo artifacts OUTSIDE the process regime (not in the disk table):
# README.md (GPL-2.0-only; build = ./build.sh → tsc + esbuild
# bundle.js → open index.html) and LICENSE (verbatim GPL-2.0 from
# gnu.org). Source-header copyright notices still OWED (note:
# dialogs-meta rev 2 was reissued WITHOUT the owed notice — the batch
# remains open).
# rev 7: Session 30 close (three-way renderer split; splice lesson).

## DISK STATE (verify at session open; build green before any code work)

| File | Rev on disk | Notes |
|---|---|---|
| dialogs-core.ts | 4 | rev 4 = Lee-follow-up CSS (centered actions, event-table centering, .sm-actsame, .sm-centercol); rev 3 = trade-band classes + .sm-kv grid + .sm-aboutbody; palette home + companyDisplayColor; `modal` patch FOLDED |
| dialogs-events.ts | 3 | rev 3 = founding body centered (.sm-centercol), merger/split boxes .sm-events, orig-evidenced period guards; rev 2 = 4 banner swatches on display palette |
| dialogs-game.ts | 10 | rev 10 = .sm-actsame equal-width trade buttons; rev 9 = class re-points + .sm-kv grids (trade + details); rev 8 = trade-band fill + 380px width lineage |
| dialogs-meta.ts | 4 | rev 4 = standings .sm-kv grid + About scroll promoted to .sm-aboutbody; rev 3 = About version line (esbuild --define from VERSION); rev 2 = About EXPANDED (credit + port line + 6 beats); orig AboutForm trivial — content beyond orig card |
| dialogs.ts | 9 | barrel — wildcard re-exports of the four modules |
| renderer.ts | 27 | app shell; rev 27 = moneyShow repaint on display palette |
| renderer-chrome.ts | 3 | rev 3 = side-panel centering + Finish Turn tap area (CSS only); rev 2 = build-time swatch fill on display palette |
| renderer-board.ts | 3 | rev 3 = comment-only (Timer1 250ms verified, buildings dropped per Lee ruling); rev 2 = token fill on display palette; '#888' fallback preserved |
| scaffold.ts | frozen | +2 sanctioned amendments; do not touch; state hues = fidelity record |

Build: green (Lee-confirmed after every issuance; Session-33 receipt
after dialogs-meta rev 3; version line Lee-verified "fine as-is"). §1 baseline
last structurally verified Session 31 close; Session 32 touched dialog
content only (no geometry contracts). Docs directory: STATE.md,
ARCHIVE.md (Sections 0–5 complete), FRESH_BOOTSTRAP.md,
SCAFFOLD-NOTES.md, RENDERER-ARCHIVE.md, + code files. Repo artifacts
outside the regime: README.md, LICENSE (GPL-2.0).

## BINDING RULES (violations = process failure)

1. **Probe-first**: computed-style/DOM probe on FIRST report of any layout
   defect, before composing the first patch.
2. **Usability over geometry**: user-perceived usability is the acceptance
   criterion; computed-style correctness is not.
3. **Patch-landing verification**: every chat patch requires build-green
   confirmation before the next patch composes.
4. **Multi-paste protocol**: multiple files in one turn → Lee tags priority;
   drain one file fully across consecutive turns; read budgets are PER-TURN.
5. **Preservation-verification**: full re-read of any to-be-revised file
   before composing; revise issued text, never regenerate from memory.
6. **Payload ceiling**: full-file artifacts target < 10K tokens; > 12K
   empirically fails to attach. Surface overruns before issuing.
7. **Comment-relocation**: notes own per-batch narrative; code carries live
   contracts only (carve-out: fidelity tags, gating semantics, type notes).
8. **Rev identity**: rev numbers uniquely identify disk contents; cite
   module+rev. Chat patches on disk ⇒ next reissue bumps the rev.

## LIVE DIRECTIONS & CONSTRAINTS

- **Delivery regime (Session-30 lesson; supersedes chunk-plan default)**:
  STANDING: issue each file as ONE complete artifact whenever it fits
  under the rule-6 ceiling (~10K); a chunk-splice is permissible ONLY
  when the file cannot fit, and then at COMPLETE METHOD BOUNDARIES with
  explicit part-end markers and a splice dry-run note. Never make Lee
  the assembler mid-class. (Sessions 31 AND 32 ran entirely single-file:
  zero splice events, zero failures.)
- **Renderer size regime (post-split, standing)**: each renderer
  sub-file must stay within a single-turn read AND below the ceiling.
  Current census: shell ≈ 5K, chrome ≈ 5K, board ≈ 2.5K — all healthy.
- **Palette divergence (standing; see header warning)**: scaffold =
  fidelity record; display surfaces = display palette, one home
  (dialogs-core COMPANY_DISPLAY_COLORS).
- **Tabs dropped** (DEVIATION:[tabs-dropped]): flippers are the complete
  navigation; active-tab color echo retired.
- **Responsive / mobile-friendly design** (standing intent, unsurveyed):
  pixel-fixed widths deprecated. Survey scope: renderer-chrome CSS,
  dialogs-core CSS, scaffold-derived layout constants. Core-CSS slice
  inventoried (Session 28): 320/520px modal bounds, 140px text inputs,
  22px indent, 18px swatches. NOTE: the 320/520 bounds analysis is now
  informed by Session-31's finding that the trade dialog oscillates
  shrink-to-fit between them (fixed by rev 7's pinned 380px width).
  Session-32 addition to this batch's scope options: promote the About
  dialog's inline scroll styling (240px/overflow) to a named chrome CSS
  class.
- **Dialog content-alignment survey (NEW, Session 31)**: Lee flagged
  possible misalignments across dialogs post-width-fix; evidence so
  far: trade-dialog caption rows ragged-wrap, band flexes name
  center-ish, 70px qty fields. Natural batch with the responsive
  survey (one audits geometry, one legibility/clutter).
- **§1 baseline**: square cells 16×12 / 22×18 / 28×24, tokens/entities,
  sels borders, three dropdown menus, mode radios, two-group prefs —
  renders identically after any dialogs/structural change, EXCEPT
  intentional color changes under an approved DEVIATION tag.
  Last verified: Session 31 close (structural, colors intentionally
  new). Session 32 = dialog content only, no structural re-verify run.

## SESSION-32 EXECUTION RECORD (durable summary; prior sessions in ARCHIVE/RENDERER-ARCHIVE)

- **About-dialog description (dialogs-meta 1→2)**: queue item 2 executed
  clean. Gate order honored: rule-5 full re-read FIRST (confirmed About
  home; the disk table's "presumed" flag retired), THEN Lee content
  ruling (compact scrollable card; one-line credit: "Original Space
  Monopoly created by David Vivash."; one-line port description carrying
  rev 1's logic-faithful/renderer-approximate split; six-beat gameplay
  list), THEN compose. Prose sourced from README.md — the Session-31
  open-item note that README's "The Original Game" section was a proven
  skeleton paid off as-is. Implementation notes: scroll body is inline
  maxHeight 240px + overflowY auto (single-file reissue; no chrome
  coupling); Dismiss button pinned outside the scroll region; orig
  AboutForm trivial ⇒ content marked Lee-ruled port ADDITION in the
  module header. Process ran clean: one file, one issuance, build-green
  receipt, Lee-verified, zero splice events, no compaction boundary hit.
- **Session-close bookkeeping**: About item removed from OPEN ITEMS and
  QUEUE; queue renumbered (alignment survey → 2, responsive → 3,
  bootstrap regen → 4); this rev 10 + FRESH_BOOTSTRAP regeneration are
  the session close.

## OPEN ITEMS

- **Source-header copyright notices OWED** (repo hygiene): short GPL-
  2.0-only notice + copyright line at top of each .ts file; batch with
  any future code pass. (dialogs-meta rev 2 reissued WITHOUT the notice
  — the batch remains open and grows no larger by waiting.)
- **Okay-trap ruling (parked)**: first documented user trip on
  Okay-vs-Save persist asymmetry; deliberate fidelity design; dialogs-
  side patch awaiting Lee ruling.
- **Currency symbol raw byte** (verify before ship): default assumed £
  (Windows-1252 mojibake); confirm against orig binary. (Session-32
  note: About text uses £ hardcoded from README prose — shares this
  open item's fate; no independent verification done.)
- **SCAFFOLD-NOTES amendment log**: dated line for DEVIATION:[square-cells]
  still owed (Lee's hand at next scaffold-notes touch).
- **RENDERER-ARCHIVE junction verification (minor)**: single-APPEND-LOG
  confirmation folded into Session-30 paste — Lee confirms when next
  touching that file.

## QUEUE

1. **Responsive-design survey** (see Live Directions): scope a batch
   proposal; may absorb any leftovers from the alignment batch after
   Lee's verification pass.
2. **Bootstrap regeneration** — at each session close, from this file.

## SESSION-OPEN PROTOCOL

1. Lee confirms disk state matches table + build green.
2. Lee announces queue item; required file pastes follow (one large file
   per turn, per rule 4). Post-split: renderer sub-files each fit one
   turn; full-file re-reads are cheap again.
3. Re-read all pages of any to-be-revised file before composing. No code
   before gates clear.
