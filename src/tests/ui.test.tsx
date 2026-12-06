import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { ORIGINAL_CHALLENGES, buildChallengeFromSpec } from '../game/challenges/originalChallenges';
import { LocalPlatformAdapter } from '../platform/local/LocalPlatformAdapter';
import { buildShareableResultText } from '../screens/ResultModal';
import { CommunityForestDiorama } from '../community/CommunityForestDiorama';

function mockBackendFetch(options: { fail?: boolean } = {}) {
  const challenge = buildChallengeFromSpec(
    ORIGINAL_CHALLENGES[0],
    '2026-12-06',
    'CLEAR_SKIES',
    '2026-12-05T18:30:00.000Z',
    '2026-12-06T18:30:00.000Z'
  );

  let submittedResult: Record<string, unknown> | null = null;
  let userVote: string | null = null;

  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    if (options.fail) {
      throw new Error('Network error');
    }
    const url = typeof input === 'string' ? input : input.toString();

    const jsonResponse = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { 'content-type': 'application/json' },
      });

    if (url.endsWith('/api/time')) {
      return jsonResponse({
        serverTimeIso: '2026-12-06T12:00:00.000Z',
        serverTimeMs: Date.UTC(2026, 11, 6, 12, 0, 0),
        istDate: '2026-12-06',
        nextResetIso: '2026-12-06T18:30:00.000Z',
        nextResetMs: Date.UTC(2026, 11, 6, 18, 30, 0),
        msUntilReset: 6 * 3600 * 1000,
      });
    }

    if (url.endsWith('/api/challenge/today')) {
      return jsonResponse({
        challenge,
        serverTime: {
          serverTimeIso: '2026-12-06T12:00:00.000Z',
          serverTimeMs: Date.UTC(2026, 11, 6, 12, 0, 0),
          istDate: '2026-12-06',
          nextResetIso: '2026-12-06T18:30:00.000Z',
          nextResetMs: Date.UTC(2026, 11, 6, 18, 30, 0),
          msUntilReset: 6 * 3600 * 1000,
        },
      });
    }

    if (url.endsWith('/api/rank/me')) {
      return jsonResponse({
        date: '2026-12-06',
        ranked: Boolean(submittedResult),
        rank: submittedResult ? 1 : null,
        totalPlayers: submittedResult ? 1 : 0,
        result: submittedResult,
      });
    }

    if (url.endsWith('/api/community/today')) {
      return jsonResponse({
        forest: {
          challengeDate: '2026-12-06',
          goal: 1000,
          contributionsCount: submittedResult ? 1 : 0,
          progressPercent: submittedResult ? 0.1 : 0,
          completed: false,
          treesPlanted: submittedResult ? 1 : 0,
          flowersPlanted: 0,
          riversRestored: 0,
          reservoirsBuilt: submittedResult ? 1 : 0,
          farmlandRestored: submittedResult ? 1 : 0,
          successfulEcosystems: submittedResult ? 1 : 0,
        },
        votes: {
          challengeDate: '2026-12-06',
          totalVotes: userVote ? 1 : 0,
          counts: {
            CLEAR_SKIES: userVote === 'CLEAR_SKIES' ? 1 : 0,
            GENTLE_RAIN: userVote === 'GENTLE_RAIN' ? 1 : 0,
            WILDFLOWER_BLOOM: userVote === 'WILDFLOWER_BLOOM' ? 1 : 0,
          },
          percentages: {
            CLEAR_SKIES: userVote === 'CLEAR_SKIES' ? 100 : 0,
            GENTLE_RAIN: userVote === 'GENTLE_RAIN' ? 100 : 0,
            WILDFLOWER_BLOOM: userVote === 'WILDFLOWER_BLOOM' ? 100 : 0,
          },
          projectedWinner: userVote ?? 'CLEAR_SKIES',
          userVote,
        },
      });
    }

    if (url.endsWith('/api/statistics/me')) {
      return jsonResponse({
        player: { id: 'player_test', displayName: 'Keeper-TEST', source: 'platform-simulated' },
        statistics: {
          totalPlayed: submittedResult ? 1 : 0,
          totalSuccessful: submittedResult ? 1 : 0,
          winPercentage: submittedResult ? 100 : 0,
          currentStreak: submittedResult ? 1 : 0,
          bestStreak: submittedResult ? 1 : 0,
          averageScore: submittedResult ? 50 : 0,
          highestScore: submittedResult ? 50 : 0,
          bestFinalizedRank: null,
          firstPlaceFinishes: 0,
          topThreeFinishes: 0,
          topTenFinishes: 0,
          totalTreesPlanted: submittedResult ? 1 : 0,
          totalFlowersPlanted: 0,
          totalRiversRestored: 0,
          totalReservoirsBuilt: submittedResult ? 1 : 0,
          totalFarmlandRestored: submittedResult ? 1 : 0,
          totalBeesActivated: 0,
          totalEcosystemsRestored: submittedResult ? 1 : 0,
        },
        achievements: [],
      });
    }

    if (url.endsWith('/api/results/submit') && init?.method === 'POST') {
      submittedResult = {
        resultId: '2026-12-06:player_test',
        playerId: 'player_test',
        displayName: 'Keeper-TEST',
        challengeId: '2026-12-06',
        challengeDate: '2026-12-06',
        submittedMoves: [...ORIGINAL_CHALLENGES[0].verifiedSolution],
        foodScore: 46,
        waterScore: 49,
        biodiversityScore: 56,
        overallScore: 50,
        movesUsed: 3,
        targetsCompleted: 3,
        won: true,
        submittedAt: '2026-12-06T12:01:00.000Z',
        submittedAtMs: Date.UTC(2026, 11, 6, 12, 1, 0),
        finalizedRank: null,
      };
      return jsonResponse(
        {
          result: submittedResult,
          rank: 1,
          totalPlayers: 1,
          newlyUnlockedAchievements: [
            { id: 'FIRST_FLUTTER', unlockedAt: '2026-12-06T12:01:00.000Z', challengeDate: '2026-12-06' },
          ],
          communityForest: {
            challengeDate: '2026-12-06',
            goal: 1000,
            contributionsCount: 1,
            progressPercent: 0.1,
            completed: false,
            treesPlanted: 1,
            flowersPlanted: 0,
            riversRestored: 0,
            reservoirsBuilt: 1,
            farmlandRestored: 1,
            successfulEcosystems: 1,
          },
        },
        201
      );
    }

    if (url.includes('/api/leaderboard/')) {
      return jsonResponse({
        date: '2026-12-06',
        challengeName: 'Save the Village',
        difficulty: 'Easy',
        finalized: false,
        totalPlayers: submittedResult ? 1 : 0,
        successfulCompletions: submittedResult ? 1 : 0,
        page: 1,
        pageSize: 20,
        totalPages: 1,
        entries: submittedResult ? [{ ...submittedResult, rank: 1 }] : [],
        personalEntry: submittedResult ? { ...submittedResult, rank: 1 } : null,
        availableDates: ['2026-12-06'],
      });
    }

    if (url.endsWith('/api/community/vote') && init?.method === 'POST') {
      userVote = 'GENTLE_RAIN';
      return jsonResponse({
        votes: {
          challengeDate: '2026-12-06',
          totalVotes: 1,
          counts: { CLEAR_SKIES: 0, GENTLE_RAIN: 1, WILDFLOWER_BLOOM: 0 },
          percentages: { CLEAR_SKIES: 0, GENTLE_RAIN: 100, WILDFLOWER_BLOOM: 0 },
          projectedWinner: 'GENTLE_RAIN',
          userVote: 'GENTLE_RAIN',
        },
      }, 201);
    }

    return jsonResponse({}, 200);
  });
}

