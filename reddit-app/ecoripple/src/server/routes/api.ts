import { Hono } from 'hono';
import { context, reddit, redis } from '@devvit/web/server';
import { DevvitRedisStorage } from '../devvitRedisStorage';
import { CommunityService } from '../game-services/community/communityService';
import { DailyChallengeService } from '../game-services/dailyReset/dailyChallengeService';
import { RankingService } from '../game-services/ranking/rankingService';
import {
  SubmissionError,
  SubmissionService,
} from '../game-services/validation/submissionService';
import type {
  LeaderboardResponse,
  PlayerIdentity,
} from '../game-shared/game/engine/apiTypes';
import type { EnvironmentalCondition, MoveAction } from '../game-shared/game/engine/types';

type UserPreferences = {
  language: 'en' | 'hi';
  soundEnabled: boolean;
  tutorialDone: boolean;
};

const DEFAULT_PREFERENCES: UserPreferences = {
  language: 'en',
  soundEnabled: false,
  tutorialDone: false,
};

function sanitizeDisplayName(raw: unknown): string {
  if (typeof raw !== 'string') return 'Nature Friend';
  const cleaned = raw
    .replace(/[\r\n\t<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 28);
  return cleaned.length >= 2 ? cleaned : 'Nature Friend';
}

const storage = new DevvitRedisStorage();
const rankingService = new RankingService(storage);
const communityService = new CommunityService(storage, rankingService, 1000);
const dailyChallengeService = new DailyChallengeService(
  storage,
  rankingService,
  communityService,
  {
    initialChallengeDate: '2026-12-06',
  }
);
const submissionService = new SubmissionService(
  storage,
  dailyChallengeService,
  rankingService,
  communityService
);

async function resolveDevvitPlayer(): Promise<PlayerIdentity | null> {
  const userId = context.userId;
  const username = await reddit.getCurrentUsername();
  if (!userId && !username) {
    return null;
  }
  const id = userId ?? `reddit_${username}`;
  const displayName = sanitizeDisplayName(username ?? `Keeper-${id.slice(-4)}`);
  return {
    id,
    displayName,
    source: 'devvit-adapter',
  };
}

export const api = new Hono();

api.onError((err, c) => {
  if (err instanceof SubmissionError) {
    return c.json(
      {
        error: err.message,
        code: err.code,
      },
      err.statusCode as 400 | 401 | 403 | 404 | 409 | 500
    );
  }
  console.error('Unhandled API error:', err);
  return c.json(
    {
      error: 'Internal server error.',
      code: 'INTERNAL_ERROR',
    },
    500
  );
});

api.get('/health', (c) => {
  return c.json({ ok: true, service: 'butterfly-effect-devvit-api' });
});

api.get('/init', async (c) => {
  const player = await resolveDevvitPlayer();
  return c.json({
    type: 'init',
    postId: context.postId ?? 'unknown-post',
    subredditName: context.subredditName ?? 'ecoripple',
    username: player?.displayName ?? 'anonymous',
    userId: player?.id ?? 'anonymous',
  });
});

api.get('/preferences/me', async (c) => {
  const player = await resolveDevvitPlayer();
  if (!player) {
    return c.json(DEFAULT_PREFERENCES);
  }
  const raw = await redis.get(`prefs:${player.id}`);
  if (!raw) {
    return c.json(DEFAULT_PREFERENCES);
  }
  try {
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return c.json({
      language: parsed.language === 'hi' ? 'hi' : 'en',
      soundEnabled: Boolean(parsed.soundEnabled),
      tutorialDone: Boolean(parsed.tutorialDone),
    });
  } catch {
    return c.json(DEFAULT_PREFERENCES);
  }
});

api.patch('/preferences/me', async (c) => {
  const player = await resolveDevvitPlayer();
  if (!player) {
    return c.json(DEFAULT_PREFERENCES);
  }
  const body = (await c.req.json().catch(() => ({}))) as Partial<UserPreferences>;
  const existingRaw = await redis.get(`prefs:${player.id}`);
  let current: UserPreferences = { ...DEFAULT_PREFERENCES };
  if (existingRaw) {
    try {
      const parsed = JSON.parse(existingRaw) as Partial<UserPreferences>;
      current = {
        language: parsed.language === 'hi' ? 'hi' : 'en',
        soundEnabled: Boolean(parsed.soundEnabled),
        tutorialDone: Boolean(parsed.tutorialDone),
      };
    } catch {
      // keep defaults
    }
  }

  const next: UserPreferences = {
    language:
      body.language === 'hi' || body.language === 'en'
        ? body.language
        : current.language,
    soundEnabled:
      typeof body.soundEnabled === 'boolean'
        ? body.soundEnabled
        : current.soundEnabled,
    tutorialDone:
      typeof body.tutorialDone === 'boolean'
        ? body.tutorialDone
        : current.tutorialDone,
  };

  await redis.set(`prefs:${player.id}`, JSON.stringify(next));
  return c.json(next);
});

api.get('/time', (c) => {
  return c.json(dailyChallengeService.getServerTimeInfo());
});

api.get('/challenge/today', async (c) => {
  const payload = await dailyChallengeService.ensureTodayChallenge();
  return c.json(payload);
});

api.post('/results/submit', async (c) => {
  const player = await resolveDevvitPlayer();
  if (!player) {
    throw new SubmissionError(
      401,
      'UNAUTHORIZED',
      'Reddit authentication is required to submit official results.'
    );
  }
  const body = (await c.req.json().catch(() => ({}))) as {
    moves?: MoveAction[];
    challengeDate?: string;
  };
  const result = await submissionService.submitOfficialResult(
    player,
    body.moves ?? [],
    typeof body.challengeDate === 'string' ? body.challengeDate : undefined
  );
  return c.json(result, 201);
});

api.get('/results/me', async (c) => {
  const player = await resolveDevvitPlayer();
  const { challenge } = await dailyChallengeService.ensureTodayChallenge();
  if (!player) {
    return c.json({ date: challenge.date, result: null });
  }
  const result = await rankingService.getPlayerResult(challenge.date, player.id);
  return c.json({ date: challenge.date, result });
});

api.get('/rank/me', async (c) => {
  const player = await resolveDevvitPlayer();
  const { challenge } = await dailyChallengeService.ensureTodayChallenge();
  if (!player) {
    return c.json({
      date: challenge.date,
      rank: null,
      totalPlayers: 0,
      percentile: null,
      entry: null,
    });
  }
  const rank = await rankingService.getPlayerRank(challenge.date, player.id);
  return c.json({ date: challenge.date, ...rank });
});

async function buildLeaderboardPayload(
  date: string,
  pageRaw: string | undefined,
  pageSizeRaw: string | undefined,
  playerId?: string
): Promise<LeaderboardResponse> {
  const { challenge: todayChallenge } =
    await dailyChallengeService.ensureTodayChallenge();
  const targetChallenge =
    date === todayChallenge.date
      ? todayChallenge
      : await dailyChallengeService.getChallengeByDate(date);

  const allEntries = await rankingService.getRankedEntries(date);
  const totalPlayers = allEntries.length;
  const successfulCompletions = allEntries.filter((e) => e.won).length;
  const pageSize = Math.max(1, Math.min(100, Number(pageSizeRaw ?? 20) || 20));
  const totalPages = Math.max(1, Math.ceil(totalPlayers / pageSize));
  const page = Math.max(1, Math.min(totalPages, Number(pageRaw ?? 1) || 1));
  const startIdx = (page - 1) * pageSize;
  const entries = allEntries.slice(startIdx, startIdx + pageSize);
  const personalEntry = playerId
    ? (allEntries.find((e) => e.playerId === playerId) ?? null)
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
}

api.get('/leaderboard/today', async (c) => {
  const player = await resolveDevvitPlayer();
  const { challenge } = await dailyChallengeService.ensureTodayChallenge();
  const payload = await buildLeaderboardPayload(
    challenge.date,
    c.req.query('page'),
    c.req.query('pageSize'),
    player?.id
  );
  return c.json(payload);
});

api.get('/leaderboard/:date', async (c) => {
  const date = c.req.param('date');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new SubmissionError(
      400,
      'INVALID_DATE',
      'Date must use YYYY-MM-DD format.'
    );
  }
  const player = await resolveDevvitPlayer();
  const payload = await buildLeaderboardPayload(
    date,
    c.req.query('page'),
    c.req.query('pageSize'),
    player?.id
  );
  return c.json(payload);
});

