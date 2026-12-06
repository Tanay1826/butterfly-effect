import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { createButterflyApp } from '../app';
import { LocalRedisStorage } from '../database/LocalRedisStorage';
import { ORIGINAL_CHALLENGES } from '../../src/game/challenges/originalChallenges';

async function startTestServer(options: {
  filePath?: string | null;
  initialTimeMs: number;
  defaultForestGoal?: number;
}) {
  let currentNowMs = options.initialTimeMs;
  const storage = new LocalRedisStorage(options.filePath ?? null);
  const { app, services } = createButterflyApp({
    storage,
    initialChallengeDate: '2026-12-06',
    defaultForestGoal: options.defaultForestGoal ?? 1000,
    nowFn: () => currentNowMs,
  });

  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = (server.address() as AddressInfo).port;
  const baseUrl = `http://127.0.0.1:${port}`;

  return {
    baseUrl,
    services,
    setNowMs: (ms: number) => {
      currentNowMs = ms;
    },
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}

async function apiJson(
  baseUrl: string,
  route: string,
  init: RequestInit & { playerId?: string; playerName?: string } = {}
) {
  const headers: Record<string, string> = {
    'content-type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  };
  if (init.playerId) headers['x-player-id'] = init.playerId;
  if (init.playerName) headers['x-player-name'] = init.playerName;

  const res = await fetch(`${baseUrl}${route}`, {
    ...init,
    headers,
  });
  const body = await res.json();
  return { status: res.status, body };
}

describe('Butterfly Effect Backend, Ranking, Midnight Reset & Community', () => {
  const cleanups: Array<() => Promise<void>> = [];

  afterEach(async () => {
    while (cleanups.length > 0) {
      const fn = cleanups.pop()!;
      await fn();
    }
  });

  it('validates moves server-side, enforces 1 submission/day, and ranks accurately with pagination', async () => {
    // 2026-12-06 14:00:00 IST
    const startMs = Date.UTC(2026, 11, 6, 8, 30, 0);
    const srv = await startTestServer({ initialTimeMs: startMs, defaultForestGoal: 5 });
    cleanups.push(srv.close);

    // 1. Illegal move rejected
    const bad = await apiJson(srv.baseUrl, '/api/results/submit', {
      method: 'POST',
      playerId: 'player-bad',
      body: JSON.stringify({
        challengeDate: '2026-12-06',
        moves: [{ action: 'RESTORE_RIVER', row: 0, col: 0 }], // T tile!
      }),
    });
    expect(bad.status).toBe(400);

    // 2. Over 3 moves rejected
    const tooMany = await apiJson(srv.baseUrl, '/api/results/submit', {
      method: 'POST',
      playerId: 'player-many',
      body: JSON.stringify({
        challengeDate: '2026-12-06',
        moves: [
          { action: 'PLANT_TREE', row: 2, col: 2 },
          { action: 'PLANT_TREE', row: 0, col: 4 },
          { action: 'PLANT_TREE', row: 3, col: 0 },
          { action: 'PLANT_TREE', row: 4, col: 1 },
        ],
      }),
    });
    expect(tooMany.status).toBe(400);

    // 3. Submit 4 players simultaneously with different outcomes & timestamps
    const day1Sol = ORIGINAL_CHALLENGES[0].verifiedSolution;

    // Player A: wins in 3 moves at t+1s
    srv.setNowMs(startMs + 1000);
    const resA = await apiJson(srv.baseUrl, '/api/results/submit', {
      method: 'POST',
      playerId: 'player-alpha',
      playerName: 'Alpha',
      body: JSON.stringify({ challengeDate: '2026-12-06', moves: day1Sol }),
    });
    expect(resA.status).toBe(201);
    expect(resA.body.result.won).toBe(true);
    expect(resA.body.result.overallScore).toBe(50); // round((46+49+56)/3)

    // Duplicate submission rejected
    const dupA = await apiJson(srv.baseUrl, '/api/results/submit', {
      method: 'POST',
      playerId: 'player-alpha',
      body: JSON.stringify({ challengeDate: '2026-12-06', moves: day1Sol }),
    });
    expect(dupA.status).toBe(409);

    // Player B: wins same score in 3 moves LATER at t+5s -> ranks behind Alpha
    srv.setNowMs(startMs + 5000);
    const resB = await apiJson(srv.baseUrl, '/api/results/submit', {
      method: 'POST',
      playerId: 'player-beta',
      playerName: 'Beta',
      body: JSON.stringify({ challengeDate: '2026-12-06', moves: day1Sol }),
    });
    expect(resB.status).toBe(201);

    // Player C: unsuccessful attempt with high score (e.g. 3 trees -> high bio, missing water/food)
    srv.setNowMs(startMs + 2000);
    const resC = await apiJson(srv.baseUrl, '/api/results/submit', {
      method: 'POST',
      playerId: 'player-gamma',
      playerName: 'Gamma',
      body: JSON.stringify({
        challengeDate: '2026-12-06',
        moves: [
          { action: 'BUILD_RESERVOIR', row: 2, col: 2 },
          { action: 'BUILD_RESERVOIR', row: 0, col: 4 },
          { action: 'BUILD_RESERVOIR', row: 3, col: 0 },
        ],
      }),
    });
    expect(resC.status).toBe(201);
    expect(resC.body.result.won).toBe(false);

    // Check leaderboard pagination (pageSize=1, page=1) while requesting as Gamma (rank 3)
    const lb = await apiJson(
      srv.baseUrl,
      '/api/leaderboard/today?page=1&pageSize=1',
      { playerId: 'player-gamma' }
    );
    expect(lb.status).toBe(200);
    expect(lb.body.totalPlayers).toBe(3);
    expect(lb.body.successfulCompletions).toBe(2);
    expect(lb.body.totalPages).toBe(3);
    expect(lb.body.entries.length).toBe(1);
    expect(lb.body.entries[0].playerId).toBe('player-alpha'); // Rank 1
    expect(lb.body.personalEntry.playerId).toBe('player-gamma');
    expect(lb.body.personalEntry.rank).toBe(3); // Winners rank above non-winners!
  });

  it('prevents concurrent duplicate submissions and handles simultaneous players cleanly', async () => {
    const startMs = Date.UTC(2026, 11, 6, 10, 0, 0);
    const srv = await startTestServer({ initialTimeMs: startMs, defaultForestGoal: 2 });
    cleanups.push(srv.close);
    const day1Sol = ORIGINAL_CHALLENGES[0].verifiedSolution;

    // Fire 2 simultaneous requests from SAME player -> only 1 succeeds
    const [r1, r2] = await Promise.all([
      apiJson(srv.baseUrl, '/api/results/submit', {
        method: 'POST',
        playerId: 'player-race',
        body: JSON.stringify({ challengeDate: '2026-12-06', moves: day1Sol }),
      }),
      apiJson(srv.baseUrl, '/api/results/submit', {
        method: 'POST',
        playerId: 'player-race',
        body: JSON.stringify({ challengeDate: '2026-12-06', moves: day1Sol }),
      }),
    ]);

    const statuses = [r1.status, r2.status].sort();
    expect(statuses).toEqual([201, 409]);

    // Second unique player completes Community Forest goal of 2 -> unlocks COMMUNITY_HERO
    const rOther = await apiJson(srv.baseUrl, '/api/results/submit', {
      method: 'POST',
      playerId: 'player-two',
      body: JSON.stringify({ challengeDate: '2026-12-06', moves: day1Sol }),
    });
    expect(rOther.status).toBe(201);
    expect(rOther.body.communityForest.completed).toBe(true);
    expect(rOther.body.communityForest.contributionsCount).toBe(2);

    const achRace = await apiJson(srv.baseUrl, '/api/achievements/me', {
      playerId: 'player-race',
    });
    expect(
      achRace.body.achievements.some((a: { id: string }) => a.id === 'COMMUNITY_HERO')
    ).toBe(true);
  });

  it('resets at 00:00 IST, finalizes ranks, applies winning weather vote, and preserves history across restarts', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'butterfly-test-'));
    const storeFile = path.join(tmpDir, 'store.json');
    cleanups.push(() => fs.rm(tmpDir, { recursive: true, force: true }));

    // 23:59:50 IST on Dec 6, 2026 (UTC 18:29:50)
    const beforeMidnight = Date.UTC(2026, 11, 6, 18, 29, 50);
    const srv1 = await startTestServer({ filePath: storeFile, initialTimeMs: beforeMidnight });

    const day1Sol = ORIGINAL_CHALLENGES[0].verifiedSolution;
    await apiJson(srv1.baseUrl, '/api/results/submit', {
      method: 'POST',
      playerId: 'player-champ',
      playerName: 'Champ',
      body: JSON.stringify({ challengeDate: '2026-12-06', moves: day1Sol }),
    });

    // Vote for GENTLE_RAIN (and test duplicate vote rejection)
    const vote1 = await apiJson(srv1.baseUrl, '/api/community/vote', {
      method: 'POST',
      playerId: 'player-champ',
      body: JSON.stringify({ condition: 'GENTLE_RAIN' }),
    });
    expect(vote1.status).toBe(201);

    const voteDup = await apiJson(srv1.baseUrl, '/api/community/vote', {
      method: 'POST',
      playerId: 'player-champ',
      body: JSON.stringify({ condition: 'WILDFLOWER_BLOOM' }),
    });
    expect(voteDup.status).toBe(409);

    // Ranking badge DAILY_CHAMPION must NOT be unlocked before midnight!
    const preAch = await apiJson(srv1.baseUrl, '/api/achievements/me', {
      playerId: 'player-champ',
    });
    expect(
      preAch.body.achievements.some((a: { id: string }) => a.id === 'DAILY_CHAMPION')
    ).toBe(false);

    // Advance past 00:00:00 IST -> Dec 7, 2026 (UTC 18:30:01)
    const afterMidnight = Date.UTC(2026, 11, 6, 18, 30, 1);
    srv1.setNowMs(afterMidnight);

    // Fetch today's challenge -> triggers Day 2 + Gentle Rain + finalizes Day 1
    const day2 = await apiJson(srv1.baseUrl, '/api/challenge/today');
    expect(day2.status).toBe(200);
    expect(day2.body.challenge.date).toBe('2026-12-07');
    expect(day2.body.challenge.dayNumber).toBe(2);
    expect(day2.body.challenge.modifier).toBe('GENTLE_RAIN');

    // Personal rank resets to Not Ranked Yet for Dec 7
    const rankDay2 = await apiJson(srv1.baseUrl, '/api/rank/me', {
      playerId: 'player-champ',
    });
    expect(rankDay2.body.ranked).toBe(false);

    // Expired submission for Dec 6 is rejected
    const expiredSubmit = await apiJson(srv1.baseUrl, '/api/results/submit', {
      method: 'POST',
      playerId: 'player-late',
      body: JSON.stringify({ challengeDate: '2026-12-06', moves: day1Sol }),
    });
    expect(expiredSubmit.status).toBe(409);
    expect(expiredSubmit.body.code).toBe('CHALLENGE_EXPIRED');

    // Finalized achievement DAILY_CHAMPION is now unlocked!
    const postAch = await apiJson(srv1.baseUrl, '/api/achievements/me', {
      playerId: 'player-champ',
    });
    expect(
      postAch.body.achievements.some((a: { id: string }) => a.id === 'DAILY_CHAMPION')
    ).toBe(true);

    // Shut down server 1 and restart server 2 on same persistent file
    await srv1.close();
    const srv2 = await startTestServer({ filePath: storeFile, initialTimeMs: afterMidnight });
    cleanups.push(srv2.close);

    const histLb = await apiJson(srv2.baseUrl, '/api/leaderboard/2026-12-06');
    expect(histLb.status).toBe(200);
    expect(histLb.body.finalized).toBe(true);
    expect(histLb.body.entries[0].playerId).toBe('player-champ');
    expect(histLb.body.entries[0].finalizedRank).toBe(1);

    const persistedDay2 = await apiJson(srv2.baseUrl, '/api/challenge/today');
    expect(persistedDay2.body.challenge.modifier).toBe('GENTLE_RAIN');
  });
});