describe('Butterfly Effect UI, Tutorial, Bilingual Help, and Platform Modes', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/');
    vi.restoreAllMocks();
  });

  it('shows first-time welcome modal, runs full 5-step interactive tutorial, and enters daily challenge', async () => {
    mockBackendFetch();
    render(<App />);

    expect(await screen.findByText('Welcome to Butterfly Effect')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Start Tutorial' }));

    // Step 1
    expect(await screen.findByText('Understand Your World')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));

    // Step 2: Add Flowers at (2,3) -> 0-based (1,2)
    expect(await screen.findByText('Plant Flowers to Wake the Bees')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Add Flowers/i }));
    fireEvent.click(document.querySelector('[data-tile-coord="1-2"]')!);

    // Step 3: Build Reservoir at (3,4) -> 0-based (2,3)
    expect(await screen.findByText('Build a Reservoir')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Build Reservoir/i }));
    fireEvent.click(document.querySelector('[data-tile-coord="2-3"]')!);

    // Step 4: Plant Tree at (4,2) -> 0-based (3,1)
    expect(await screen.findByText('Plant a Tree')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Plant Tree/i }));
    fireEvent.click(document.querySelector('[data-tile-coord="3-1"]')!);

    // Step 5 Celebration
    expect(
      await screen.findByText('Wonderful! You have restored your first ecosystem.')
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: "Play Today's Challenge" }));

    expect(await screen.findByText('Save the Village')).toBeInTheDocument();
    expect(window.localStorage.getItem('butterfly_effect_tutorial_completed')).toBe('true');
  });

  it('opens bilingual How to Play panel from top-left and switches cleanly between English and Hindi', async () => {
    window.localStorage.setItem('butterfly_effect_tutorial_completed', 'true');
    mockBackendFetch();
    render(<App />);

    await screen.findByText('Save the Village');
    fireEvent.click(screen.getByRole('button', { name: /How to Play/i }));

    expect(await screen.findByText('How to Play Butterfly Effect')).toBeInTheDocument();
    expect(screen.getByText('What is Butterfly Effect?')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /हिंदी/i }));
    expect(screen.getByText('बटरफ्लाई इफेक्ट क्या है?')).toBeInTheDocument();
    expect(window.localStorage.getItem('butterfly_effect_lang')).toBe('hi');

    fireEvent.click(screen.getByRole('tab', { name: 'English' }));
    expect(screen.getByText('What is Butterfly Effect?')).toBeInTheDocument();
  });

  it('plays Day 1 solution, submits result, updates top-right rank card, opens leaderboard, and toggles sound', async () => {
    window.localStorage.setItem('butterfly_effect_tutorial_completed', 'true');
    mockBackendFetch();
    render(<App />);

    await screen.findByText('Save the Village');

    // Rank card initially Not Ranked Yet
    expect(screen.getByText('Not Ranked Yet')).toBeInTheDocument();

    // Sound muted by default -> toggle on
    const soundBtn = screen.getByRole('button', { name: 'Muted' });
    fireEvent.click(soundBtn);
    expect(screen.getByRole('button', { name: 'Sound On' })).toBeInTheDocument();

    // Execute Day 1 solution: Reservoir (2,2), Farmland (0,4), Tree (3,0)
    fireEvent.click(screen.getByRole('button', { name: /Build Reservoir/i }));
    fireEvent.click(document.querySelector('[data-tile-coord="2-2"]')!);

    fireEvent.click(screen.getByRole('button', { name: /Restore Farmland/i }));
    fireEvent.click(document.querySelector('[data-tile-coord="0-4"]')!);

    fireEvent.click(screen.getByRole('button', { name: /Plant Tree/i }));
    fireEvent.click(document.querySelector('[data-tile-coord="3-0"]')!);

    // Finish & Confirm
    fireEvent.click(screen.getByRole('button', { name: /Finish Challenge/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Submit Official Result' }));

    expect(await screen.findByText('You Made a Difference!')).toBeInTheDocument();
    expect(screen.getByText('#1')).toBeInTheDocument();

    // Spoiler-free share text must NOT contain solution coordinates like (3,3) or (1,5)
    const pre = document.querySelector('.share-card-preview')!;
    expect(pre.textContent).toContain('BUTTERFLY EFFECT #001');
    expect(pre.textContent).not.toContain('(3,3)');

    // Open Leaderboard from result screen
    fireEvent.click(screen.getAllByRole('button', { name: /View Leaderboard/i })[0]);
    expect(await screen.findByText('Daily Leaderboard')).toBeInTheDocument();
  });

  it('supports Compact Interactive Post mode and transitions to Full Game', async () => {
    window.localStorage.setItem('butterfly_effect_tutorial_completed', 'true');
    window.history.replaceState({}, '', '/?mode=compact');
    mockBackendFetch();
    render(<App />);

    expect(await screen.findByText(/Daily Interactive Post/i)).toBeInTheDocument();
    const playBtn = screen.getByRole('button', { name: /Play Game/i });
    fireEvent.click(playBtn);

    expect(await screen.findByRole('button', { name: /How to Play/i })).toBeInTheDocument();
  });

  it('displays truthful error state when backend is unavailable without fabricating rankings', async () => {
    window.localStorage.setItem('butterfly_effect_tutorial_completed', 'true');
    mockBackendFetch({ fail: true });
    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent(/Connection Error/i);
    expect(screen.getByText('Not Ranked Yet')).toBeInTheDocument();
  });

  it('renders Community Forest milestones and spoiler-free share card helper + local platform adapter', async () => {
    const { container, rerender } = render(
      <CommunityForestDiorama progressPercent={0} completed={false} />
    );
    expect(container.querySelector('svg')).toBeInTheDocument();
    rerender(<CommunityForestDiorama progressPercent={100} completed />);
    expect(container.querySelectorAll('.bf-flutter').length).toBe(1);

    const adapter = new LocalPlatformAdapter();
    const ctx = adapter.getCommunityContext();
    expect(ctx.isSimulated).toBe(true);
    expect(ctx.liveIntegrationVerified).toBe(false);

    const shareTxt = buildShareableResultText(
      buildChallengeFromSpec(ORIGINAL_CHALLENGES[0], '2026-12-06'),
      {
        resultId: 'r1',
        playerId: 'p1',
        displayName: 'Alpha',
        challengeId: '2026-12-06',
        challengeDate: '2026-12-06',
        submittedMoves: [...ORIGINAL_CHALLENGES[0].verifiedSolution],
        foodScore: 46,
        waterScore: 49,
        biodiversityScore: 56,
        overallScore: 50,
        movesUsed: 3,
        targetsCompleted: 3,
        won: true,
        submittedAt: '2026-12-06T10:00:00Z',
        submittedAtMs: 1,
        finalizedRank: null,
      },
      12
    );
    expect(shareTxt).toContain('Current Daily Rank: #12');
    expect(shareTxt).not.toContain('RESERVOIR');
  });
});
