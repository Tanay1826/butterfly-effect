# Test Report — Butterfly Effect

**Test Date:** 2026-12-06  
**Test Runner:** Vitest v2.1.9 (`vitest run`)  
**TypeScript Check:** `tsc --noEmit`  
**Production Bundler:** Vite v5.4.21 (`vite build`)

## Summary

| Suite | File | Tests | Passed | Failed |
|---|---|---:|---:|---:|
| Game Engine, Scoring, Challenges & Solver | `src/game/engine/engine.test.ts` | 9 | 9 | 0 |
| Backend API, Ranking, Midnight Reset & Community | `server/tests/backend.test.ts` | 3 | 3 | 0 |
| Frontend UI, Tutorial, Bilingual Help & Platform Modes | `src/tests/ui.test.tsx` | 6 | 6 | 0 |
| **Total** | **3 test files** | **18** | **18** | **0** |

## Detailed Verification Scope

### 1. Game Engine & Challenges (`src/game/engine/engine.test.ts`)
- **All 5 actions & tile legality**: Verified `PLANT_TREE`, `ADD_FLOWERS`, `RESTORE_RIVER` (Dry Land only), `BUILD_RESERVOIR`, `RESTORE_FARMLAND`, rejection of replacing existing non-open tiles, and enforcement of 3-move limit.
- **Bee activation & Manhattan distance**: Verified diagonal flowers do not activate bees, orthogonal flowers do, and multiple active bees do not duplicate the +8 pollination bonus on the same farmland.
- **House water bonus**: Verified cottages receive +5 once even when adjacent to multiple water/reservoir tiles.
- **Environmental modifiers**: Verified `GENTLE_RAIN` (+2 per watered farm) and `WILDFLOWER_BLOOM` (+2 per active bee).
- **Undo, Reset & Clamping**: Verified board, moves, and scores revert properly.
- **Tutorial & All 7 Original Challenges**: Verified exact target matches (`26/19/20` tutorial, plus Days 1–7 solutions).
- **Automated Solver & Generator**: Verified `solvePuzzle` solves all 7 original challenges and 20 consecutive future generated puzzles (Days 8–27) in `<= 3` moves without pre-solved boards.
- **IST Midnight & Symmetry**: Verified exact `Asia/Kolkata` (`UTC+05:30`) rollover boundary at `18:30:00Z` and 90°×4 rotation identity.

### 2. Backend, Ranking, Midnight Reset & Community (`server/tests/backend.test.ts`)
- **Server-side validation & ranking priority**: Verified invalid/over-limit moves return `400`, duplicate daily submissions return `409`, winners rank above non-winners regardless of score, earlier timestamps win ties, and pagination includes `personalEntry` even when outside page 1.
- **Concurrency & Community Hero**: Fired simultaneous identical `POST /api/results/submit` requests and verified atomic `201`/`409` exclusivity; verified Community Forest milestone completion unlocks `COMMUNITY_HERO`.
- **Midnight 00:00 IST Rollover & Restart Persistence**: Simulated server clock across `2026-12-06 23:59:50 IST` → `2026-12-07 00:00:01 IST`: verified Day 1 leaderboard finalization, delayed `DAILY_CHAMPION` badge unlock, `GENTLE_RAIN` activation on Day 2, expired Day 1 submission rejection (`409 CHALLENGE_EXPIRED`), and full persistence across server restart on disk.

### 3. Frontend UI & Platform Modes (`src/tests/ui.test.tsx`)
- Verified first-time Welcome modal, full 5-step interactive tutorial progression, and persistence of `tutorialCompleted`.
- Verified top-left `How to Play` panel opens with English default and switches instantaneously to Hindi (`हिंदी`) and back.
- Verified Day 1 gameplay, confirmation dialog, official submission, immediate top-right rank card update (`#1`), spoiler-free share text, leaderboard modal opening, and sound toggle (muted by default).
- Verified `Compact Interactive Post` mode (`/?mode=compact`) and transition to Full Game.
- Verified truthful error banner when backend is unreachable (no fabricated data).

## Build & Live Server Smoke Check

- `tsc --noEmit`: Exited with code `0` (0 TypeScript errors).
- `vite build`: Exited with code `0` (`dist/index.html`, CSS `31.31 kB`, JS `366.67 kB`).
- Production Express server (`tsx server/index.ts`): Started locally and probed `/api/health` (`200 OK`), `/api/challenge/today` (`2026-12-06 Save the Village`), and `/` (`200 OK` HTML).

## Remaining Limitations & Unverified Scope

- Frontend UI tests used `jsdom` with mocked `fetch` responses; visual layout rendering was not captured in a headless Chromium browser in this session.
- Live Reddit / Devvit Web deployment and live Devvit Redis storage were not executed or verified (local simulated adapters only).
