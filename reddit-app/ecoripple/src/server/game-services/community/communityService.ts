import type {
  CommunityForestState,
  CommunityVotesSummary,
} from '../../game-shared/game/engine/apiTypes';
import type {
  EnvironmentalCondition,
  MoveAction,
} from '../../game-shared/game/engine/types';
import type { StorageProvider } from '../../game-shared/storage/StorageProvider';
import { RankingService } from '../ranking/rankingService';

export const VALID_CONDITIONS: readonly EnvironmentalCondition[] = [
  'CLEAR_SKIES',
  'GENTLE_RAIN',
  'WILDFLOWER_BLOOM',
];

const FOREST_KEYS = {
  forest: (date: string) => `forest:state:${date}`,
  contributors: (date: string) => `forest:contributors:${date}`,
  voteLock: (date: string, playerId: string) => `vote:${date}:${playerId}`,
  voteCounts: (date: string) => `votes:counts:${date}`,
};

export function resolveWinningCondition(
  counts: Record<EnvironmentalCondition, number>
): EnvironmentalCondition {
  // Tie-break priority: 1. CLEAR_SKIES, 2. GENTLE_RAIN, 3. WILDFLOWER_BLOOM
  let best: EnvironmentalCondition = 'CLEAR_SKIES';
  let bestCount = counts.CLEAR_SKIES ?? 0;

  if ((counts.GENTLE_RAIN ?? 0) > bestCount) {
    best = 'GENTLE_RAIN';
    bestCount = counts.GENTLE_RAIN ?? 0;
  }
  if ((counts.WILDFLOWER_BLOOM ?? 0) > bestCount) {
    best = 'WILDFLOWER_BLOOM';
    bestCount = counts.WILDFLOWER_BLOOM ?? 0;
  }

  return best;
}

export class CommunityService {
  constructor(
    private readonly storage: StorageProvider,
    private readonly rankingService: RankingService,
    private readonly defaultForestGoal: number = 1000
  ) {}

  async getOrCreateForest(
    date: string,
    previousDate?: string
  ): Promise<CommunityForestState> {
    const raw = await this.storage.get(FOREST_KEYS.forest(date));
    if (raw) {
      return JSON.parse(raw) as CommunityForestState;
    }

    let goal = this.defaultForestGoal;
    if (previousDate) {
      const prevRaw = await this.storage.get(FOREST_KEYS.forest(previousDate));
      if (prevRaw) {
        const prev = JSON.parse(prevRaw) as CommunityForestState;
        if (prev.contributionsCount >= prev.goal) {
          goal = Math.round((prev.contributionsCount * 1.2) / 50) * 50;
          if (goal <= prev.goal) goal = prev.goal + 100;
        }
      }
    }

    const initial: CommunityForestState = {
      challengeDate: date,
      goal,
      contributionsCount: 0,
      progressPercent: 0,
      completed: false,
      treesPlanted: 0,
      flowersPlanted: 0,
      riversRestored: 0,
      reservoirsBuilt: 0,
      farmlandRestored: 0,
      successfulEcosystems: 0,
    };

    await this.storage.setNX(
      FOREST_KEYS.forest(date),
      JSON.stringify(initial)
    );
    const saved = await this.storage.get(FOREST_KEYS.forest(date));
    return saved ? (JSON.parse(saved) as CommunityForestState) : initial;
  }

