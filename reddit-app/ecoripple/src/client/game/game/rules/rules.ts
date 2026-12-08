import type { ActionType, BoardGrid, Coord, TileType } from '../engine/types';

export const BOARD_SIZE = 5;
export const MAX_MOVES = 3;

export const VALID_TILES: ReadonlySet<TileType> = new Set([
  'G',
  'T',
  'H',
  'B',
  'F',
  'C',
  'W',
  'D',
  'R',
]);

export interface ActionRule {
  action: ActionType;
  allowedTiles: ReadonlySet<TileType>;
  resultingTile: TileType;
}

export const ACTION_RULES: Record<ActionType, ActionRule> = {
  PLANT_TREE: {
    action: 'PLANT_TREE',
    allowedTiles: new Set<TileType>(['G', 'D']),
    resultingTile: 'T',
  },
  ADD_FLOWERS: {
    action: 'ADD_FLOWERS',
    allowedTiles: new Set<TileType>(['G', 'D']),
    resultingTile: 'F',
  },
  RESTORE_RIVER: {
    action: 'RESTORE_RIVER',
    allowedTiles: new Set<TileType>(['D']),
    resultingTile: 'W',
  },
  BUILD_RESERVOIR: {
    action: 'BUILD_RESERVOIR',
    allowedTiles: new Set<TileType>(['G', 'D']),
    resultingTile: 'R',
  },
  RESTORE_FARMLAND: {
    action: 'RESTORE_FARMLAND',
    allowedTiles: new Set<TileType>(['G', 'D']),
    resultingTile: 'C',
  },
};

export const ALL_ACTIONS: readonly ActionType[] = [
  'PLANT_TREE',
  'ADD_FLOWERS',
  'RESTORE_RIVER',
  'BUILD_RESERVOIR',
  'RESTORE_FARMLAND',
];

export function isWithinBoard(row: number, col: number): boolean {
  return (
    Number.isInteger(row) &&
    Number.isInteger(col) &&
    row >= 0 &&
    row < BOARD_SIZE &&
    col >= 0 &&
    col < BOARD_SIZE
  );
}

export function manhattanDistance(a: Coord, b: Coord): number {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

export function isAdjacent(a: Coord, b: Coord): boolean {
  return manhattanDistance(a, b) === 1;
}

export function isWaterSource(tile: TileType): boolean {
  return tile === 'W' || tile === 'R';
}

export function isLegalMove(
  board: BoardGrid,
  action: ActionType,
  row: number,
  col: number,
  movesUsed: number,
  maxMoves: number = MAX_MOVES
): boolean {
  if (movesUsed >= maxMoves) return false;
  if (!isWithinBoard(row, col)) return false;
  const rule = ACTION_RULES[action];
  if (!rule) return false;
  const currentTile = board[row]?.[col];
  if (!currentTile) return false;
  return rule.allowedTiles.has(currentTile);
}

export function getLegalCoordsForAction(
  board: BoardGrid,
  action: ActionType,
  movesUsed: number,
  maxMoves: number = MAX_MOVES
): Coord[] {
  if (movesUsed >= maxMoves) return [];
  const coords: Coord[] = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (isLegalMove(board, action, row, col, movesUsed, maxMoves)) {
        coords.push({ row, col });
      }
    }
  }
  return coords;
}

export function parseBoardRows(rows: readonly string[]): BoardGrid {
  if (rows.length !== BOARD_SIZE) {
    throw new Error(`Expected ${BOARD_SIZE} rows, got ${rows.length}`);
  }
  return rows.map((rowStr, rIdx) => {
    const chars = rowStr.trim().split('');
    if (chars.length !== BOARD_SIZE) {
      throw new Error(
        `Row ${rIdx} expected ${BOARD_SIZE} columns, got ${chars.length}`
      );
    }
    return chars.map((ch) => {
      const tile = ch as TileType;
      if (!VALID_TILES.has(tile)) {
        throw new Error(`Invalid tile symbol '${ch}' at row ${rIdx}`);
      }
      return tile;
    });
  });
}

export function serializeBoard(board: BoardGrid): string[] {
  return board.map((row) => row.join(''));
}

export function cloneBoard(board: BoardGrid): BoardGrid {
  return board.map((row) => [...row]);
}
