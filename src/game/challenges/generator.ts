import type {
  BoardGrid,
  DailyChallenge,
  Difficulty,
  EnvironmentalCondition,
  MoveAction,
  TileType,
} from '../engine/types';
import {
  ACTION_RULES,
  ALL_ACTIONS,
  BOARD_SIZE,
  cloneBoard,
  serializeBoard,
} from '../rules/rules';
import { calculateScores } from '../scoring/scoring';
import { solvePuzzle } from '../solver/solver';
import {
  ORIGINAL_CHALLENGES,
  buildChallengeFromSpec,
} from './originalChallenges';

export const DEFAULT_INITIAL_CHALLENGE_DATE = '2026-12-06';
const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export type SymmetryTransformId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

/**
 * Converts a UTC epoch timestamp (ms) into YYYY-MM-DD in Asia/Kolkata (UTC+05:30).
 */
export function getISTDateString(nowMs: number = Date.now()): string {
  const ist = new Date(nowMs + IST_OFFSET_MS);
  const year = ist.getUTCFullYear();
  const month = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const day = String(ist.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses YYYY-MM-DD into UTC midnight (ms) for pure calendar arithmetic.
 */
function parseDateToUTCMidnightMs(dateStr: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) {
    throw new Error(`Invalid date string '${dateStr}'. Expected YYYY-MM-DD.`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return Date.UTC(year, month, day);
}

export function addDaysToDate(dateStr: string, deltaDays: number): string {
  const utcMs = parseDateToUTCMidnightMs(dateStr) + deltaDays * DAY_MS;
  const d = new Date(utcMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function daysBetweenDates(
  startDateStr: string,
  targetDateStr: string
): number {
  const startMs = parseDateToUTCMidnightMs(startDateStr);
  const targetMs = parseDateToUTCMidnightMs(targetDateStr);
  return Math.round((targetMs - startMs) / DAY_MS);
}

export function getISTDayWindow(dateStr: string): {
  startMs: number;
  endMs: number;
  startTime: string;
  endTime: string;
} {
  const utcMidnight = parseDateToUTCMidnightMs(dateStr);
  const startMs = utcMidnight - IST_OFFSET_MS;
  const endMs = startMs + DAY_MS;
  return {
    startMs,
    endMs,
    startTime: new Date(startMs).toISOString(),
    endTime: new Date(endMs).toISOString(),
  };
}

export function applySymmetryTransform(
  board: BoardGrid,
  transformId: SymmetryTransformId
): BoardGrid {
  const n = BOARD_SIZE;
  const out = cloneBoard(board);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      let nr = r;
      let nc = c;
      switch (transformId) {
        case 0: // Identity
          nr = r;
          nc = c;
          break;
        case 1: // 90 deg CW
          nr = c;
          nc = n - 1 - r;
          break;
        case 2: // 180 deg
          nr = n - 1 - r;
          nc = n - 1 - c;
          break;
        case 3: // 270 deg CW
          nr = n - 1 - c;
          nc = r;
          break;
        case 4: // Horizontal flip
          nr = r;
          nc = n - 1 - c;
          break;
        case 5: // Vertical flip
          nr = n - 1 - r;
          nc = c;
          break;
        case 6: // Main diagonal transpose
          nr = c;
          nc = r;
          break;
        case 7: // Anti-diagonal transpose
          nr = n - 1 - c;
          nc = n - 1 - r;
          break;
      }
      out[nr][nc] = board[r][c];
    }
  }
  return out;
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PROCEDURAL_NAMES = [
  'Whispering Meadow',
  'Pollinator Valley',
  'Sunlit Brook',
  'Misty Terraces',
  'Clover Hollow',
  'Emerald Bend',
  'Golden Orchard',
  'Dewdrop Basin',
  'Bramble Ridge',
  'Willow Crossing',
  'Honeycomb Glade',
  'Riverstone Commons',
  'Terracotta Plain',
  'Fernwood Haven',
];

function boardSignature(board: BoardGrid): string {
  return serializeBoard(board).join('/');
}

function generateSeededCandidate(
  dateStr: string,
  attempt: number,
  modifier: EnvironmentalCondition
): {
  board: BoardGrid;
  targets: { food: number; water: number; biodiversity: number };
  difficulty: Difficulty;
} | null {
  const rng = createRng(hashString(`${dateStr}:attempt:${attempt}`));
  const board: BoardGrid = Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => 'G' as TileType)
  );

  // Place core ecosystem features deterministically
  const allCells: Array<{ row: number; col: number }> = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      allCells.push({ row: r, col: c });
    }
  }

  // Fisher-Yates shuffle
  for (let i = allCells.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [allCells[i], allCells[j]] = [allCells[j], allCells[i]];
  }

  let cursor = 0;
  const place = (tile: TileType, count: number) => {
    for (let i = 0; i < count && cursor < allCells.length; i++) {
      const { row, col } = allCells[cursor++];
      board[row][col] = tile;
    }
  };

  place('B', 1 + Math.floor(rng() * 2)); // 1..2 beehives
  place('C', 2 + Math.floor(rng() * 2)); // 2..3 farmlands
  place('H', 1 + Math.floor(rng() * 2)); // 1..2 houses
  place('W', 1 + Math.floor(rng() * 2)); // 1..2 waters
  place('T', 2 + Math.floor(rng() * 2)); // 2..3 trees
  place('D', 3 + Math.floor(rng() * 3)); // 3..5 dry lands

  // Simulate 3 valid moves to establish a meaningful, reachable target
  const work = cloneBoard(board);
  const openCoords: Array<{ row: number; col: number }> = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (work[r][c] === 'G' || work[r][c] === 'D') {
        openCoords.push({ row: r, col: c });
      }
    }
  }

  if (openCoords.length < 3) return null;

  for (let i = openCoords.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [openCoords[i], openCoords[j]] = [openCoords[j], openCoords[i]];
  }

  const chosenMoves: MoveAction[] = [];
  for (let m = 0; m < 3; m++) {
    const { row, col } = openCoords[m];
    const currentTile = work[row][col];
    const legal = ALL_ACTIONS.filter((a) =>
      ACTION_RULES[a].allowedTiles.has(currentTile)
    );
    const picked = legal[Math.floor(rng() * legal.length)];
    work[row][col] = ACTION_RULES[picked].resultingTile;
    chosenMoves.push({ action: picked, row, col });
  }

  const initialScores = calculateScores(board, { food: 999, water: 999, biodiversity: 999 }, modifier);
  const finalScores = calculateScores(work, { food: 0, water: 0, biodiversity: 0 }, modifier);

  // Require real improvement across all three metrics so puzzle isn't trivially solved
  if (
    finalScores.food <= initialScores.food ||
    finalScores.water <= initialScores.water ||
    finalScores.biodiversity <= initialScores.biodiversity
  ) {
    return null;
  }

  const targets = {
    food: finalScores.food,
    water: finalScores.water,
    biodiversity: finalScores.biodiversity,
  };

  // Validate with solver (must not be already solved, must be solvable in <= 3 moves)
  const solved = solvePuzzle(board, targets, modifier, 3);
  if (!solved.solvable || solved.alreadySolved || (solved.minMoves ?? 0) < 2) {
    return null;
  }

  const difficulty: Difficulty =
    solved.minMoves === 2 ? 'Medium' : 'Hard';

  return { board, targets, difficulty };
}

