import type {
  ActionType,
  BoardGrid,
  ChainLink,
  Coord,
  DailyChallenge,
  EnvironmentalCondition,
  EnvironmentalTargets,
  GameState,
  MoveAction,
  MoveEffectSummary,
  ScoreBreakdown,
} from './types';
import {
  ACTION_RULES,
  MAX_MOVES,
  cloneBoard,
  isAdjacent,
  isLegalMove,
  manhattanDistance,
} from '../rules/rules';
import { calculateScores, isCoordInList } from '../scoring/scoring';

export function createGameState(
  challenge: Pick<
    DailyChallenge,
    'id' | 'board' | 'targets' | 'modifier'
  >,
  maxMoves: number = MAX_MOVES
): GameState {
  const initialBoard = cloneBoard(challenge.board);
  const scores = calculateScores(
    initialBoard,
    challenge.targets,
    challenge.modifier
  );

  return {
    challengeId: challenge.id,
    initialBoard,
    board: cloneBoard(initialBoard),
    targets: { ...challenge.targets },
    modifier: challenge.modifier,
    maxMoves,
    moves: [],
    history: [],
    scores,
    lastEffect: null,
  };
}

function buildChainLinks(
  move: MoveAction,
  prevScores: ScoreBreakdown,
  nextScores: ScoreBreakdown,
  nextBoard: BoardGrid
): {
  chainLinks: ChainLink[];
  activatedBees: Coord[];
  newlyPollinatedFarms: Coord[];
  newlyWateredFarms: Coord[];
  newlySuppliedHouses: Coord[];
} {
  const origin: Coord = { row: move.row, col: move.col };
  const chainLinks: ChainLink[] = [];

  const activatedBees = nextScores.activeBees.filter(
    (b) => !isCoordInList(b, prevScores.activeBees)
  );
  const newlyPollinatedFarms = nextScores.pollinatedFarms.filter(
    (f) => !isCoordInList(f, prevScores.pollinatedFarms)
  );
  const newlyWateredFarms = nextScores.wateredFarms.filter(
    (f) => !isCoordInList(f, prevScores.wateredFarms)
  );
  const newlySuppliedHouses = nextScores.suppliedHouses.filter(
    (h) => !isCoordInList(h, prevScores.suppliedHouses)
  );

  if (move.action === 'ADD_FLOWERS') {
    for (const bee of activatedBees) {
      if (isAdjacent(origin, bee)) {
        chainLinks.push({ from: origin, to: bee, kind: 'flower-to-bee' });
      }
      for (const farm of newlyPollinatedFarms) {
        if (manhattanDistance(bee, farm) <= 2) {
          chainLinks.push({ from: bee, to: farm, kind: 'bee-to-farm' });
        }
      }
    }
  }

  if (move.action === 'RESTORE_RIVER' || move.action === 'BUILD_RESERVOIR') {
    for (const farm of newlyWateredFarms) {
      if (isAdjacent(origin, farm)) {
        chainLinks.push({ from: origin, to: farm, kind: 'water-to-farm' });
      }
    }
    for (const house of newlySuppliedHouses) {
      if (isAdjacent(origin, house)) {
        chainLinks.push({ from: origin, to: house, kind: 'water-to-house' });
      }
    }
  }

  if (move.action === 'RESTORE_FARMLAND') {
    if (isCoordInList(origin, nextScores.wateredFarms)) {
      // Find an adjacent water source feeding this new farm
      for (let r = 0; r < nextBoard.length; r++) {
        for (let c = 0; c < nextBoard[r].length; c++) {
          const tile = nextBoard[r][c];
          if ((tile === 'W' || tile === 'R') && isAdjacent({ row: r, col: c }, origin)) {
            chainLinks.push({
              from: { row: r, col: c },
              to: origin,
              kind: 'water-to-farm',
            });
          }
        }
      }
    }
    if (isCoordInList(origin, nextScores.pollinatedFarms)) {
      for (const bee of nextScores.activeBees) {
        if (manhattanDistance(bee, origin) <= 2) {
          chainLinks.push({ from: bee, to: origin, kind: 'bee-to-farm' });
        }
      }
    }
  }

  return {
    chainLinks,
    activatedBees,
    newlyPollinatedFarms,
    newlyWateredFarms,
    newlySuppliedHouses,
  };
}

export interface ApplyMoveResult {
  applied: boolean;
  error?: string;
  state: GameState;
  effect: MoveEffectSummary | null;
}

