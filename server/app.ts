import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import type { EnvironmentalCondition } from '../src/game/engine/types';
import type { LeaderboardResponse } from '../src/game/engine/apiTypes';
import type { StorageProvider } from '../src/storage/StorageProvider';
import { CommunityService } from './community/communityService';
import { LocalRedisStorage } from './database/LocalRedisStorage';
import { DailyChallengeService } from './dailyReset/dailyChallengeService';
import {
  LocalIdentityProvider,
  type IdentityProvider,
  sanitizeDisplayName,
} from './identity/identityProvider';
import { RankingService } from './ranking/rankingService';
import { SubmissionError, SubmissionService } from './validation/submissionService';

export interface AppDependencies {
  storage?: StorageProvider;
  identityProvider?: IdentityProvider;
  initialChallengeDate?: string;
  defaultForestGoal?: number;
  nowFn?: () => number;
  serveStaticDir?: string | null;
}

export function createButterflyApp(deps: AppDependencies = {}) {
  const storage =
    deps.storage ??
    new LocalRedisStorage(
      process.env.LOCAL_STORE_PATH ??
        path.resolve(process.cwd(), 'server/data/butterfly-store.json')
    );

  const identityProvider = deps.identityProvider ?? new LocalIdentityProvider();
  const rankingService = new RankingService(storage);
  const communityService = new CommunityService(
    storage,
    rankingService,
    deps.defaultForestGoal ??
      Number(process.env.DEFAULT_COMMUNITY_FOREST_GOAL ?? 1000)
  );
  const dailyChallengeService = new DailyChallengeService(
    storage,
    rankingService,
    communityService,
    {
      initialChallengeDate:
        deps.initialChallengeDate ??
        process.env.INITIAL_CHALLENGE_DATE ??
        '2026-12-06',
      nowFn: deps.nowFn,
    }
  );
  const submissionService = new SubmissionService(
    storage,
    dailyChallengeService,
    rankingService,
    communityService
  );

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '64kb' }));

  const requirePlayer = (req: Request) => {
    const player = identityProvider.resolvePlayer(req);
    if (!player) {
      throw new SubmissionError(
        401,
        'UNAUTHORIZED',
        'Valid player identity header (x-player-id) is required.'
      );
    }
    return player;
  };

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'butterfly-effect-api' });
  });

  app.get('/api/time', (_req, res) => {
    res.json(dailyChallengeService.getServerTimeInfo());
  });

  app.get('/api/challenge/today', async (_req, res, next) => {
    try {
      const payload = await dailyChallengeService.ensureTodayChallenge();
      res.json(payload);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/results/submit', async (req, res, next) => {
    try {
      const player = requirePlayer(req);
      const { moves, challengeDate } = req.body ?? {};
      const result = await submissionService.submitOfficialResult(
        player,
        moves,
        typeof challengeDate === 'string' ? challengeDate : undefined
      );
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/results/me', async (req, res, next) => {
    try {
      const player = requirePlayer(req);
      const { challenge } = await dailyChallengeService.ensureTodayChallenge();
      const result = await rankingService.getPlayerResult(
        challenge.date,
        player.id
      );
      res.json({ date: challenge.date, result });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/rank/me', async (req, res, next) => {
    try {
      const player = requirePlayer(req);
      const { challenge } = await dailyChallengeService.ensureTodayChallenge();
      const rank = await rankingService.getPlayerRank(
        challenge.date,
        player.id
      );
      res.json({ date: challenge.date, ...rank });
    } catch (err) {
      next(err);
    }
  });

  const buildLeaderboardPayload = async (
    date: string,
    pageRaw: unknown,
    pageSizeRaw: unknown,
    playerId?: string
  ): Promise<LeaderboardResponse> => {
    const { challenge: todayChallenge } =
      await dailyChallengeService.ensureTodayChallenge();
    const targetChallenge =
      date === todayChallenge.date
        ? todayChallenge
        : await dailyChallengeService.getChallengeByDate(date);

    const allEntries = await rankingService.getRankedEntries(date);
    const totalPlayers = allEntries.length;
    const successfulCompletions = allEntries.filter((e) => e.won).length;
    const pageSize = Math.max(
      1,
      Math.min(100, Number(pageSizeRaw ?? 20) || 20)
    );
    const totalPages = Math.max(1, Math.ceil(totalPlayers / pageSize));
    const page = Math.max(1, Math.min(totalPages, Number(pageRaw ?? 1) || 1));
    const startIdx = (page - 1) * pageSize;
    const entries = allEntries.slice(startIdx, startIdx + pageSize);
    const personalEntry = playerId
      ? allEntries.find((e) => e.playerId === playerId) ?? null
      : null;

    const finalized = await rankingService.isLeaderboardFinalized(date);
    const availableDates = await rankingService.getAvailableLeaderboardDates(
      todayChallenge.date
    );

    return {
      date,
      challengeName: targetChallenge?.name ?? `Challenge ${date}`,
      difficulty: targetChallenge?.difficulty ?? 'Medium',
      finalized,
      totalPlayers,
      successfulCompletions,
      page,
      pageSize,
      totalPages,
      entries,
      personalEntry,
      availableDates,
    };
  };

  app.get('/api/leaderboard/today', async (req, res, next) => {
    try {
      const player = identityProvider.resolvePlayer(req);
      const { challenge } = await dailyChallengeService.ensureTodayChallenge();
      const payload = await buildLeaderboardPayload(
        challenge.date,
        req.query.page,
        req.query.pageSize,
        player?.id
      );
      res.json(payload);
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/leaderboard/:date', async (req, res, next) => {
    try {
      const date = req.params.date;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        throw new SubmissionError(
          400,
          'INVALID_DATE',
          'Date must use YYYY-MM-DD format.'
        );
      }
      const player = identityProvider.resolvePlayer(req);
      const payload = await buildLeaderboardPayload(
        date,
        req.query.page,
        req.query.pageSize,
        player?.id
      );
      res.json(payload);
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/statistics/me', async (req, res, next) => {
    try {
      const player = requirePlayer(req);
      const [profile, statistics, achievements] = await Promise.all([
        rankingService.getPlayerProfile(player),
        rankingService.getPlayerStatistics(player.id),
        rankingService.getPlayerAchievements(player.id),
      ]);
      res.json({ player: profile, statistics, achievements });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/players/me', async (req, res, next) => {
    try {
      const player = requirePlayer(req);
      const nextName = sanitizeDisplayName(
        req.body?.displayName ?? player.displayName
      );
      const updated = await rankingService.savePlayerProfile({
        ...player,
        displayName: nextName,
      });
      res.json({ player: updated });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/achievements/me', async (req, res, next) => {
    try {
      const player = requirePlayer(req);
      const achievements = await rankingService.getPlayerAchievements(
        player.id
      );
      res.json({ achievements });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/community/today', async (req, res, next) => {
    try {
      const player = identityProvider.resolvePlayer(req);
      const { challenge } = await dailyChallengeService.ensureTodayChallenge();
      const [forest, votes] = await Promise.all([
        communityService.getOrCreateForest(challenge.date),
        communityService.getVotesSummary(challenge.date, player?.id),
      ]);
      res.json({ forest, votes });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/community/forest', async (_req, res, next) => {
    try {
      const { challenge } = await dailyChallengeService.ensureTodayChallenge();
      const forest = await communityService.getOrCreateForest(challenge.date);
      res.json({ forest });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/community/votes', async (req, res, next) => {
    try {
      const player = identityProvider.resolvePlayer(req);
      const { challenge } = await dailyChallengeService.ensureTodayChallenge();
      const votes = await communityService.getVotesSummary(
        challenge.date,
        player?.id
      );
      res.json(votes);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/community/vote', async (req, res, next) => {
    try {
      const player = requirePlayer(req);
      const { challenge } = await dailyChallengeService.ensureTodayChallenge();
      const condition = req.body?.condition as EnvironmentalCondition;
      const result = await communityService.submitVote(
        challenge.date,
        player.id,
        condition
      );
      if (!result.accepted) {
        const status = result.reason?.includes('already voted') ? 409 : 400;
        res.status(status).json({
          error: result.reason,
          code: status === 409 ? 'DUPLICATE_VOTE' : 'INVALID_CONDITION',
          votes: result.summary,
        });
        return;
      }
      res.status(201).json({ votes: result.summary });
    } catch (err) {
      next(err);
    }
  });

  if (deps.serveStaticDir && fs.existsSync(deps.serveStaticDir)) {
    app.use(express.static(deps.serveStaticDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      res.sendFile(path.join(deps.serveStaticDir!, 'index.html'));
    });
  }

  app.use(
    (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
      if (err instanceof SubmissionError) {
        res.status(err.statusCode).json({
          error: err.message,
          code: err.code,
        });
        return;
      }
      console.error('Unhandled API error:', err);
      res.status(500).json({
        error: 'Internal server error.',
        code: 'INTERNAL_ERROR',
      });
    }
  );

  return {
    app,
    services: {
      storage,
      rankingService,
      communityService,
      dailyChallengeService,
      submissionService,
    },
  };
}
