<p align="center">
  <img src="./public/logo.svg" alt="Butterfly Effect Logo" width="88" />
</p>

<h1 align="center">BUTTERFLY EFFECT</h1>
<p align="center"><strong>One small decision. A completely different world.</strong></p>

Butterfly Effect is a daily environmental puzzle and strategy game where players receive a miniature 5×5 ecosystem and have a maximum of **three moves** to restore **Food Production**, **Water Supply**, and **Biodiversity**. Every action can trigger visual and mathematical chain reactions across the entire ecosystem.

## What Makes Butterfly Effect Unique

- **Cascading Chain Reactions**: Planting flowers beside a dormant beehive wakes bees, which fly out to pollinate nearby farmland within Manhattan distance 2—raising both Food Production and Biodiversity from a single move.
- **Playable in 1–3 Minutes**: Quick to learn in 30 seconds through an interactive 5-step bilingual tutorial, yet strategically rewarding.
- **Competitive & Collaborative**: Compete on the live daily leaderboard while every official submission contributes to a shared **Community Forest** that visually evolves from barren soil to a flourishing sanctuary.
- **Community-Driven Weather**: Players vote after submitting for tomorrow's environmental condition (`Clear Skies`, `Gentle Rain`, or `Wildflower Bloom`).
- **Platform-Compatible Architecture**: Clean separation of pure TypeScript game engine, Redis-compatible storage interface, identity provider, and Dual Presentation Modes (`full` interactive game and `compact` Interactive Post preview).

## Gameplay & Actions

On a 5×5 ecosystem grid, select one of five actions and place it on a legal tile (Grassland `G` or Dry Land `D`):

| Action | Allowed Tiles | Effect |
|---|---|---|
| **Plant Tree** | Grassland, Dry Land | Places a Tree (`T`), +6 Biodiversity |
| **Add Flowers** | Grassland, Dry Land | Places Flowers (`F`), +6 Biodiversity, activates adjacent Bee Habitats |
| **Restore River** | Dry Land only | Converts Dry Land to River (`W`), +10 Water Supply, waters adjacent crops & cottages |
| **Build Reservoir** | Grassland, Dry Land | Places Reservoir (`R`), +14 Water Supply, waters adjacent crops & cottages |
| **Restore Farmland** | Grassland, Dry Land | Places Farmland (`C`), +10 base Food Production (plus water & pollination bonuses) |

### Scoring Formulas

All three metrics are recalculated cleanly from the full board after every move and clamped to `[0, 100]`:

- **Food Production**: For each Farmland tile: `+10` base, `+8` if orthogonally adjacent to Water or Reservoir (`+2` extra during **Gentle Rain**), `+8` if within Manhattan distance `<= 2` of an active Bee Habitat (non-duplicating).
- **Water Supply**: `+10` per River, `+14` per Reservoir, `+5` once per Cottage orthogonally adjacent to any Water or Reservoir.
- **Biodiversity**: `+6` per Tree, `+6` per Flower tile, `+8` per active Bee Habitat (`+2` extra during **Wildflower Bloom**).
- **Overall Score**: `Math.round((Food + Water + Biodiversity) / 3)`.
- **Victory**: Reach or exceed **all three** daily targets within 3 moves.

## Daily Challenge System, Leaderboard & Midnight Reset

- **Seven Validated Original Maps**: Days 1–7 starting from configurable `INITIAL_CHALLENGE_DATE=2026-12-06`, verified by an automated 3-move solver.
- **Deterministic Future Generator**: Days 8+ use dihedral symmetry transformations (up to 56 variations) and seeded procedural puzzle generation verified by the solver.
- **Automatic 00:00:00 IST Reset**: Synchronized to the authoritative server clock in `Asia/Kolkata` (`UTC+05:30`). At midnight IST, the previous day's ranks finalize, ranking badges are awarded, yesterday's winning weather vote activates, historical leaderboards stay preserved, and today's fresh challenge opens.
- **Ranking Priority**: Mission Completed (DESC) → Overall Score (DESC) → Moves Used (ASC) → Server Submission Timestamp (ASC) → Player ID (ASC).

## Technology Stack & Architecture

- **Frontend**: React 18, TypeScript, Vite, CSS Grid, Custom CSS, Framer Motion, original SVG illustrations, Web Audio synthesizer.
- **Backend**: Node.js, Express, TypeScript (`tsx`), atomic file-backed Redis-compatible storage (`LocalRedisStorage` implementing `StorageProvider`).
- **Testing**: Vitest, Testing Library (`jsdom`).

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for module boundaries and [docs/PLATFORM_READINESS.md](./docs/PLATFORM_READINESS.md) for platform adapter details.

## Local Setup & Commands

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment (optional)**:
   Copy `.env.example` to `.env` if you wish to override default port (`3001`), initial challenge date (`2026-12-06`), or storage path.
3. **Run development servers (frontend + backend)**:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173` (Compact Preview mode: `http://localhost:5173/?mode=compact`)
   - Backend API: `http://127.0.0.1:3001`
4. **Run automated tests**:
   ```bash
   npm test
   ```
5. **Typecheck & build for production**:
   ```bash
   npm run build
   ```
6. **Start production server** (serves both `/api/*` and built `dist/`):
   ```bash
   npm start
   ```

## Reddit / Devvit Web App (`reddit-app/ecoripple`)

The repo also includes a Devvit Web port in [`reddit-app/ecoripple`](./reddit-app/ecoripple) that runs the game inside Reddit Interactive Posts (`splash.html` inline splash screen → `game.html` expanded game view) backed by `@devvit/web/server` (Hono + Devvit Redis) and `DevvitPlatformAdapter` (no `localStorage` or external network calls).

1. **Sync changes from the original game** (whenever you edit `src/` or `server/`):
   ```bash
   npm --prefix reddit-app/ecoripple run sync-game
   ```
2. **Typecheck & build the Devvit Web app**:
   ```bash
   npm --prefix reddit-app/ecoripple run test:types
   npm --prefix reddit-app/ecoripple run build
   ```
3. **Log in & run Devvit playtest** (requires Reddit developer account):
   ```bash
   cd reddit-app/ecoripple
   npx devvit login
   npm run dev
   ```

## Known Limitations

- The Devvit Web app in `reddit-app/ecoripple` compiles and builds locally, but live Reddit playtest/deployment (`devvit login` / `devvit playtest`) must be run interactively with your Reddit account.
- Headless browser screenshot capture was not run in this environment; UI verification for the standalone web game was executed via Vitest + React Testing Library (`jsdom`) and live HTTP probing of the production server.

## Asset Licensing

All SVG illustrations, achievement badges, medals, animations, and Web Audio sound effects are original works created for this project. See [docs/ASSET_LICENSES.md](./docs/ASSET_LICENSES.md).
