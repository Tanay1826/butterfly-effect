import fs from 'node:fs/promises';
import path from 'node:path';
import type { StorageProvider, ZMemberScore } from '../../src/storage/StorageProvider';

interface SerializedStore {
  kv: Record<string, string>;
  hashes: Record<string, Record<string, string>>;
  zsets: Record<string, Record<string, number>>;
}

/**
 * Local development Redis-compatible StorageProvider backed by an atomic JSON file.
 * Uses an in-process mutex queue for atomic multi-step transactions and temp-file rename
 * for crash-safe persistence across server restarts.
 */
export class LocalRedisStorage implements StorageProvider {
  private kv = new Map<string, string>();
  private hashes = new Map<string, Map<string, string>>();
  private zsets = new Map<string, Map<string, number>>();
  private mutexChain: Promise<unknown> = Promise.resolve();
  private loaded = false;
  private readonly filePath: string | null;

  constructor(filePath: string | null = null) {
    this.filePath = filePath;
  }

  private async ensureLoaded(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    if (!this.filePath) return;

    try {
      const raw = await fs.readFile(this.filePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<SerializedStore>;
      if (parsed.kv) {
        for (const [k, v] of Object.entries(parsed.kv)) {
          this.kv.set(k, v);
        }
      }
      if (parsed.hashes) {
        for (const [k, fields] of Object.entries(parsed.hashes)) {
          this.hashes.set(k, new Map(Object.entries(fields)));
        }
      }
      if (parsed.zsets) {
        for (const [k, members] of Object.entries(parsed.zsets)) {
          this.zsets.set(k, new Map(Object.entries(members)));
        }
      }
    } catch (err: unknown) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (code !== 'ENOENT') {
        throw err;
      }
    }
  }

  private async persist(): Promise<void> {
    if (!this.filePath) return;
    const data: SerializedStore = {
      kv: Object.fromEntries(this.kv.entries()),
      hashes: Object.fromEntries(
        Array.from(this.hashes.entries()).map(([k, m]) => [
          k,
          Object.fromEntries(m.entries()),
        ])
      ),
      zsets: Object.fromEntries(
        Array.from(this.zsets.entries()).map(([k, m]) => [
          k,
          Object.fromEntries(m.entries()),
        ])
      ),
    };

    const dir = path.dirname(this.filePath);
    await fs.mkdir(dir, { recursive: true });
    const tmpPath = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf8');
    await fs.rename(tmpPath, this.filePath);
  }

  async get(key: string): Promise<string | null> {
    await this.ensureLoaded();
    return this.kv.get(key) ?? null;
  }

  async set(key: string, value: string): Promise<void> {
    await this.ensureLoaded();
    this.kv.set(key, value);
    await this.persist();
  }

  async setNX(key: string, value: string): Promise<boolean> {
    await this.ensureLoaded();
    if (this.kv.has(key)) return false;
    this.kv.set(key, value);
    await this.persist();
    return true;
  }

  async del(key: string): Promise<void> {
    await this.ensureLoaded();
    this.kv.delete(key);
    this.hashes.delete(key);
    this.zsets.delete(key);
    await this.persist();
  }

  async keys(prefix: string): Promise<string[]> {
    await this.ensureLoaded();
    const out = new Set<string>();
    for (const k of this.kv.keys()) {
      if (k.startsWith(prefix)) out.add(k);
    }
    for (const k of this.hashes.keys()) {
      if (k.startsWith(prefix)) out.add(k);
    }
    for (const k of this.zsets.keys()) {
      if (k.startsWith(prefix)) out.add(k);
    }
    return Array.from(out).sort();
  }

  async hGet(key: string, field: string): Promise<string | null> {
    await this.ensureLoaded();
    return this.hashes.get(key)?.get(field) ?? null;
  }

  async hSet(key: string, field: string, value: string): Promise<void> {
    await this.ensureLoaded();
    let map = this.hashes.get(key);
    if (!map) {
      map = new Map();
      this.hashes.set(key, map);
    }
    map.set(field, value);
    await this.persist();
  }

  async hGetAll(key: string): Promise<Record<string, string>> {
    await this.ensureLoaded();
    const map = this.hashes.get(key);
    return map ? Object.fromEntries(map.entries()) : {};
  }

  async hIncrBy(key: string, field: string, delta: number): Promise<number> {
    await this.ensureLoaded();
    let map = this.hashes.get(key);
    if (!map) {
      map = new Map();
      this.hashes.set(key, map);
    }
    const prev = Number(map.get(field) ?? '0');
    const next = prev + delta;
    map.set(field, String(next));
    await this.persist();
    return next;
  }

  async zAdd(key: string, member: string, score: number): Promise<void> {
    await this.ensureLoaded();
    let map = this.zsets.get(key);
    if (!map) {
      map = new Map();
      this.zsets.set(key, map);
    }
    map.set(member, score);
    await this.persist();
  }

  async zScore(key: string, member: string): Promise<number | null> {
    await this.ensureLoaded();
    return this.zsets.get(key)?.get(member) ?? null;
  }

  async zRangeWithScores(
    key: string,
    start: number,
    stop: number,
    descending: boolean = false
  ): Promise<ZMemberScore[]> {
    await this.ensureLoaded();
    const map = this.zsets.get(key);
    if (!map) return [];
    const arr: ZMemberScore[] = Array.from(map.entries()).map(
      ([member, score]) => ({ member, score })
    );
    arr.sort((a, b) => {
      if (a.score !== b.score) {
        return descending ? b.score - a.score : a.score - b.score;
      }
      return a.member.localeCompare(b.member);
    });
    const end = stop < 0 ? arr.length + stop + 1 : stop + 1;
    return arr.slice(start, end);
  }

  async runAtomic<T>(operation: () => Promise<T> | T): Promise<T> {
    const run = this.mutexChain.then(async () => {
      await this.ensureLoaded();
      return await operation();
    });
    // Keep chain alive even if an operation throws
    this.mutexChain = run.catch(() => undefined);
    return run;
  }
}
