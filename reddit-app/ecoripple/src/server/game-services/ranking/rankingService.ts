import type {
  AchievementId,
  LeaderboardEntry,
  OfficialResultRecord,
  PlayerIdentity,
  PlayerStatistics,
  UnlockedAchievement,
} from '../../game-shared/game/engine/apiTypes';
import type { StorageProvider } from '../../game-shared/storage/StorageProvider';

export const KEYS = {
  result: (date: string, playerId: string) => `result:${date}:${playerId}`,
  dayResultsHash: (date: string) => `results:${date}`,
  leaderboardFinalized: (date: string) => `leaderboard:finalized:${date}`,
  playerStats: (playerId: string) => `player:stats:${playerId}`,
  playerProfile: (playerId: string) => `player:profile:${playerId}`,
  playerAchievements: (playerId: string) => `player:achievements:${playerId}`,
};

export function createEmptyStatistics(): PlayerStatistics {
  return {
    totalPlayed: 0,
    totalSuccessful: 0,
    winPercentage: 0,
    currentStreak: 0,
    bestStreak: 0,
    averageScore: 0,
    highestScore: 0,
    bestFinalizedRank: null,
    firstPlaceFinishes: 0,
    topThreeFinishes: 0,
    topTenFinishes: 0,
    totalTreesPlanted: 0,
    totalFlowersPlanted: 0,
    totalRiversRestored: 0,
    totalReservoirsBuilt: 0,
    totalFarmlandRestored: 0,
    totalBeesActivated: 0,
    totalEcosystemsRestored: 0,
  };
}

/**
 * Authoritative ranking comparator (Section 14):
 * 1. Mission completed (won): Descending
 * 2. Overall score: Descending
 * 3. Moves used: Ascending
 * 4. Server submission timestamp: Ascending
 * 5. Stable unique player identifier: Ascending
 */
export function compareOfficialResults(
  a: OfficialResultRecord,
  b: OfficialResultRecord
): number {
  if (a.won !== b.won) return a.won ? -1 : 1;
  if (a.overallScore !== b.overallScore) return b.overallScore - a.overallScore;
  if (a.movesUsed !== b.movesUsed) return a.movesUsed - b.movesUsed;
  if (a.submittedAtMs !== b.submittedAtMs) {
    return a.submittedAtMs - b.submittedAtMs;
  }
  return a.playerId.localeCompare(b.playerId);
}

export class RankingService {
  constructor(private readonly storage: StorageProvider) {}

  async getDayResults(date: string): Promise<OfficialResultRecord[]> {
    const rawMap = await this.storage.hGetAll(KEYS.dayResultsHash(date));
    const records: OfficialResultRecord[] = [];
    for (const json of Object.values(rawMap)) {
      records.push(JSON.parse(json) as OfficialResultRecord);
    }
    records.sort(compareOfficialResults);
    return records;
  }

  async getRankedEntries(date: string): Promise<LeaderboardEntry[]> {
    const sorted = await this.getDayResults(date);
    return sorted.map((rec, idx) => ({
      ...rec,
      rank: idx + 1,
    }));
  }

  async getPlayerResult(
    date: string,
    playerId: string
  ): Promise<OfficialResultRecord | null> {
    const raw = await this.storage.hGet(KEYS.dayResultsHash(date), playerId);
    return raw ? (JSON.parse(raw) as OfficialResultRecord) : null;
  }

  async getPlayerRank(
    date: string,
    playerId: string
  ): Promise<{
    ranked: boolean;
    rank: number | null;
    totalPlayers: number;
    result: OfficialResultRecord | null;
  }> {
    const entries = await this.getRankedEntries(date);
    const found = entries.find((e) => e.playerId === playerId) ?? null;
    return {
      ranked: found !== null,
      rank: found ? found.rank : null,
      totalPlayers: entries.length,
      result: found,
    };
  }

  async getPlayerStatistics(playerId: string): Promise<PlayerStatistics> {
    const raw = await this.storage.get(KEYS.playerStats(playerId));
    if (!raw) return createEmptyStatistics();
    return { ...createEmptyStatistics(), ...(JSON.parse(raw) as Partial<PlayerStatistics>) };
  }

