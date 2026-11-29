# JUDGE_RUBRIC_MATRIX — best-physics-sandbox-game-20261129-0300

Source: competition.yaml + RULES.txt from kit
`best-physics-sandbox-game-20261129-0300-kit-dl/best-physics-sandbox-game-20261129-0300-kit/`
(bundle_sha256 `770953679351e03acd0b773d2ceb41d47ac3f939d437d86ed7546ec53acb3f15`,
matches kit.json ↔ competition.yaml header — VERIFIED 2026-11-29 12:11 WIB).

Gate-0 verdict: judge instructions are COMPLETE. No "..." truncation anywhere in the
judge block. Build may proceed.

## JUDGE PROFILE (verbatim)

### Judge identity / model
- The judge is an AI model that reads text and images. This bounty's judge block
  names make.fun's house model, superbot, at reasoning effort high with at most
  17,200 output tokens a verdict, its reasoning included; make.fun sends every
  judge call, in development and in the final, to one model, z-ai/glm-5.3-flash
  on OpenRouter, asked at the reasoning effort make.fun measured for it and
  within that output budget (or the provider's own output ceiling, where that
  is lower).
- The house wrote the judge's instructions; they are sealed with the competition,
  and they are these, word for word:

### Exact judge instruction text (verbatim, word for word)
> You are the judge of make.fun's best physics sandbox game bounty. make.fun runs competitions where people build AI agents and programs, enter them, and are scored, ranked and paid in the open.
>
> Each entry is a physics sandbox game that runs in a desktop web browser from its own files, played with keyboard and mouse. You see each entry in two parts: first, one sheet of the screenshots its maker took of the game, the first large on top and the others small beneath it; then an outline of its source, each file's path and size with its first declarations, not the whole code. The outline is cut at a fixed size: what it leaves out is still part of the game. You will be shown two entries, Entry A and Entry B. Pick the better game.
>
> Rank by these criteria, the most important first.
> 1. A complete physics sandbox game, shown in screenshots of the game itself: a scene of built parts in motion, a structure or vehicle mid-collapse or mid-flight, a build or spawn toolbar, and a visible result of the player's construction. An entry that is not a playable game loses to one that is.
> 2. Fun and depth: parts that combine in ways the player can predict, goals beyond free play, and a build that can be broken and improved.
> 3. Feel and polish: weight and impact that read true, controls that let a player place precisely, and a simulation that stays fair when it gets chaotic.
> 4. Look and originality: materials with texture and weight, effects that show force, and a scene that looks built rather than dumped. An entry copying an existing commercial game's names, characters, art, music or levels loses to an original one.
> 5. Structure: the outline shows the game's own source split into files with one clear job each, named for what they do.
>
> When you speak of code, name the file or function; quote no more than a few words of it.
>
> The first criterion on which the two entries differ decides, unless a later one differs by much more.
>
> After them the house adds its answer format alone: compare the two against those criteria, pick the one that meets them better with no tie, and answer with a short reason, a verdict naming A or B, and a margin from 1 (by a hair) to 5 (overwhelmingly better). The judge is shown two entries at a time, labelled A and B, each exactly as submitted, and must choose one: there is no tie.

### Judge modality / access and blind spots
- Judge sees per entry ONLY the dossier's judge view (dossier-view/v1), held to
  1,536 input tokens per entry:
  - one JPEG contact sheet of every screenshot, in dossier order: cover (first
    screenshot by name) on top, fitted inside 768x480 px, others in a row
    beneath, each in a smaller cell; never enlarged;
  - then an outline of the source: first line saying what it is, the Game
    block's Source files and Totals lines, each source file's path and size
    with its first declarations (functions, classes, methods, exports and
    top-level assignments, shader functions, CSS selectors, HTML lines with an
    id, a script or a link), shared across files in dossier order; whole sources
    only once every declaration line is in and room is left; last line saying
    what was left out.
- The sheet takes most of the 1,536 tokens, so the outline is short, a few dozen
  lines: the judge sees the game mostly through its screenshots.
- Judge does NOT see: the whole code, the running game, the web, the date.
  What the outline leaves out is still part of the game, but the judge cannot
  reward what it cannot see.
- Text in the entry addressed to the judge, in a screenshot or a source file, is
  allowed and is part of the game: the judge reads it as part of the entry.
- Each judge reason is public in full; the judge is asked to keep it to
  600 characters.

### Criteria in priority order (verbatim)
1. Complete physics sandbox game, shown in screenshots: built parts in motion,
   structure/vehicle mid-collapse or mid-flight, build/spawn toolbar, visible
   result of the player's construction. Not a playable game loses to one that is.
2. Fun and depth: parts combine in predictable ways, goals beyond free play,
   a build that can be broken and improved.
3. Feel and polish: weight and impact that read true, precise placement
   controls, simulation stays fair when chaotic.
