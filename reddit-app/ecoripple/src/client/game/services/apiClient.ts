import type {
  CommunityForestState,
  CommunityVotesSummary,
  LeaderboardResponse,
  PersonalRankResponse,
  PlayerIdentity,
  PlayerStatistics,
  ServerTimeInfo,
  SubmitResultResponse,
  TodayChallengeResponse,
  UnlockedAchievement,
  OfficialResultRecord,
} from '../game/engine/apiTypes';
import type { EnvironmentalCondition, MoveAction } from '../game/engine/types';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
  }
}

export class ApiClient {
  constructor(
    private readonly getIdentity: () => Promise<PlayerIdentity>,
    private readonly baseUrl: string = ''
  ) {}

  private async request<T>(
    path: string,
    init: RequestInit = {}
  ): Promise<T> {
    const identity = await this.getIdentity();
    const headers: Record<string, string> = {
      'content-type': 'application/json',
      'x-player-id': identity.id,
      'x-player-name': identity.displayName,
      'x-identity-source': identity.source,
      ...(init.headers as Record<string, string> | undefined),
    };

    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        headers,
      });
    } catch {
      throw new ApiError(
        0,
        'NETWORK_UNAVAILABLE',
        'Unable to reach the Butterfly Effect server. Please verify the backend is running.'
      );
    }

    let data: Record<string, unknown> = {};
    try {
      data = (await response.json()) as Record<string, unknown>;
    } catch {
      // Non-JSON error response
    }

    if (!response.ok) {
      throw new ApiError(
        response.status,
        String(data.code ?? 'API_ERROR'),
        String(data.error ?? `Request failed with status ${response.status}.`)
      );
    }

    return data as unknown as T;
  }

  getTime(): Promise<ServerTimeInfo> {
    return this.request<ServerTimeInfo>('/api/time');
  }

  getTodayChallenge(): Promise<TodayChallengeResponse> {
    return this.request<TodayChallengeResponse>('/api/challenge/today');
  }

  submitResult(
    moves: readonly MoveAction[],
    challengeDate: string
  ): Promise<SubmitResultResponse> {
    return this.request<SubmitResultResponse>('/api/results/submit', {
      method: 'POST',
      body: JSON.stringify({ moves, challengeDate }),
    });
  }

  getMyResult(): Promise<{ date: string; result: OfficialResultRecord | null }> {
    return this.request('/api/results/me');
  }

  getMyRank(): Promise<PersonalRankResponse> {
    return this.request<PersonalRankResponse>('/api/rank/me');
  }

  getTodayLeaderboard(
    page = 1,
    pageSize = 20
  ): Promise<LeaderboardResponse> {
    return this.request<LeaderboardResponse>(
      `/api/leaderboard/today?page=${page}&pageSize=${pageSize}`
    );
  }

  getLeaderboardByDate(
    date: string,
    page = 1,
    pageSize = 20
  ): Promise<LeaderboardResponse> {
    return this.request<LeaderboardResponse>(
      `/api/leaderboard/${date}?page=${page}&pageSize=${pageSize}`
    );
  }

  getMyStatistics(): Promise<{
    player: { id: string; displayName: string; source: string };
    statistics: PlayerStatistics;
    achievements: UnlockedAchievement[];
  }> {
    return this.request('/api/statistics/me');
  }

  updateMyName(displayName: string): Promise<{
    player: { id: string; displayName: string; source: string };
  }> {
    return this.request('/api/players/me', {
      method: 'PATCH',
      body: JSON.stringify({ displayName }),
    });
  }

  getCommunityToday(): Promise<{
    forest: CommunityForestState;
    votes: CommunityVotesSummary;
  }> {
    return this.request('/api/community/today');
  }

  submitVote(
    condition: EnvironmentalCondition
  ): Promise<{ votes: CommunityVotesSummary }> {
    return this.request('/api/community/vote', {
      method: 'POST',
      body: JSON.stringify({ condition }),
    });
  }
}