  async getPlayerProfile(
    identity: PlayerIdentity
  ): Promise<{ id: string; displayName: string; source: string }> {
    const raw = await this.storage.get(KEYS.playerProfile(identity.id));
    if (raw) {
      return JSON.parse(raw) as { id: string; displayName: string; source: string };
    }
    return {
      id: identity.id,
      displayName: identity.displayName,
      source: identity.source,
    };
  }

  async savePlayerProfile(
    identity: PlayerIdentity
  ): Promise<{ id: string; displayName: string; source: string }> {
    const profile = {
      id: identity.id,
      displayName: identity.displayName,
      source: identity.source,
    };
    await this.storage.set(
      KEYS.playerProfile(identity.id),
      JSON.stringify(profile)
    );
    return profile;
  }

  async getPlayerAchievements(
    playerId: string
  ): Promise<UnlockedAchievement[]> {
    const raw = await this.storage.get(KEYS.playerAchievements(playerId));
    if (!raw) return [];
    return JSON.parse(raw) as UnlockedAchievement[];
  }

  async unlockAchievement(
    playerId: string,
    achievementId: AchievementId,
    timestampIso: string,
    challengeDate?: string
  ): Promise<UnlockedAchievement | null> {
    const existing = await this.getPlayerAchievements(playerId);
    if (existing.some((a) => a.id === achievementId)) {
      return null;
    }
    const unlocked: UnlockedAchievement = {
      id: achievementId,
      unlockedAt: timestampIso,
      challengeDate,
    };
    existing.push(unlocked);
    await this.storage.set(
      KEYS.playerAchievements(playerId),
      JSON.stringify(existing)
    );
    return unlocked;
  }

  async isLeaderboardFinalized(date: string): Promise<boolean> {
    const flag = await this.storage.get(KEYS.leaderboardFinalized(date));
    return flag === '1';
  }

  /**
   * Finalizes a closed day's leaderboard, freezes finalizedRank on each result,
   * updates finalized ranking statistics, and awards ranking achievements.
   * Safe and idempotent to call multiple times.
   */
  async finalizeDayLeaderboard(
    date: string,
    finalizedAtIso: string
  ): Promise<void> {
    const already = await this.isLeaderboardFinalized(date);
    if (already) return;

    const entries = await this.getRankedEntries(date);
    for (const entry of entries) {
      const updatedRecord: OfficialResultRecord = {
        ...entry,
        finalizedRank: entry.rank,
      };
      await this.storage.hSet(
        KEYS.dayResultsHash(date),
        entry.playerId,
        JSON.stringify(updatedRecord)
      );
      await this.storage.set(
        KEYS.result(date, entry.playerId),
        JSON.stringify(updatedRecord)
      );

      const stats = await this.getPlayerStatistics(entry.playerId);
      if (
        stats.bestFinalizedRank === null ||
        entry.rank < stats.bestFinalizedRank
      ) {
        stats.bestFinalizedRank = entry.rank;
      }
      if (entry.rank === 1) {
        stats.firstPlaceFinishes += 1;
        await this.unlockAchievement(
          entry.playerId,
          'DAILY_CHAMPION',
          finalizedAtIso,
          date
        );
        if (stats.firstPlaceFinishes >= 3) {
          await this.unlockAchievement(
            entry.playerId,
            'GOLDEN_BUTTERFLY',
            finalizedAtIso,
            date
          );
        }
      }
      if (entry.rank <= 3) {
        stats.topThreeFinishes += 1;
        await this.unlockAchievement(
          entry.playerId,
          'NATURES_ELITE',
          finalizedAtIso,
          date
        );
      }
      if (entry.rank <= 10) {
        stats.topTenFinishes += 1;
        await this.unlockAchievement(
          entry.playerId,
          'TOP_TEN_GUARDIAN',
          finalizedAtIso,
          date
        );
      }
      await this.storage.set(
        KEYS.playerStats(entry.playerId),
        JSON.stringify(stats)
      );
    }

    await this.storage.set(KEYS.leaderboardFinalized(date), '1');
  }

  async getAvailableLeaderboardDates(currentDate: string): Promise<string[]> {
    const keys = await this.storage.keys('results:');
    const dates = new Set<string>([currentDate]);
    for (const key of keys) {
      const d = key.slice('results:'.length);
      if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
        dates.add(d);
      }
    }
    return Array.from(dates).sort((a, b) => b.localeCompare(a));
  }
}