api.get('/statistics/me', async (c) => {
  const player = await resolveDevvitPlayer();
  if (!player) {
    throw new SubmissionError(
      401,
      'UNAUTHORIZED',
      'Reddit authentication is required.'
    );
  }
  const [profile, statistics, achievements] = await Promise.all([
    rankingService.getPlayerProfile(player),
    rankingService.getPlayerStatistics(player.id),
    rankingService.getPlayerAchievements(player.id),
  ]);
  return c.json({ player: profile, statistics, achievements });
});

api.patch('/players/me', async (c) => {
  const player = await resolveDevvitPlayer();
  if (!player) {
    throw new SubmissionError(
      401,
      'UNAUTHORIZED',
      'Reddit authentication is required.'
    );
  }
  const body = (await c.req.json().catch(() => ({}))) as {
    displayName?: string;
  };
  const nextName = sanitizeDisplayName(body.displayName ?? player.displayName);
  const updated = await rankingService.savePlayerProfile({
    ...player,
    displayName: nextName,
  });
  return c.json({ player: updated });
});

api.get('/achievements/me', async (c) => {
  const player = await resolveDevvitPlayer();
  if (!player) {
    return c.json({ achievements: [] });
  }
  const achievements = await rankingService.getPlayerAchievements(player.id);
  return c.json({ achievements });
});

