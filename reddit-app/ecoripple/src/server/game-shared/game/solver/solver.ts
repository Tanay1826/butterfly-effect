import type {
  ActionType,
  BoardGrid,
  EnvironmentalCondition,
  EnvironmentalTargets,
  MoveAction,
  ScoreBreakdown,
} from '../engine/types';
import {
  ACTION_RULES,
  ALL_ACTIONS,
  BOARD_SIZE,
  MAX_MOVES,
  cloneBoard,
} from '../rules/rules';
import { calculateScores } from '../scoring/scoring';

export interface SolverResult {
  solvable: boolean;
  alreadySolved: boolean;
  minMoves: number | null;
  solution: MoveAction[] | null;
  bestScores: ScoreBreakdown;
}

/**
 * Exhaustive deterministic solver for 5x5 Butterfly Effect puzzles up to `maxMoves`.
 * Because every legal action targets G or D and produces a non-G/non-D tile,
 * actions on distinct tiles commute; sorting chosen cells by linear index avoids
 * permutation duplicates while checking 1-, 2-, and 3-move combinations.
 */
export function solvePuzzle(
  initialBoard: BoardGrid,
  targets: EnvironmentalTargets,
  modifier: EnvironmentalCondition = 'CLEAR_SKIES',
  maxMoves: number = MAX_MOVES
): SolverResult {
  const initialScores = calculateScores(initialBoard, targets, modifier);
  if (initialScores.won) {
    return {
      solvable: true,
      alreadySolved: true,
      minMoves: 0,
      solution: [],
      bestScores: initialScores,
    };
  }

  // Gather candidate cell + legal action pairs
  const cellActions: Array<{
    cellIdx: number;
    row: number;
    col: number;
    actions: ActionType[];
  }> = [];

  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const tile = initialBoard[row][col];
      const allowed = ALL_ACTIONS.filter((a) =>
        ACTION_RULES[a].allowedTiles.has(tile)
      );
      if (allowed.length > 0) {
        cellActions.push({
          cellIdx: row * BOARD_SIZE + col,
          row,
          col,
          actions: allowed,
        });
      }
    }
  }

  const workBoard = cloneBoard(initialBoard);
  let bestScores = initialScores;

  for (let targetDepth = 1; targetDepth <= maxMoves; targetDepth++) {
    const chosen: MoveAction[] = [];

    const search = (startIdx: number, depthRemaining: number): MoveAction[] | null => {
      if (depthRemaining === 0) {
        const scores = calculateScores(workBoard, targets, modifier);
        if (scores.overall > bestScores.overall && !bestScores.won) {
          bestScores = scores;
        }
        if (scores.won) {
          bestScores = scores;
          return [...chosen];
        }
        return null;
      }

      for (let i = startIdx; i <= cellActions.length - depthRemaining; i++) {
        const cell = cellActions[i];
        const origTile = workBoard[cell.row][cell.col];

        for (const action of cell.actions) {
          workBoard[cell.row][cell.col] = ACTION_RULES[action].resultingTile;
          chosen.push({ action, row: cell.row, col: cell.col });

          const found = search(i + 1, depthRemaining - 1);
          if (found) {
            workBoard[cell.row][cell.col] = origTile;
            chosen.pop();
            return found;
          }

          chosen.pop();
          workBoard[cell.row][cell.col] = origTile;
        }
      }
      return null;
    };

    const solution = search(0, targetDepth);
    if (solution) {
      return {
        solvable: true,
        alreadySolved: false,
        minMoves: targetDepth,
        solution,
        bestScores,
      };
    }
  }

  return {
    solvable: false,
    alreadySolved: false,
    minMoves: null,
    solution: null,
    bestScores,
  };
}