  async recordContribution(
    date: string,
    playerId: string,
    moves: readonly MoveAction[],
    won: boolean,
    timestampIso: string
  ): Promise<{ forest: CommunityForestState; unlockedCommunityHeroForPlayer: boolean }> {
    const forest = await this.getOrCreateForest(date);

    // Prevent duplicate contribution from the same player for the same day
    const alreadyContributed = await this.storage.hGet(
      FOREST_KEYS.contributors(date),
      playerId
    );
    if (alreadyContributed) {
      return { forest, unlockedCommunityHeroForPlayer: false };
    }

    await this.storage.hSet(FOREST_KEYS.contributors(date), playerId, '1');

    let trees = 0;
    let flowers = 0;
    let rivers = 0;
    let reservoirs = 0;
    let farmland = 0;

    for (const m of moves) {
      switch (m.action) {
        case 'PLANT_TREE':
          trees += 1;
          break;
        case 'ADD_FLOWERS':
          flowers += 1;
          break;
        case 'RESTORE_RIVER':
          rivers += 1;
          break;
        case 'BUILD_RESERVOIR':
          reservoirs += 1;
          break;
        case 'RESTORE_FARMLAND':
          farmland += 1;
          break;
      }
    }

    const contributionsCount = forest.contributionsCount + 1;
    const progressPercent = Math.min(
      100,
      Math.round((contributionsCount / forest.goal) * 1000) / 10
    );
    const completed = contributionsCount >= forest.goal;

    const updated: CommunityForestState = {
      ...forest,
      contributionsCount,
      progressPercent,
      completed,
      treesPlanted: forest.treesPlanted + trees,
      flowersPlanted: forest.flowersPlanted + flowers,
      riversRestored: forest.riversRestored + rivers,
      reservoirsBuilt: forest.reservoirsBuilt + reservoirs,
      farmlandRestored: forest.farmlandRestored + farmland,
      successfulEcosystems: forest.successfulEcosystems + (won ? 1 : 0),
    };

    await this.storage.set(FOREST_KEYS.forest(date), JSON.stringify(updated));

    let unlockedCommunityHeroForPlayer = false;
    if (completed) {
      const contributors = await this.storage.hGetAll(
        FOREST_KEYS.contributors(date)
      );
      for (const contributorId of Object.keys(contributors)) {
        const unlocked = await this.rankingService.unlockAchievement(
          contributorId,
          'COMMUNITY_HERO',
          timestampIso,
          date
        );
        if (contributorId === playerId && unlocked !== null) {
          unlockedCommunityHeroForPlayer = true;
        }
      }
    }

    return { forest: updated, unlockedCommunityHeroForPlayer };
  }

  async getVotesSummary(
    date: string,
    playerId?: string
  ): Promise<CommunityVotesSummary> {
    const raw = await this.storage.hGetAll(FOREST_KEYS.voteCounts(date));
    const counts: Record<EnvironmentalCondition, number> = {
      CLEAR_SKIES: Number(raw.CLEAR_SKIES ?? '0'),
      GENTLE_RAIN: Number(raw.GENTLE_RAIN ?? '0'),
      WILDFLOWER_BLOOM: Number(raw.WILDFLOWER_BLOOM ?? '0'),
    };

    const totalVotes =
      counts.CLEAR_SKIES + counts.GENTLE_RAIN + counts.WILDFLOWER_BLOOM;

    const pct = (n: number) =>
      totalVotes === 0 ? 0 : Math.round((n / totalVotes) * 1000) / 10;

    const percentages: Record<EnvironmentalCondition, number> = {
      CLEAR_SKIES: pct(counts.CLEAR_SKIES),
      GENTLE_RAIN: pct(counts.GENTLE_RAIN),
      WILDFLOWER_BLOOM: pct(counts.WILDFLOWER_BLOOM),
    };

    let userVote: EnvironmentalCondition | null = null;
    if (playerId) {
      const v = await this.storage.get(FOREST_KEYS.voteLock(date, playerId));
      if (v && VALID_CONDITIONS.includes(v as EnvironmentalCondition)) {
        userVote = v as EnvironmentalCondition;
      }
    }

    return {
      challengeDate: date,
      totalVotes,
      counts,
      percentages,
      projectedWinner: resolveWinningCondition(counts),
      userVote,
    };
  }

  async submitVote(
    date: string,
    playerId: string,
    condition: EnvironmentalCondition
  ): Promise<{ accepted: boolean; reason?: string; summary: CommunityVotesSummary }> {
    if (!VALID_CONDITIONS.includes(condition)) {
      const summary = await this.getVotesSummary(date, playerId);
      return { accepted: false, reason: 'Invalid environmental condition.', summary };
    }

    return this.storage.runAtomic(async () => {
      const acquired = await this.storage.setNX(
        FOREST_KEYS.voteLock(date, playerId),
        condition
      );
      if (!acquired) {
        const summary = await this.getVotesSummary(date, playerId);
        return {
          accepted: false,
          reason: 'You have already voted for tomorrow’s weather condition today.',
          summary,
        };
      }

      await this.storage.hIncrBy(FOREST_KEYS.voteCounts(date), condition, 1);
      const summary = await this.getVotesSummary(date, playerId);
      return { accepted: true, summary };
    });
  }
}