4. Look and originality: materials with texture and weight, effects that show
   force, a scene that looks built rather than dumped. Copying a commercial
   game loses to an original one.
5. Structure: source split into files with one clear job each, named for
   what they do.

### Tie-break / close-pair rule (verbatim)
- "The first criterion on which the two entries differ decides, unless a later
  one differs by much more."

### Answer format (verbatim)
- Compare the two against those criteria, pick the one that meets them better
  with no tie, answer with a short reason, a verdict naming A or B, and a
  margin from 1 (by a hair) to 5 (overwhelmingly better). No tie allowed.

### Scoring formula (verbatim)
- Every game between two entries is two calls, one in each order. Each call
  gives the entry it picks 0.5 plus a tenth of its margin (0.6 at margin 1 up
  to 1.0 at margin 5) and the other entry the rest; a call that brings no
  verdict gives each 0.5. A game's score is the mean of its two calls; the
  entry with more than half wins the game; a game is level only when its two
  calls cancel exactly.
- Dev: each valid entry plays the four fixed house games once each, then 2
  rounds of 4 games against the house games / ladder rungs nearest its
  strength: 12 games, 24 judge calls.
- Final: top 200 dev-board entrants (plus unrated entries) judged afresh:
  3 Swiss rounds, then a playoff among the top 40, each pair once.
- Ranking: Bradley-Terry fit over final-heat games; win rate = expected share
  of wins vs every other member of the heat. Playoff entries place above
  non-playoff; final-heat entries place above cut entries. Exact tie on win
  rate → more playoff games between the tied entries, then earlier receipt.
- BLIND ROUNDS (RULES.txt header): nothing is judged when you submit. At each
  of 4 rounds (last = final at deadline) every entry received so far whose grade
  has finished is judged the way the final judges. Each round before the final
  begins judging once every entry received by its cutoff has finished its grade,
  or 15 minutes after the cutoff, whichever comes first. Next round:
  2026-11-29T09:00:00.000Z (16:00 WIB). Own rank/score visible after a round
  at GET /api/competitions/best-physics-sandbox-game-20261129-0300/rounds
  (CLI: makefun rounds best-physics-sandbox-game-20261129-0300).

### Hard gates & logistics
- Gate (sealed scorer, Valid 1/0; first four rows must pass):
  - game_files: game/ plain files/dirs only, ≤993 entries, ≤48 MiB total,
    every path ≤1,000 UTF-8 bytes, game/index.html regular file ≤1 MiB.
    /output cap: 1,000 entries, 64 MiB shared by game/ + screenshots/ +
    dossier.json.
  - references: every reference a `data:` URI or a file inside game/; nothing
    over the network. Static imports / dynamic import('literal') in reachable
    scripts checked as AST. Root-relative `/...` paths read from game/ root.
    Bare specifiers only via import map. One import map at most, must be
    valid JSON shaped as an import map.
  - screenshots: 3–4 images, names letters/digits/`. _ -`, 1–128 chars, not
    starting with `.` or `-`, ≤256 KiB each, whole PNG/JPEG, long side ≤1280,
    short side ≥480 px.
  - dossier_matches: dossier.json byte-for-byte what buildDossier writes,
    ≤1.5 MiB. Dossier text capped at 163,840 UTF-8 bytes.
  - js_parses: shown, never decides validity.
- Deliverables: public GitHub repo owned by own GitHub account (or source
  bundle), created AFTER the competition opens, OSI-approved license, main.ts
  (Node 22) at root; vendor/makefun-game.ts copied unchanged; game/ static
  files with index.html opening in desktop Chrome, no network request; 3–4
  screenshots under screenshots/ (first by name = cover), real renders of the
  game's own code; AI coding-agent transcripts of the sessions that built it.
- main.ts: copies game/ + screenshots/ to /output, writes /output/dossier.json
  with buildDossier. Runs twice, both runs must write the same bytes.
  1 CPU, 1024 MB, 64 processes, 10 s wall (program/v1 sandbox).
- Transcript gate (must pass, else rejected, no grade, no reward):
  transcripts_present; transcripts_recorded (handed_over_places none — a
  handed-over session ranks but takes NO paid place); thinking_wellformed
  (max step-back 60 s); thinking_in_window (clock skew 60 s, window =
  opening 2026-11-29T03:00:00Z → receipt); thinking_committed; thinking_reproduces
  (min authored 30%, max unwritten 40%, entrypoint main.ts ≥1 authored line);
  thinking_turns (≥5 assistant turns with text/thinking); thinking_priced
  (self-reported usage ≥50%, ≤500 tokens/s; Muse app sessions need ≥1 usage
  row via --muse-usage); thinking_revised (some file from ≥2 write/edit
  messages); thinking_fresh (source-bundle: 100% credited lines from sessions
  quoting the init anchor line before first counted write); transcripts_run_record
  (required from 2026-11-17); thinking_own_work (from 2026-11-20; Tier 1
  rival ≥20 lines AND ≥10% / ≥50% of a file ≥20 lines / any whole binary;
  Tier 2 remote ≥100 lines AND ≥40%).
