# Architecture Documentation — Butterfly Effect

## Architectural Principles

1. **Single Authoritative Game Engine**: All board rules, Manhattan distance adjacency, bee activation, pollination range, scoring formulas, and replay validation live in `src/game/` with zero browser, Express, or database dependencies. Both the React client and Node.js server import the exact same functions.
2. **Server-Authoritative Scoring & Time**: The backend never trusts client-calculated scores. Submissions send only the array of up to 3 `MoveAction` objects; the server replays them against the authoritative daily board using server time (`Asia/Kolkata`, UTC+05:30).
3. **Redis-Compatible Storage Abstraction**: All persistence runs through `StorageProvider` (`src/storage/StorageProvider.ts`), modeling Redis key-value, hash, sorted-set, `SETNX`, and atomic transaction primitives.
4. **Platform Adapter Separation**: Player identity, community context, clipboard sharing, and presentation modes (`full` vs `compact`) are isolated behind `PlatformAdapter` (`src/platform/interfaces/PlatformAdapter.ts`).

## Module Map

### Shared Core (`src/game/`)

- `engine/types.ts` & `engine/apiTypes.ts`: Core domain types, challenge definitions, API contracts, statistics, and achievement types.
- `rules/rules.ts`: 5×5 bounds, `MAX_MOVES = 3`, legal action-to-tile transitions, Manhattan distance (`|r1-r2| + |c1-c2|`), and board parsing/serialization.
- `scoring/scoring.ts`: Deterministic full-board score calculation (`Food`, `Water`, `Biodiversity`, `Overall`), weather modifiers (`GENTLE_RAIN`, `WILDFLOWER_BLOOM`), and 0–100 clamping.
- `engine/engine.ts`: Immutable `createGameState`, `applyMove` (with chain-link delta extraction), `undoMove`, `resetGame`, and `replayMoves`.
- `challenges/originalChallenges.ts`: Tutorial specification and 7 original handcrafted daily maps.
- `solver/solver.ts`: Commutative-pruned exhaustive 3-move solver (`solvePuzzle`).
- `challenges/generator.ts`: IST (`UTC+05:30`) date math, 8 dihedral symmetry transforms, seeded procedural puzzle generator, and solver-validated daily challenge construction.

### Backend (`server/`)

- `database/LocalRedisStorage.ts`: Persistent file-backed `StorageProvider` with an in-process async mutex queue (`runAtomic`) and crash-safe temp-file rename writes.
- `identity/identityProvider.ts`: `IdentityProvider` resolving sanitized player identities from request headers.
- `dailyReset/dailyChallengeService.ts`: Server clock authority, lazy + automatic 00:00 IST rollover, yesterday leaderboard finalization, and yesterday vote resolution.
- `validation/submissionService.ts`: Atomic `setNX` duplicate lock, challenge expiration check (`CHALLENGE_EXPIRED`), replay verification, statistics updates, Community Forest updates, and immediate achievement unlocking.
- `ranking/rankingService.ts`: Exact 5-key comparator (`won DESC > overall DESC > movesUsed ASC > submittedAtMs ASC > playerId ASC`), paginated leaderboards, historical date indexing, and finalized ranking achievements (`DAILY_CHAMPION`, `GOLDEN_BUTTERFLY`, `NATURES_ELITE`, `TOP_TEN_GUARDIAN`).
- `community/communityService.ts`: Community Forest progression, single-contribution enforcement, atomic 1-vote-per-player-per-day lock, and weather tie-breaking (`CLEAR_SKIES > GENTLE_RAIN > WILDFLOWER_BLOOM`).
- `app.ts` & `index.ts`: Express REST API serving `/api/*` and optional static production bundle (`dist/`).

### Frontend (`src/`)

- `assets/`: Original SVG illustrations (`TileIllustrations.tsx`, `ButterflyLogo.tsx`, `AchievementBadges.tsx`).
- `components/`: `GameBoard`, `ProgressIndicators`, `ActionToolbar`, `HowToPlayModal`, `CompactPreviewCard`, `StatsModal`, `SettingsModal`.
- `tutorial/`: `WelcomeModal` and 5-step interactive `TutorialExperience`.
- `leaderboard/`: `LeaderboardModal` with Today/Yesterday/Previous Days tabs and pagination.
- `community/`: `CommunityForestDiorama`, `CommunityForestSection`, and `CommunityVotingPanel`.
- `screens/`: `ResultModal` with before-and-after boards, spoiler-free share card, and voting.
- `localization/`: Complete English and Hindi (`translations.ts`) dictionary.
- `services/`: `ApiClient` and Web Audio `SoundService`.
