export interface ZMemberScore {
  member: string;
  score: number;
}

export interface StorageProvider {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  setNX(key: string, value: string): Promise<boolean>;
  del(key: string): Promise<void>;
  keys(prefix: string): Promise<string[]>;

  hGet(key: string, field: string): Promise<string | null>;
  hSet(key: string, field: string, value: string): Promise<void>;
  hGetAll(key: string): Promise<Record<string, string>>;
  hIncrBy(key: string, field: string, delta: number): Promise<number>;

  zAdd(key: string, member: string, score: number): Promise<void>;
  zScore(key: string, member: string): Promise<number | null>;
  zRangeWithScores(
    key: string,
    start: number,
    stop: number,
    descending?: boolean
  ): Promise<ZMemberScore[]>;

  runAtomic<T>(operation: () => Promise<T> | T): Promise<T>;
}
