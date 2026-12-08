import type {
  OfficialResultRecord,
  PlayerIdentity,
  SubmitResultResponse,
  UnlockedAchievement,
} from '../../game-shared/game/engine/apiTypes';
import type { MoveAction } from '../../game-shared/game/engine/types';
import { replayMoves } from '../../game-shared/game/engine/engine';
import type { StorageProvider } from '../../game-shared/storage/StorageProvider';
import { CommunityService } from '../community/communityService';
import { DailyChallengeService } from '../dailyReset/dailyChallengeService';
import { KEYS, RankingService } from '../ranking/rankingService';

export class SubmissionError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
  }
}

export class SubmissionService {
  constructor(
    private readonly storage: StorageProvider,
    private readonly dailyChallengeService: DailyChallengeService,
    private readonly rankingService: RankingService,
    private readonly communityService: CommunityService
  ) {}

  async submitOfficialResult(
    player: PlayerIdentity,
    moves: readonly MoveAction[],
    clientChallengeDate?: string
  ): Promise<SubmitResultResponse> {
    const { challenge, serverTime } =
      await this.dailyChallengeService.ensureTodayChallenge();

    if (clientChallengeDate && clientChallengeDate !== challenge.date) {
      throw new SubmissionError(
        409,
        'CHALLENGE_EXPIRED',
        `Challenge ${clientChallengeDate} has ended at 00:00 IST. Today's active challenge is ${challenge.date}.`
      );
    }

    const replay = replayMoves(
      challenge.board,
      challenge.targets,
      challenge.modifier,
      moves
    );

    if (!replay.valid) {
      throw new SubmissionError(
        400,
        'INVALID_MOVES',
        replay.error ?? 'Submitted moves are invalid.'
      );
    }

    return this.storage.runAtomic(async () => {
      const resultKey = KEYS.result(challenge.date, player.id);
      const placeholder = JSON.stringify({ pending: true });
      const lockAcquired = await this.storage.setNX(resultKey, placeholder);

      if (!lockAcquired) {
        throw new SubmissionError(
          409,
          'DUPLICATE_SUBMISSION',
          'You have already submitted an official result for today.'
        );
      }

      try {
        const record: OfficialResultRecord = {
          resultId: `${challenge.date}:${player.id}`,
          playerId: player.id,
          displayName: player.displayName,
          challengeId: challenge.id,
          challengeDate: challenge.date,
          submittedMoves: replay.appliedMoves,
          foodScore: replay.scores.food,
          waterScore: replay.scores.water,
          biodiversityScore: replay.scores.biodiversity,
          overallScore: replay.scores.overall,
          movesUsed: replay.movesUsed,
          targetsCompleted: replay.scores.targetsCompletedCount,
          won: replay.scores.won,
          submittedAt: serverTime.serverTimeIso,
          submittedAtMs: serverTime.serverTimeMs,
          finalizedRank: null,
        };

        await this.storage.set(resultKey, JSON.stringify(record));
        await this.storage.hSet(
          KEYS.dayResultsHash(challenge.date),
          player.id,
          JSON.stringify(record)
        );

        await this.rankingService.savePlayerProfile(player);

        // Update player lifetime statistics
        const stats = await this.rankingService.getPlayerStatistics(player.id);
        const prevPlayed = stats.totalPlayed;
        stats.totalPlayed += 1;

        if (record.won) {
          stats.totalSuccessful += 1;
          stats.currentStreak += 1;
          if (stats.currentStreak > stats.bestStreak) {
            stats.bestStreak = stats.currentStreak;
          }
          stats.totalEcosystemsRestored += 1;
        } else {
          stats.currentStreak = 0;
        }

        stats.winPercentage =
          Math.round((stats.totalSuccessful / stats.totalPlayed) * 1000) / 10;
        stats.averageScore =
          Math.round(
            ((stats.averageScore * prevPlayed + record.overallScore) /
              stats.totalPlayed) *
              10
          ) / 10;
        if (record.overallScore > stats.highestScore) {
          stats.highestScore = record.overallScore;
        }

        for (const m of replay.appliedMoves) {
          switch (m.action) {
            case 'PLANT_TREE':
              stats.totalTreesPlanted += 1;
              break;
            case 'ADD_FLOWERS':
              stats.totalFlowersPlanted += 1;
              break;
            case 'RESTORE_RIVER':
              stats.totalRiversRestored += 1;
              break;
            case 'BUILD_RESERVOIR':
              stats.totalReservoirsBuilt += 1;
              break;
            case 'RESTORE_FARMLAND':
              stats.totalFarmlandRestored += 1;
              break;
          }
        }

        for (const effect of replay.effects) {
          stats.totalBeesActivated += effect.activatedBees.length;
        }

        await this.storage.set(
          KEYS.playerStats(player.id),
          JSON.stringify(stats)
        );

        // Update Community Forest
        const {
          forest: communityForest,
          unlockedCommunityHeroForPlayer,
        } = await this.communityService.recordContribution(
          challenge.date,
          player.id,
          replay.appliedMoves,
          record.won,
          serverTime.serverTimeIso
        );

        // Check immediate achievements
        const newlyUnlockedAchievements: UnlockedAchievement[] = [];
        const tryUnlock = async (id: UnlockedAchievement['id']) => {
          const unlocked = await this.rankingService.unlockAchievement(
            player.id,
            id,
            serverTime.serverTimeIso,
            challenge.date
          );
          if (unlocked) newlyUnlockedAchievements.push(unlocked);
        };

        if (stats.totalPlayed >= 1) await tryUnlock('FIRST_FLUTTER');
        if (stats.totalTreesPlanted >= 10) await tryUnlock('GREEN_GUARDIAN');
        if (stats.totalBeesActivated >= 10)
          await tryUnlock('POLLINATOR_PROTECTOR');
        if (stats.totalRiversRestored >= 10) await tryUnlock('WATER_KEEPER');
        if (stats.totalSuccessful >= 7) await tryUnlock('NATURES_ALLY');
        if (record.won && record.movesUsed <= 2)
          await tryUnlock('MASTER_OF_BALANCE');
        if (record.won) await tryUnlock('ECOSYSTEM_RESTORER');
        if (record.overallScore === 100)
          await tryUnlock('PERFECT_BUTTERFLY_EFFECT');

        if (unlockedCommunityHeroForPlayer) {
          const allAchievements =
            await this.rankingService.getPlayerAchievements(player.id);
          const hero = allAchievements.find((a) => a.id === 'COMMUNITY_HERO');
          if (hero) newlyUnlockedAchievements.push(hero);
        }

        const rankInfo = await this.rankingService.getPlayerRank(
          challenge.date,
          player.id
        );

        return {
          result: record,
          rank: rankInfo.rank ?? 1,
          totalPlayers: rankInfo.totalPlayers,
          newlyUnlockedAchievements,
          communityForest,
        };
      } catch (err) {
        await this.storage.del(resultKey);
        throw err;
      }
    });
  }
}