export function generateDailyChallenge(
  dateStr: string,
  modifier: EnvironmentalCondition = 'CLEAR_SKIES',
  initialChallengeDate: string = DEFAULT_INITIAL_CHALLENGE_DATE,
  recentBoardSignatures: ReadonlySet<string> = new Set()
): DailyChallenge {
  const offset = daysBetweenDates(initialChallengeDate, dateStr);
  const dayNumber = Math.max(1, offset + 1);
  const window = getISTDayWindow(dateStr);

  // Days 1..7 use the exact 7 validated original maps
  if (dayNumber <= ORIGINAL_CHALLENGES.length) {
    return buildChallengeFromSpec(
      ORIGINAL_CHALLENGES[dayNumber - 1],
      dateStr,
      modifier,
      window.startTime,
      window.endTime
    );
  }

  // Subsequent days: alternate symmetry-transformed original maps and fresh procedural boards
  const useFreshProcedural = dayNumber % 2 === 0;
  if (useFreshProcedural) {
    for (let attempt = 0; attempt < 24; attempt++) {
      const candidate = generateSeededCandidate(dateStr, attempt, modifier);
      if (!candidate) continue;
      if (recentBoardSignatures.has(boardSignature(candidate.board))) {
        continue;
      }
      const name =
        PROCEDURAL_NAMES[(dayNumber + attempt) % PROCEDURAL_NAMES.length];
      return {
        id: dateStr,
        dayNumber,
        date: dateStr,
        name,
        difficulty: candidate.difficulty,
        description:
          'Balance food production, water supply, and biodiversity in three thoughtful moves.',
        board: candidate.board,
        targets: candidate.targets,
        modifier,
        startTime: window.startTime,
        endTime: window.endTime,
      };
    }
  }

  // Deterministic symmetry variation across the 56 (7 base x 8 symmetries) validated maps
  const baseIdx = (dayNumber - 1) % ORIGINAL_CHALLENGES.length;
  const symmetryId = (Math.floor((dayNumber - 1) / ORIGINAL_CHALLENGES.length) %
    8) as SymmetryTransformId;
  const baseSpec = ORIGINAL_CHALLENGES[baseIdx];
  const baseChallenge = buildChallengeFromSpec(
    baseSpec,
    dateStr,
    modifier,
    window.startTime,
    window.endTime
  );
  const transformedBoard = applySymmetryTransform(
    baseChallenge.board,
    symmetryId
  );

  // Verify transformed puzzle solvability (guaranteed by symmetry, checked defensively)
  const verification = solvePuzzle(
    transformedBoard,
    baseChallenge.targets,
    modifier,
    3
  );

  if (verification.solvable && !verification.alreadySolved) {
    const suffixNames = [
      'Dawn',
      'Eastward',
      'Solstice',
      'Westward',
      'Mirrored',
      'Canopy',
      'Crosswind',
      'Twilight',
    ];
    return {
      ...baseChallenge,
      dayNumber,
      name: `${baseChallenge.name} (${suffixNames[symmetryId]})`,
      board: transformedBoard,
    };
  }

  // Guaranteed validated fallback
  return {
    ...baseChallenge,
    dayNumber,
  };
}