api.get('/community/today', async (c) => {
  const player = await resolveDevvitPlayer();
  const { challenge } = await dailyChallengeService.ensureTodayChallenge();
  const [forest, votes] = await Promise.all([
    communityService.getOrCreateForest(challenge.date),
    communityService.getVotesSummary(challenge.date, player?.id),
  ]);
  return c.json({ forest, votes });
});

api.get('/community/forest', async (c) => {
  const { challenge } = await dailyChallengeService.ensureTodayChallenge();
  const forest = await communityService.getOrCreateForest(challenge.date);
  return c.json({ forest });
});

api.get('/community/votes', async (c) => {
  const player = await resolveDevvitPlayer();
  const { challenge } = await dailyChallengeService.ensureTodayChallenge();
  const votes = await communityService.getVotesSummary(
    challenge.date,
    player?.id
  );
  return c.json(votes);
});

api.post('/community/vote', async (c) => {
  const player = await resolveDevvitPlayer();
  if (!player) {
    throw new SubmissionError(
      401,
      'UNAUTHORIZED',
      'Reddit authentication is required to vote.'
    );
  }
  const { challenge } = await dailyChallengeService.ensureTodayChallenge();
  const body = (await c.req.json().catch(() => ({}))) as {
    condition?: EnvironmentalCondition;
  };
  const result = await communityService.submitVote(
    challenge.date,
    player.id,
    body.condition as EnvironmentalCondition
  );
  if (!result.accepted) {
    const status = result.reason?.includes('already voted') ? 409 : 400;
    return c.json(
      {
        error: result.reason,
        code: status === 409 ? 'DUPLICATE_VOTE' : 'INVALID_CONDITION',
        votes: result.summary,
      },
      status
    );
  }
  return c.json({ votes: result.summary }, 201);
});
