import type {
  DailyChallenge,
  EnvironmentalCondition,
} from '../../game-shared/game/engine/types';
import type { ServerTimeInfo } from '../../game-shared/game/engine/apiTypes';
import {
  DEFAULT_INITIAL_CHALLENGE_DATE,
  addDaysToDate,
  generateDailyChallenge,
  getISTDateString,
  getISTDayWindow,
} from '../../game-shared/game/challenges/generator';
import { serializeBoard } from '../../game-shared/game/rules/rules';
import type { StorageProvider } from '../../game-shared/storage/StorageProvider';
import { CommunityService } from '../community/communityService';
import { RankingService } from '../ranking/rankingService';

const CHALLENGE_KEYS = {
  challenge: (date: string) => `challenge:${date}`,
};

export interface DailyChallengeServiceConfig {
  initialChallengeDate?: string;
  nowFn?: () => number;
}

export class DailyChallengeService {
  private readonly initialChallengeDate: string;
  private readonly nowFn: () => number;

  constructor(
    private readonly storage: StorageProvider,
    private readonly rankingService: RankingService,
    private readonly communityService: CommunityService,
    config: DailyChallengeServiceConfig = {}
  ) {
    this.initialChallengeDate =
      config.initialChallengeDate ?? DEFAULT_INITIAL_CHALLENGE_DATE;
    this.nowFn = config.nowFn ?? (() => Date.now());
  }

  getServerTimeInfo(): ServerTimeInfo {
    const nowMs = this.nowFn();
    const istDate = getISTDateString(nowMs);
    const window = getISTDayWindow(istDate);
    return {
      serverTimeIso: new Date(nowMs).toISOString(),
      serverTimeMs: nowMs,
      istDate,
      nextResetIso: window.endTime,
      nextResetMs: window.endMs,
      msUntilReset: Math.max(0, window.endMs - nowMs),
    };
  }

  async getChallengeByDate(date: string): Promise<DailyChallenge | null> {
    const raw = await this.storage.get(CHALLENGE_KEYS.challenge(date));
    return raw ? (JSON.parse(raw) as DailyChallenge) : null;
  }

  async ensureTodayChallenge(): Promise<{
    challenge: DailyChallenge;
    serverTime: ServerTimeInfo;
  }> {
    const serverTime = this.getServerTimeInfo();
    const today = serverTime.istDate;
    const yesterday = addDaysToDate(today, -1);

    const existing = await this.getChallengeByDate(today);
    if (existing) {
      // Also ensure forest exists and yesterday is finalized if yesterday had activity
      await this.finalizePreviousDayIfNeeded(yesterday, serverTime.serverTimeIso);
      await this.communityService.getOrCreateForest(today, yesterday);
      return { challenge: existing, serverTime };
    }

    const challenge = await this.storage.runAtomic(async () => {
      const rechecked = await this.getChallengeByDate(today);
      if (rechecked) return rechecked;

      // 1. Finalize yesterday's leaderboard & award ranking badges
      await this.finalizePreviousDayIfNeeded(yesterday, serverTime.serverTimeIso);

      // 2. Determine winning weather condition from yesterday's votes
      let modifier: EnvironmentalCondition = 'CLEAR_SKIES';
      if (today > this.initialChallengeDate) {
        const prevVotes = await this.communityService.getVotesSummary(yesterday);
        modifier = prevVotes.projectedWinner;
      }

      // 3. Collect recent board signatures (up to last 7 days) to avoid duplicates
      const recentSignatures = new Set<string>();
      for (let i = 1; i <= 7; i++) {
        const pastDate = addDaysToDate(today, -i);
        const pastChallenge = await this.getChallengeByDate(pastDate);
        if (pastChallenge) {
          recentSignatures.add(serializeBoard(pastChallenge.board).join('/'));
        }
      }

      // 4. Generate & persist today's authoritative challenge
      const generated = generateDailyChallenge(
        today,
        modifier,
        this.initialChallengeDate,
        recentSignatures
      );

      await this.storage.set(
        CHALLENGE_KEYS.challenge(today),
        JSON.stringify(generated)
      );

      // 5. Initialize today's Community Forest
      await this.communityService.getOrCreateForest(today, yesterday);

      return generated;
    });

    return { challenge, serverTime };
  }

  private async finalizePreviousDayIfNeeded(
    previousDate: string,
    finalizedAtIso: string
  ): Promise<void> {
    if (previousDate < this.initialChallengeDate) return;
    const finalized = await this.rankingService.isLeaderboardFinalized(previousDate);
    if (finalized) return;
    await this.rankingService.finalizeDayLeaderboard(previousDate, finalizedAtIso);
  }
}
