export type TileType = 'G' | 'T' | 'H' | 'B' | 'F' | 'C' | 'W' | 'D' | 'R';

export type ActionType =
  | 'PLANT_TREE'
  | 'ADD_FLOWERS'
  | 'RESTORE_RIVER'
  | 'BUILD_RESERVOIR'
  | 'RESTORE_FARMLAND';

export type EnvironmentalCondition =
  | 'CLEAR_SKIES'
  | 'GENTLE_RAIN'
  | 'WILDFLOWER_BLOOM';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type BoardGrid = TileType[][];

export interface Coord {
  row: number; // 0-indexed (0..4)
  col: number; // 0-indexed (0..4)
}

export interface MoveAction {
  action: ActionType;
  row: number; // 0-indexed (0..4)
  col: number; // 0-indexed (0..4)
}

export interface EnvironmentalTargets {
  food: number;
  water: number;
  biodiversity: number;
}

export interface DailyChallenge {
  id: string;
  dayNumber: number;
  date: string; // YYYY-MM-DD (IST)
  name: string;
  difficulty: Difficulty;
  description: string;
  board: BoardGrid;
  targets: EnvironmentalTargets;
  modifier: EnvironmentalCondition;
  startTime: string;
  endTime: string;
}

export type ChainLinkKind =
  | 'flower-to-bee'
  | 'bee-to-farm'
  | 'water-to-farm'
  | 'water-to-house'
  | 'tree-to-bio'
  | 'flower-to-bio'
  | 'water-to-supply';

export interface ChainLink {
  from: Coord;
  to: Coord;
  kind: ChainLinkKind;
}

export interface ScoreBreakdown {
  food: number;
  water: number;
  biodiversity: number;
  overall: number;
  activeBees: Coord[];
  wateredFarms: Coord[];
  pollinatedFarms: Coord[];
  suppliedHouses: Coord[];
  targetsMet: {
    food: boolean;
    water: boolean;
    biodiversity: boolean;
  };
  targetsCompletedCount: number;
  won: boolean;
}

export interface MoveEffectSummary {
  move: MoveAction;
  prevTile: TileType;
  newTile: TileType;
  foodDelta: number;
  waterDelta: number;
  biodiversityDelta: number;
  overallDelta: number;
  chainLinks: ChainLink[];
  activatedBees: Coord[];
  newlyPollinatedFarms: Coord[];
  newlyWateredFarms: Coord[];
  newlySuppliedHouses: Coord[];
}

export interface GameSnapshot {
  board: BoardGrid;
  moves: MoveAction[];
  scores: ScoreBreakdown;
}

export interface GameState {
  challengeId: string;
  initialBoard: BoardGrid;
  board: BoardGrid;
  targets: EnvironmentalTargets;
  modifier: EnvironmentalCondition;
  maxMoves: number;
  moves: MoveAction[];
  history: GameSnapshot[];
  scores: ScoreBreakdown;
  lastEffect: MoveEffectSummary | null;
}
