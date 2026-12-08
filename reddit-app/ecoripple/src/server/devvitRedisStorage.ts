import { redis } from '@devvit/web/server';
import type { StorageProvider, ZMemberScore } from './game-shared/storage/StorageProvider';

const RESULTS_DATES_HASH = 'be:results:dates';
const RESULTS_KEY_REGEX = /^results:(\d{4}-\d{2}-\d{2})$/;

export class DevvitRedisStorage implements StorageProvider {
  private mutexChain: Promise<unknown> = Promise.resolve();

  private async trackResultsDateIfApplicable(key: string): Promise<void> {
    const match = RESULTS_KEY_REGEX.exec(key);
    if (match && match[1]) {
      await redis.hSet(RESULTS_DATES_HASH, { [match[1]]: '1' });
    }
  }

  async get(key: string): Promise<string | null> {
    const value = await redis.get(key);
    return value ?? null;
  }

  async set(key: string, value: string): Promise<void> {
    await this.trackResultsDateIfApplicable(key);
    await redis.set(key, value);
  }

  async setNX(key: string, value: string): Promise<boolean> {
    const result = await redis.set(key, value, { nx: true });
    if (result === 'OK') {
      await this.trackResultsDateIfApplicable(key);
      return true;
    }
    return false;
  }

  async del(key: string): Promise<void> {
    await redis.del(key);
  }

  async keys(prefix: string): Promise<string[]> {
    if (prefix === 'results:') {
      const dates = await redis.hGetAll(RESULTS_DATES_HASH);
      return Object.keys(dates).map((d) => `results:${d}`);
    }
    return [];
  }

  async hGet(key: string, field: string): Promise<string | null> {
    const value = await redis.hGet(key, field);
    return value ?? null;
  }

  async hSet(key: string, field: string, value: string): Promise<void> {
    await this.trackResultsDateIfApplicable(key);
    await redis.hSet(key, { [field]: value });
  }

  async hGetAll(key: string): Promise<Record<string, string>> {
    return await redis.hGetAll(key);
  }

  async hIncrBy(key: string, field: string, delta: number): Promise<number> {
    return await redis.hIncrBy(key, field, delta);
  }

  async zAdd(key: string, member: string, score: number): Promise<void> {
    await redis.zAdd(key, { member, score });
  }

  async zScore(key: string, member: string): Promise<number | null> {
    const score = await redis.zScore(key, member);
    return score ?? null;
  }

  async zRangeWithScores(
    key: string,
    start: number,
    stop: number,
    descending = false
  ): Promise<ZMemberScore[]> {
    const entries = await redis.zRange(key, start, stop, {
      by: 'rank',
      reverse: descending,
    });
    return entries.map((entry) => ({
      member: entry.member,
      score: entry.score,
    }));
  }

  async runAtomic<T>(operation: () => Promise<T> | T): Promise<T> {
    const next = this.mutexChain.then(() => operation());
    this.mutexChain = next.catch(() => undefined);
    return next;
  }
}