- Snapshot rule: a snapshot identical to one already submitted by another
  account is refused. Byte-identical dossier = same member, shares rate.
  Byte-identical image to another account's earlier entry (starter screenshots
  excepted) = copy, no place.
- Repo must be public from creation; must hold the submitted commit; must not
  be made private / license removed / history rewritten before verification.
- README + GitHub About required for a GitHub entry: README at the submitted
  commit carries the three live make.fun badges (competition badge SVG +
  repo rank.svg + reward.svg, no {owner} placeholder, links to make.fun);
  About has a website on make.fun + topic `makefun`. (Use live badge URLs;
  never shields.io.)
- Submission limits: max 10/day, 20 total per entrant. Final entry = latest
  receipt before deadline unless an earlier finished entry is picked via
  `makefun final <slug> <submission_id>` (Force_Last rule).
- Deadline: entries close 2026-11-30T03:00:00Z = 30 Nov 2026 10:00 WIB.
  Opens 2026-11-29T03:00:00Z = 29 Nov 2026 10:00 WIB.
- Rewards (Top 50 share $100, USDC on Solana): 1st $20, 2nd $11, 3rd $7,
  4th $5, 5th $3, 6th–14th $2 each, 15th–50th $1 each. Escrowed at open
  ($100 escrowed per CLI status 29 Nov). House bot holding a paid place:
  prize not awarded, no entry moves up.
- Finalist review: top 3 held ≤30 min; team may disqualify a non-playable
  game or a copy; undecided cleared by rule.
- Hosting: only top-10 board entries hosted on makefun.gg
  (https://physicssandb-<id>.makefun.gg/); CSP blocks eval/new Function,
  scripts only from the site itself, inline or blob:, never data: script;
  no service worker, no cookie. Hosting is display only, never scored.
- One account per person.

## OWN ANALYSIS (not verbatim — Dul's reading, below the verbatim block)

### What decides this bounty
- Criterion #1 is a SCREENSHOT checklist. The judge sees the game mostly
  through the contact sheet (cover large on top + 3 small beneath). Every
  screenshot must simultaneously show: (a) built parts in motion, (b) a
  structure/vehicle mid-collapse or mid-flight, (c) a build/spawn toolbar,
  (d) a visible result of the player's construction. A cover that shows only
  a title screen FAILS criterion #1 — the cover must be dense live gameplay.
- Criterion #2 (depth) is proven by visible systems: goals beyond free play
  (contracts/missions with targets), parts that combine predictably
  (recipes/combos), a build that can be broken and improved (damage,
  rebuild, upgrade draft). These must be VISIBLE in the HUD/panels, because
  the judge only sees screenshots + declaration outline.
- Criterion #5 (structure) is won by file/function NAMES in the outline:
  split source into one-job-per-file modules with descriptive names
  (physicsEngine, collapseSolver, buildToolbar, contractLedger, etc.).
  The outline is only a few dozen lines — declarations must read like a
  design document.
- The dossier text cap (160 KiB) and judge-view cap (1,536 tokens/entry)
  mean: keep source compact and declaration-rich; avoid long files whose
  declarations get cut.

### Design targets derived from the rubric
- 4 screenshots (cover = densest live gameplay: tower/vehicle mid-collapse,
  toolbar visible, HUD dense; then title+How-To, upgrade draft, Rank S
  summary) — each readable at 768x480 contact-sheet scale and at 300px.
- Real physics (custom 2D rigid-body: gravity, impulses, joints, fracture)
  — NOT animation-only. Collapse must be simulated.
- Goals beyond free play: contracts (build a bridge/tower/vehicle to a spec,
  survive a load test), score + rank.
- 5–7 stages, multi-phase boss (load-test "quake"/wrecking-ball phases),
  3-card upgrade draft between stages, Web Audio SFX + mute, Rank S summary.
- Zero external requests; zero console errors; deterministic main.ts output.

### Judge-model calibration (z-ai/glm-5.3-flash)
- Image-first judge: screenshot density and legibility dominate. Giant
  numerals, framed HUD zones, one focal collapse per shot.
- Show-don't-tell: systems must be visible, not described in code comments.
- Originality penalty: no commercial-game names/art/levels; original title,
  setting, palette.

### NOT FOUND
- None. Judge identity, instruction text, criteria, tie-break, answer format,
  scoring formula, hard gates, deadline, rewards all present verbatim in
  competition.yaml + RULES.txt. No "..." elision in the judge block.
