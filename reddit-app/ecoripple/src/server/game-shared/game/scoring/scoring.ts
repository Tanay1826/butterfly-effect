import type {
  BoardGrid,
  Coord,
  EnvironmentalCondition,
  EnvironmentalTargets,
  ScoreBreakdown,
} from '../engine/types';
import {
  BOARD_SIZE,
  isAdjacent,
  isWaterSource,
  manhattanDistance,
} from '../rules/rules';

export const SCORE_CONSTANTS = {
  FARMLAND_BASE: 10,
  FARMLAND_WATER_BONUS: 8,
  FARMLAND_GENTLE_RAIN_BONUS: 2,
  FARMLAND_POLLINATION_BONUS: 8,
  WATER_TILE_SCORE: 10,
  RESERVOIR_TILE_SCORE: 14,
  HOUSE_WATER_BONUS: 5,
  TREE_BIODIVERSITY: 6,
  FLOWER_BIODIVERSITY: 6,
  ACTIVE_BEE_BIODIVERSITY: 8,
  WILDFLOWER_BLOOM_BONUS: 2,
  MAX_METRIC_SCORE: 100,
} as const;

export function clampScore(value: number): number {
  return Math.max(0, Math.min(SCORE_CONSTANTS.MAX_METRIC_SCORE, value));
}

export function collectTileCoords(board: BoardGrid) {
  const trees: Coord[] = [];
  const flowers: Coord[] = [];
  const bees: Coord[] = [];
  const farms: Coord[] = [];
  const waters: Coord[] = [];
  const reservoirs: Coord[] = [];
  const houses: Coord[] = [];

  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const tile = board[row][col];
      const coord = { row, col };
      switch (tile) {
        case 'T':
          trees.push(coord);
          break;
        case 'F':
          flowers.push(coord);
          break;
        case 'B':
          bees.push(coord);
          break;
        case 'C':
          farms.push(coord);
          break;
        case 'W':
          waters.push(coord);
          break;
        case 'R':
          reservoirs.push(coord);
          break;
        case 'H':
          houses.push(coord);
          break;
        default:
          break;
      }
    }
  }

  return {
    trees,
    flowers,
    bees,
    farms,
    waters,
    reservoirs,
    houses,
    waterSources: [...waters, ...reservoirs],
  };
}

export function calculateScores(
  board: BoardGrid,
  targets: EnvironmentalTargets,
  modifier: EnvironmentalCondition = 'CLEAR_SKIES'
): ScoreBreakdown {
  const coords = collectTileCoords(board);

  // 1. Active bee habitats: adjacent (Manhattan distance 1) to >= 1 Flower
  const activeBees = coords.bees.filter((bee) =>
    coords.flowers.some((flower) => isAdjacent(bee, flower))
  );

  // 2. Watered & Pollinated farms (no duplicate bonuses)
  const wateredFarms: Coord[] = [];
  const pollinatedFarms: Coord[] = [];
  let foodRaw = 0;

  for (const farm of coords.farms) {
    let farmFood = SCORE_CONSTANTS.FARMLAND_BASE;

    const isWatered = coords.waterSources.some((src) => isAdjacent(farm, src));
    if (isWatered) {
      wateredFarms.push(farm);
      farmFood += SCORE_CONSTANTS.FARMLAND_WATER_BONUS;
      if (modifier === 'GENTLE_RAIN') {
        farmFood += SCORE_CONSTANTS.FARMLAND_GENTLE_RAIN_BONUS;
      }
    }

    const isPollinated = activeBees.some(
      (bee) => manhattanDistance(farm, bee) <= 2
    );
    if (isPollinated) {
      pollinatedFarms.push(farm);
      farmFood += SCORE_CONSTANTS.FARMLAND_POLLINATION_BONUS;
    }

    foodRaw += farmFood;
  }

  // 3. Water Supply
  const suppliedHouses: Coord[] = [];
  let waterRaw =
    coords.waters.length * SCORE_CONSTANTS.WATER_TILE_SCORE +
    coords.reservoirs.length * SCORE_CONSTANTS.RESERVOIR_TILE_SCORE;

  for (const house of coords.houses) {
    const hasWater = coords.waterSources.some((src) => isAdjacent(house, src));
    if (hasWater) {
      suppliedHouses.push(house);
      waterRaw += SCORE_CONSTANTS.HOUSE_WATER_BONUS;
    }
  }

  // 4. Biodiversity
  const beeBioBonus =
    SCORE_CONSTANTS.ACTIVE_BEE_BIODIVERSITY +
    (modifier === 'WILDFLOWER_BLOOM'
      ? SCORE_CONSTANTS.WILDFLOWER_BLOOM_BONUS
      : 0);

  const biodiversityRaw =
    coords.trees.length * SCORE_CONSTANTS.TREE_BIODIVERSITY +
    coords.flowers.length * SCORE_CONSTANTS.FLOWER_BIODIVERSITY +
    activeBees.length * beeBioBonus;

  const food = clampScore(foodRaw);
  const water = clampScore(waterRaw);
  const biodiversity = clampScore(biodiversityRaw);
  const overall = Math.round((food + water + biodiversity) / 3);

  const targetsMet = {
    food: food >= targets.food,
    water: water >= targets.water,
    biodiversity: biodiversity >= targets.biodiversity,
  };

  const targetsCompletedCount =
    (targetsMet.food ? 1 : 0) +
    (targetsMet.water ? 1 : 0) +
    (targetsMet.biodiversity ? 1 : 0);

  return {
    food,
    water,
    biodiversity,
    overall,
    activeBees,
    wateredFarms,
    pollinatedFarms,
    suppliedHouses,
    targetsMet,
    targetsCompletedCount,
    won: targetsCompletedCount === 3,
  };
}

export function isCoordInList(coord: Coord, list: readonly Coord[]): boolean {
  return list.some((c) => c.row === coord.row && c.col === coord.col);
}

export function hasAdjacentWaterSource(board: BoardGrid, coord: Coord): boolean {
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  for (const [dr, dc] of dirs) {
    const r = coord.row + dr;
    const c = coord.col + dc;
    if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE) {
      if (isWaterSource(board[r][c])) return true;
    }
  }
  return false;
}
