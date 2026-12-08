import type { DailyChallenge, MoveAction } from '../engine/types';
import { parseBoardRows } from '../rules/rules';

export interface SeededChallengeSpec {
  dayNumber: number;
  name: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  description: string;
  rows: readonly string[];
  targets: {
    food: number;
    water: number;
    biodiversity: number;
  };
  verifiedSolution: readonly MoveAction[];
}

export const TUTORIAL_SPEC = {
  id: 'tutorial',
  name: 'First Ecosystem',
  rows: ['GGGGG', 'GBGCG', 'GGGGG', 'GGGHG', 'GGGGG'],
  targets: {
    food: 26,
    water: 19,
    biodiversity: 20,
  },
  // 1-based: (2,3) Flowers, (3,4) Reservoir, (4,2) Tree
  solution: [
    { action: 'ADD_FLOWERS', row: 1, col: 2 },
    { action: 'BUILD_RESERVOIR', row: 2, col: 3 },
    { action: 'PLANT_TREE', row: 3, col: 1 },
  ] as readonly MoveAction[],
};

export const ORIGINAL_CHALLENGES: readonly SeededChallengeSpec[] = [
  {
    dayNumber: 1,
    name: 'Save the Village',
    difficulty: 'Easy',
    description:
      'Restore food production, water availability, and biodiversity around the lakeside village.',
    rows: ['TTHTG', 'GBFCH', 'WWGCG', 'GTHGT', 'TGGWG'],
    targets: { food: 46, water: 49, biodiversity: 56 },
    // Reservoir (3,3), Farmland (1,5), Tree (4,1)
    verifiedSolution: [
      { action: 'BUILD_RESERVOIR', row: 2, col: 2 },
      { action: 'RESTORE_FARMLAND', row: 0, col: 4 },
      { action: 'PLANT_TREE', row: 3, col: 0 },
    ],
  },
  {
    dayNumber: 2,
    name: 'Restore the Forest',
    difficulty: 'Medium',
    description:
      'Nurture woodland habitats and awaken local pollinators across dry clearings.',
    rows: ['TDGHT', 'DGBGD', 'GFCWG', 'HGGDG', 'DWTGD'],
    targets: { food: 26, water: 20, biodiversity: 50 },
    // Tree (1,2), Flowers (2,2), Tree (4,3)
    verifiedSolution: [
      { action: 'PLANT_TREE', row: 0, col: 1 },
      { action: 'ADD_FLOWERS', row: 1, col: 1 },
      { action: 'PLANT_TREE', row: 3, col: 2 },
    ],
  },
  {
    dayNumber: 3,
    name: 'Save the Drying Lake',
    difficulty: 'Medium',
    description:
      'Reconnect parched channels so water flows back to thirsty crops and cottages.',
    rows: ['HGDGH', 'GCDCG', 'WDDWG', 'GTBFG', 'GHTGG'],
    targets: { food: 36, water: 59, biodiversity: 26 },
    // River (3,3), River (2,3), Reservoir (1,2)
    verifiedSolution: [
      { action: 'RESTORE_RIVER', row: 2, col: 2 },
      { action: 'RESTORE_RIVER', row: 1, col: 2 },
      { action: 'BUILD_RESERVOIR', row: 0, col: 1 },
    ],
  },
  {
    dayNumber: 4,
    name: 'Bring Back the Pollinators',
    difficulty: 'Medium',
    description:
      'Link flower meadows with dormant beehives to spark widespread crop pollination.',
    rows: ['GCGTG', 'GBGCG', 'WTGWB', 'GCGDG', 'HTGCH'],
    targets: { food: 80, water: 30, biodiversity: 46 },
    // Flowers (2,3), River (4,4), Flowers (4,5)
    verifiedSolution: [
      { action: 'ADD_FLOWERS', row: 1, col: 2 },
      { action: 'RESTORE_RIVER', row: 3, col: 3 },
      { action: 'ADD_FLOWERS', row: 3, col: 4 },
    ],
  },
  {
    dayNumber: 5,
    name: 'Balance the Island',
    difficulty: 'Hard',
    description:
      'Harmonize fragile island farmland, coastal waters, and wild pollinators in three moves.',
    rows: ['WGGWW', 'GHCBG', 'GDTDG', 'GBCHG', 'WWGGW'],
    targets: { food: 36, water: 79, biodiversity: 34 },
    // Flowers (2,5), Reservoir (3,2), Flowers (4,1)
    verifiedSolution: [
      { action: 'ADD_FLOWERS', row: 1, col: 4 },
      { action: 'BUILD_RESERVOIR', row: 2, col: 1 },
      { action: 'ADD_FLOWERS', row: 3, col: 0 },
    ],
  },
  {
    dayNumber: 6,
    name: 'Grow Food with Limited Water',
    difficulty: 'Hard',
    description:
      'Maximize harvest yields by pairing strategic water sources with active pollination.',
    rows: ['TGHDG', 'GBCGG', 'WDGDG', 'GCGTH', 'GGTWG'],
    targets: { food: 52, water: 44, biodiversity: 32 },
    // Flowers (2,1), River (3,2), Reservoir (3,3)
    verifiedSolution: [
      { action: 'ADD_FLOWERS', row: 1, col: 0 },
      { action: 'RESTORE_RIVER', row: 2, col: 1 },
      { action: 'BUILD_RESERVOIR', row: 2, col: 2 },
    ],
  },
  {
    dayNumber: 7,
    name: 'A Self-Sustaining World',
    difficulty: 'Hard',
    description:
      'Weave rivers, blooms, and pollinators into a resilient self-sustaining miniature valley.',
    rows: ['TGHGG', 'GBCDG', 'WDGCG', 'GTHBG', 'GGGWG'],
    targets: { food: 36, water: 30, biodiversity: 40 },
    // Flowers (2,1), River (3,2), Flowers (4,5)
    verifiedSolution: [
      { action: 'ADD_FLOWERS', row: 1, col: 0 },
      { action: 'RESTORE_RIVER', row: 2, col: 1 },
      { action: 'ADD_FLOWERS', row: 3, col: 4 },
    ],
  },
];

export function buildChallengeFromSpec(
  spec: SeededChallengeSpec,
  date: string,
  modifier: DailyChallenge['modifier'] = 'CLEAR_SKIES',
  startTime: string = '',
  endTime: string = ''
): DailyChallenge {
  return {
    id: date,
    dayNumber: spec.dayNumber,
    date,
    name: spec.name,
    difficulty: spec.difficulty,
    description: spec.description,
    board: parseBoardRows(spec.rows),
    targets: { ...spec.targets },
    modifier,
    startTime,
    endTime,
  };
}
