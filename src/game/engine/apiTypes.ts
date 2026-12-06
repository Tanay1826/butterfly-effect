import type {
  DailyChallenge,
  EnvironmentalCondition,
  MoveAction,
} from './types';

export type AchievementId =
  | 'FIRST_FLUTTER'
  | 'GREEN_GUARDIAN'
  | 'POLLINATOR_PROTECTOR'
  | 'WATER_KEEPER'
  | 'NATURES_ALLY'
  | 'MASTER_OF_BALANCE'
  | 'ECOSYSTEM_RESTORER'
  | 'PERFECT_BUTTERFLY_EFFECT'
  | 'DAILY_CHAMPION'
  | 'GOLDEN_BUTTERFLY'
  | 'NATURES_ELITE'
  | 'TOP_TEN_GUARDIAN'
  | 'COMMUNITY_HERO';

export interface AchievementDefinition {
  id: AchievementId;
  name: string;
  description: string;
  tier: 'bronze' | 'silver' | 'gold';
}

export interface UnlockedAchievement {
  id: AchievementId;
  unlockedAt: string;
  challengeDate?: string;
}

export interface PlayerIdentity {
  id: string;
  displayName: string;
  source: 'local-session' | 'platform-simulated' | 'devvit-adapter';
}

export interface PlayerPreferences {
  language: 'en' | 'hi';
  soundEnabled: boolean;
  tutorialCompleted: boolean;
}

export interface PlayerStatistics {
  totalPlayed: number;
  totalSuccessful: number;
  winPercentage: number;
  currentStreak: number;
  bestStreak: number;
  averageScore: number;
  highestScore: number;
  bestFinalizedRank: number | null;
  firstPlaceFinishes: number;
  topThreeFinishes: number;
  topTenFinishes: number;
  totalTreesPlanted: number;
  totalFlowersPlanted: number;
  totalRiversRestored: number;
  totalReservoirsBuilt: number;
  totalFarmlandRestored: number;
  totalBeesActivated: number;
  totalEcosystemsRestored: number;
}

export interface OfficialResultRecord {
  resultId: string;
  playerId: string;
  displayName: string;
  challengeId: string;
  challengeDate: string;
  submittedMoves: MoveAction[];
  foodScore: number;
  waterScore: number;
  biodiversityScore: number;
  overallScore: number;
  movesUsed: number;
  targetsCompleted: number;
  won: boolean;
  submittedAt: string;
  submittedAtMs: number;
  finalizedRank: number | null;
}

export interface LeaderboardEntry extends OfficialResultRecord {
  rank: number;
}

export interface LeaderboardResponse {
  date: string;
  challengeName: string;
  difficulty: string;
  finalized: boolean;
  totalPlayers: number;
  successfulCompletions: number;
  page: number;
  pageSize: number;
  totalPages: number;
  entries: LeaderboardEntry[];
  personalEntry: LeaderboardEntry | null;
  availableDates: string[];
}

export interface CommunityForestState {
  challengeDate: string;
  goal: number;
  contributionsCount: number;
  progressPercent: number;
  completed: boolean;
  treesPlanted: number;
  flowersPlanted: number;
  riversRestored: number;
  reservoirsBuilt: number;
  farmlandRestored: number;
  successfulEcosystems: number;
}

export interface CommunityVotesSummary {
  challengeDate: string;
  totalVotes: number;
  counts: Record<EnvironmentalCondition, number>;
  percentages: Record<EnvironmentalCondition, number>;
  projectedWinner: EnvironmentalCondition;
  userVote: EnvironmentalCondition | null;
}

export interface ServerTimeInfo {
  serverTimeIso: string;
  serverTimeMs: number;
  istDate: string;
  nextResetIso: string;
  nextResetMs: number;
  msUntilReset: number;
}

export interface TodayChallengeResponse {
  challenge: DailyChallenge;
  serverTime: ServerTimeInfo;
}

export interface PersonalRankResponse {
  date: string;
  ranked: boolean;
  rank: number | null;
  totalPlayers: number;
  result: OfficialResultRecord | null;
}

export interface SubmitResultResponse {
  result: OfficialResultRecord;
  rank: number;
  totalPlayers: number;
  newlyUnlockedAchievements: UnlockedAchievement[];
  communityForest: CommunityForestState;
}