export function applyMove(
  state: GameState,
  action: ActionType,
  row: number,
  col: number
): ApplyMoveResult {
  if (state.moves.length >= state.maxMoves) {
    return {
      applied: false,
      error: 'No moves remaining.',
      state,
      effect: null,
    };
  }

  if (!isLegalMove(state.board, action, row, col, state.moves.length, state.maxMoves)) {
    return {
      applied: false,
      error: `Action ${action} is not allowed on tile (${row + 1}, ${col + 1}).`,
      state,
      effect: null,
    };
  }

  const rule = ACTION_RULES[action];
  const prevTile = state.board[row][col];
  const newTile = rule.resultingTile;

  const snapshot = {
    board: cloneBoard(state.board),
    moves: [...state.moves],
    scores: state.scores,
  };

  const nextBoard = cloneBoard(state.board);
  nextBoard[row][col] = newTile;

  const move: MoveAction = { action, row, col };
  const nextMoves = [...state.moves, move];
  const nextScores = calculateScores(nextBoard, state.targets, state.modifier);

  const linkData = buildChainLinks(move, state.scores, nextScores, nextBoard);

  const effect: MoveEffectSummary = {
    move,
    prevTile,
    newTile,
    foodDelta: nextScores.food - state.scores.food,
    waterDelta: nextScores.water - state.scores.water,
    biodiversityDelta: nextScores.biodiversity - state.scores.biodiversity,
    overallDelta: nextScores.overall - state.scores.overall,
    ...linkData,
  };

  const nextState: GameState = {
    ...state,
    board: nextBoard,
    moves: nextMoves,
    history: [...state.history, snapshot],
    scores: nextScores,
    lastEffect: effect,
  };

  return {
    applied: true,
    state: nextState,
    effect,
  };
}

export function undoMove(state: GameState): GameState {
  if (state.history.length === 0) return state;
  const prevSnapshot = state.history[state.history.length - 1];
  return {
    ...state,
    board: cloneBoard(prevSnapshot.board),
    moves: [...prevSnapshot.moves],
    history: state.history.slice(0, -1),
    scores: prevSnapshot.scores,
    lastEffect: null,
  };
}

export function resetGame(state: GameState): GameState {
  const scores = calculateScores(
    state.initialBoard,
    state.targets,
    state.modifier
  );
  return {
    ...state,
    board: cloneBoard(state.initialBoard),
    moves: [],
    history: [],
    scores,
    lastEffect: null,
  };
}

export interface ReplayValidationResult {
  valid: boolean;
  error?: string;
  finalBoard: BoardGrid;
  scores: ScoreBreakdown;
  movesUsed: number;
  appliedMoves: MoveAction[];
  effects: MoveEffectSummary[];
}

export function replayMoves(
  initialBoard: BoardGrid,
  targets: EnvironmentalTargets,
  modifier: EnvironmentalCondition,
  moves: readonly MoveAction[],
  maxMoves: number = MAX_MOVES
): ReplayValidationResult {
  if (!Array.isArray(moves)) {
    return {
      valid: false,
      error: 'Moves must be an array.',
      finalBoard: cloneBoard(initialBoard),
      scores: calculateScores(initialBoard, targets, modifier),
      movesUsed: 0,
      appliedMoves: [],
      effects: [],
    };
  }

  if (moves.length > maxMoves) {
    return {
      valid: false,
      error: `Submitted ${moves.length} moves, exceeding maximum of ${maxMoves}.`,
      finalBoard: cloneBoard(initialBoard),
      scores: calculateScores(initialBoard, targets, modifier),
      movesUsed: 0,
      appliedMoves: [],
      effects: [],
    };
  }

  let state = createGameState(
    {
      id: 'replay',
      board: initialBoard,
      targets,
      modifier,
    },
    maxMoves
  );

  const effects: MoveEffectSummary[] = [];
  for (let i = 0; i < moves.length; i++) {
    const m = moves[i];
    if (
      !m ||
      typeof m.action !== 'string' ||
      typeof m.row !== 'number' ||
      typeof m.col !== 'number'
    ) {
      return {
        valid: false,
        error: `Malformed move at index ${i}.`,
        finalBoard: state.board,
        scores: state.scores,
        movesUsed: i,
        appliedMoves: state.moves,
        effects,
      };
    }
    const res = applyMove(state, m.action, m.row, m.col);
    if (!res.applied) {
      return {
        valid: false,
        error: res.error ?? `Illegal move at index ${i}.`,
        finalBoard: state.board,
        scores: state.scores,
        movesUsed: i,
        appliedMoves: state.moves,
        effects,
      };
    }
    state = res.state;
    if (res.effect) effects.push(res.effect);
  }

  return {
    valid: true,
    finalBoard: state.board,
    scores: state.scores,
    movesUsed: state.moves.length,
    appliedMoves: state.moves,
    effects,
  };
}
