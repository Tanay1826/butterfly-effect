import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { applyMove, createGameState, resetGame, undoMove } from './game/engine/engine';
import type {
  CommunityForestState,
  CommunityVotesSummary,
  OfficialResultRecord,
  PersonalRankResponse,
  PlayerIdentity,
  PlayerStatistics,
  ServerTimeInfo,
  UnlockedAchievement,
} from './game/engine/apiTypes';
import type {
  ActionType,
  DailyChallenge,
  EnvironmentalCondition,
  GameState,
} from './game/engine/types';
import { DevvitPlatformAdapter } from '../devvit/DevvitPlatformAdapter';
import type { PresentationMode } from './platform/interfaces/PlatformAdapter';
import { ApiClient } from './services/apiClient';
import { soundService } from './services/soundService';
import { TRANSLATIONS, type Language } from './localization/translations';
import { ButterflyEmblem } from './assets/ButterflyLogo';
import { ActionToolbar } from './components/ActionToolbar';
import { CompactPreviewCard } from './components/CompactPreviewCard';
import { GameBoard } from './components/GameBoard';
import { HowToPlayModal } from './components/HowToPlayModal';
import { ProgressIndicators } from './components/ProgressIndicators';
import { SettingsModal } from './components/SettingsModal';
import { StatsModal } from './components/StatsModal';
import { CommunityForestSection } from './community/CommunityForestSection';
import { CommunityVotingPanel } from './community/CommunityVotingPanel';
import { LeaderboardModal } from './leaderboard/LeaderboardModal';
import { ResultModal } from './screens/ResultModal';
import { TutorialExperience } from './tutorial/TutorialExperience';
import { WelcomeModal } from './tutorial/WelcomeModal';

interface UserPreferences {
  language: Language;
  soundEnabled: boolean;
  tutorialDone: boolean;
}

async function fetchDevvitPreferences(): Promise<UserPreferences | null> {
  try {
    const res = await fetch('/api/preferences/me');
    if (!res.ok) return null;
    return (await res.json()) as UserPreferences;
  } catch {
    return null;
  }
}

async function saveDevvitPreferences(patch: Partial<UserPreferences>): Promise<void> {
  try {
    await fetch('/api/preferences/me', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(patch),
    });
  } catch {
    // Keep UI responsive even if preference persistence fails transiently
  }
}

function formatHMS(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export function App() {
  const platform = useMemo(() => new DevvitPlatformAdapter(), []);
  const api = useMemo(
    () => new ApiClient(() => platform.getPlayerIdentity()),
    [platform]
  );

  // Preferences
  const [language, setLanguage] = useState<Language>('en');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    soundService.setEnabled(false);
    return false;
  });
  const [tutorialDone, setTutorialDone] = useState<boolean>(false);
  const [showWelcome, setShowWelcome] = useState<boolean>(false);
  const [inTutorial, setInTutorial] = useState(false);

  const [presentationMode, setPresentationMode] = useState<PresentationMode>(() =>
    platform.getInitialPresentationMode()
  );

  // Identity & Backend Data
  const [identity, setIdentity] = useState<PlayerIdentity | null>(null);
  const [challenge, setChallenge] = useState<DailyChallenge | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [selectedAction, setSelectedAction] = useState<ActionType | null>(null);
  const [isPracticeMode, setIsPracticeMode] = useState(false);

  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [nextResetMs, setNextResetMs] = useState<number | null>(null);
  const [countdownText, setCountdownText] = useState('--:--:--');

  const [rankInfo, setRankInfo] = useState<PersonalRankResponse | null>(null);
  const [officialResult, setOfficialResult] =
    useState<OfficialResultRecord | null>(null);
  const [newlyUnlocked, setNewlyUnlocked] = useState<UnlockedAchievement[]>([]);
  const [forest, setForest] = useState<CommunityForestState | null>(null);
  const [votes, setVotes] = useState<CommunityVotesSummary | null>(null);

  const [statsData, setStatsData] = useState<{
    statistics: PlayerStatistics;
    achievements: UnlockedAchievement[];
  } | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);

  const [loadingInitial, setLoadingInitial] = useState(true);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Modals
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showNewDayModal, setShowNewDayModal] = useState(false);

  const communitySectionRef = useRef<HTMLDivElement | null>(null);
  const activeChallengeDateRef = useRef<string | null>(null);
  const midnightTriggeredRef = useRef<boolean>(false);

  const t = TRANSLATIONS[language];
  const communityContext = useMemo(
    () => platform.getCommunityContext(),
    [platform]
  );

  useEffect(() => {
    let active = true;
    void fetchDevvitPreferences().then((prefs) => {
      if (!active) return;
      if (prefs) {
        setLanguage(prefs.language === 'hi' ? 'hi' : 'en');
        setSoundEnabled(Boolean(prefs.soundEnabled));
        soundService.setEnabled(Boolean(prefs.soundEnabled));
        const done = Boolean(prefs.tutorialDone);
        setTutorialDone(done);
        setShowWelcome(!done);
      } else {
        setShowWelcome(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleLanguageChange = (nextLang: Language) => {
    setLanguage(nextLang);
    void saveDevvitPreferences({ language: nextLang });
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundService.setEnabled(next);
    void saveDevvitPreferences({ soundEnabled: next });
    if (next) soundService.playSelect();
  };

  const syncServerClock = (serverTime: ServerTimeInfo) => {
    setServerOffsetMs(serverTime.serverTimeMs - Date.now());
    setNextResetMs(serverTime.nextResetMs);
    setCountdownText(formatHMS(serverTime.msUntilReset));
  };

  const loadAllDailyData = useCallback(
    async (options: { preserveInProgressBoard?: boolean } = {}) => {
      try {
        const id = await platform.getPlayerIdentity();
        setIdentity(id);

        const [todayPayload, rankPayload, communityPayload, statsPayload] =
          await Promise.all([
            api.getTodayChallenge(),
            api.getMyRank(),
            api.getCommunityToday(),
            api.getMyStatistics(),
          ]);

        const prevDate = activeChallengeDateRef.current;
        const newDate = todayPayload.challenge.date;

        syncServerClock(todayPayload.serverTime);
        setForest(communityPayload.forest);
        setVotes(communityPayload.votes);
        setRankInfo(rankPayload);
        setStatsData({
          statistics: statsPayload.statistics,
          achievements: statsPayload.achievements,
        });
        setBackendError(null);

        if (prevDate && prevDate !== newDate) {
          // Midnight rolled over while user was active!
          midnightTriggeredRef.current = false;
          if (!options.preserveInProgressBoard) {
            setShowNewDayModal(true);
            return;
          }
        }

        activeChallengeDateRef.current = newDate;
        setChallenge(todayPayload.challenge);
        setOfficialResult(rankPayload.result);

        if (!options.preserveInProgressBoard) {
          setGameState(createGameState(todayPayload.challenge));
          setSelectedAction(null);
          setIsPracticeMode(false);
        }
      } catch (err: unknown) {
        setBackendError(
          err instanceof Error
            ? err.message
            : 'Unable to connect to the Butterfly Effect backend.'
        );
      } finally {
        setLoadingInitial(false);
      }
    },
    [api, platform]
  );

  // Initial load
  useEffect(() => {
    void loadAllDailyData();
  }, [loadAllDailyData]);

  // Refresh live rank & community every 15s while visible + on browser focus
  const refreshLiveStatus = useCallback(async () => {
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
      return;
    }
    try {
      const [timeInfo, rankPayload, communityPayload] = await Promise.all([
        api.getTime(),
        api.getMyRank(),
        api.getCommunityToday(),
      ]);
      syncServerClock(timeInfo);
      setRankInfo(rankPayload);
      setForest(communityPayload.forest);
      setVotes(communityPayload.votes);

      if (
        activeChallengeDateRef.current &&
        timeInfo.istDate !== activeChallengeDateRef.current &&
        !isPracticeMode
      ) {
        setShowNewDayModal(true);
      }
    } catch {
      // Non-blocking background refresh
    }
  }, [api, isPracticeMode]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      void refreshLiveStatus();
    }, 15000);

    const onFocus = () => {
      void refreshLiveStatus();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [refreshLiveStatus]);

  // Server-synchronized 1s countdown ticker
  useEffect(() => {
    if (nextResetMs === null) return;
    const tick = () => {
      const serverNow = Date.now() + serverOffsetMs;
      const remaining = Math.max(0, nextResetMs - serverNow);
      setCountdownText(formatHMS(remaining));

      if (remaining === 0 && !midnightTriggeredRef.current) {
        midnightTriggeredRef.current = true;
        void loadAllDailyData({ preserveInProgressBoard: true });
        setShowNewDayModal(true);
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [nextResetMs, serverOffsetMs, loadAllDailyData]);

  // Game actions
  const handleSelectAction = (action: ActionType | null) => {
    soundService.playSelect();
    setSelectedAction(action);
  };

  const handleTileClick = (row: number, col: number) => {
    if (!gameState || !selectedAction) return;
    if (officialResult && !isPracticeMode) return;

    const result = applyMove(gameState, selectedAction, row, col);
    if (!result.applied) return;

    if (selectedAction === 'PLANT_TREE') soundService.playPlantTree();
    else if (selectedAction === 'ADD_FLOWERS') {
      soundService.playFlowerBloom();
      if (result.effect && result.effect.activatedBees.length > 0) {
        soundService.playBeeActivate();
      }
    } else if (
      selectedAction === 'RESTORE_RIVER' ||
      selectedAction === 'BUILD_RESERVOIR'
    ) {
      soundService.playWaterFlow();
    } else {
      soundService.playSelect();
    }

    if (result.state.scores.won) {
      soundService.playChallengeWin();
    }

    setGameState(result.state);
    setSelectedAction(null);
  };

  const handleUndo = () => {
    if (!gameState) return;
    soundService.playSelect();
    setGameState(undoMove(gameState));
    setSelectedAction(null);
  };

  const handleReset = () => {
    if (!gameState) return;
    soundService.playSelect();
    setGameState(resetGame(gameState));
    setSelectedAction(null);
  };

  const handleFinishChallenge = () => {
    if (!gameState) return;
    if (isPracticeMode) {
      setShowResultModal(false);
      return;
    }
    setSubmitError(null);
    setShowConfirmSubmit(true);
  };

  const handleConfirmOfficialSubmit = async () => {
    if (!gameState || !challenge) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const response = await api.submitResult(gameState.moves, challenge.date);
      setOfficialResult(response.result);
      setNewlyUnlocked(response.newlyUnlockedAchievements);
      setForest(response.communityForest);
      setRankInfo({
        date: challenge.date,
        ranked: true,
        rank: response.rank,
        totalPlayers: response.totalPlayers,
        result: response.result,
      });

      if (response.communityForest.completed) {
        soundService.playForestComplete();
      } else if (response.result.won) {
        soundService.playChallengeWin();
      }

      const freshStats = await api.getMyStatistics();
      setStatsData({
        statistics: freshStats.statistics,
        achievements: freshStats.achievements,
      });

      setShowConfirmSubmit(false);
      setShowResultModal(true);
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error ? err.message : 'Official submission failed.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVote = async (condition: EnvironmentalCondition) => {
    const res = await api.submitVote(condition);
    setVotes(res.votes);
  };

  const handleOpenStats = async () => {
    setShowStats(true);
    setStatsLoading(true);
    setStatsError(null);
    try {
      const fresh = await api.getMyStatistics();
      setStatsData({
        statistics: fresh.statistics,
        achievements: fresh.achievements,
      });
    } catch (err: unknown) {
      setStatsError(
        err instanceof Error ? err.message : 'Failed to load statistics.'
      );
    } finally {
      setStatsLoading(false);
    }
  };

  const handleSaveName = async (nextName: string) => {
    const updated = await platform.updateDisplayName(nextName);
    setIdentity(updated);
    await api.updateMyName(updated.displayName);
    await refreshLiveStatus();
  };

  const finishTutorial = () => {
    void saveDevvitPreferences({ tutorialDone: true });
    setTutorialDone(true);
    setShowWelcome(false);
    setInTutorial(false);
  };

  const startPracticeAgain = () => {
    if (!challenge) return;
    setIsPracticeMode(true);
    setGameState(createGameState(challenge));
    setSelectedAction(null);
  };

  const switchToTodaysNewChallenge = async () => {
    setShowNewDayModal(false);
    setIsPracticeMode(false);
    setOfficialResult(null);
    setNewlyUnlocked([]);
    await loadAllDailyData({ preserveInProgressBoard: false });
  };

  const continueYesterdayAsPractice = () => {
    setShowNewDayModal(false);
    setIsPracticeMode(true);
  };

  // Compact Interactive Post Mode
  if (presentationMode === 'compact' && challenge) {
    return (
      <div className={`app-shell ${language === 'hi' ? 'lang-hi' : ''}`}>
        <CompactPreviewCard
          challenge={challenge}
          forest={forest}
          countdownText={countdownText}
          communityName={communityContext.communityName}
          onPlayGame={() => setPresentationMode('full')}
          t={t}
        />
      </div>
    );
  }

  const movesRemaining = gameState
    ? gameState.maxMoves - gameState.moves.length
    : 3;

  return (
    <div className={`app-shell ${language === 'hi' ? 'lang-hi' : ''}`}>
      {/* Persistent Top Header: Top-left How to Play, Top-center Title, Top-right Daily Rank */}
      <header className="top-bar">
        <div className="top-bar-left">
          <button
            type="button"
            className="how-to-play-btn"
            onClick={() => setShowHowToPlay(true)}
            aria-label={t.howToPlayBtn}
          >
            <span className="info-circle" aria-hidden="true">i</span>
            <span>{t.howToPlayBtn}</span>
          </button>

          <nav className="utility-nav" aria-label="Game sections">
            <button
              type="button"
              className="utility-btn"
              onClick={handleOpenStats}
            >
              {t.statistics}
            </button>
            <button
              type="button"
              className="utility-btn"
              onClick={() =>
                communitySectionRef.current?.scrollIntoView({
                  behavior: 'smooth',
                })
              }
            >
              {t.communityForest}
            </button>
            <button
              type="button"
              className="utility-btn"
              onClick={handleToggleSound}
              aria-pressed={soundEnabled}
            >
              {soundEnabled ? t.soundOn : t.soundOff}
            </button>
            <button
              type="button"
              className="utility-btn"
              onClick={() => setShowSettings(true)}
            >
              {t.settings}
            </button>
          </nav>
        </div>

        <div className="top-bar-center">
          <div className="brand-title-row">
            <ButterflyEmblem size={38} animated />
            <div>
              <h1 className="brand-title">{t.appName}</h1>
              <p className="brand-tagline">{t.tagline}</p>
            </div>
          </div>
          {challenge && (
            <span className="brand-day-chip">
              DAY #{String(challenge.dayNumber).padStart(3, '0')} · r/
              {communityContext.communityName}
            </span>
          )}
        </div>

        <div className="top-bar-right">
          <button
            type="button"
            className="rank-card"
            onClick={() => setShowLeaderboard(true)}
            aria-label="Open daily leaderboard"
          >
            <span className="rank-card-eyebrow">{t.dailyRankLabel}</span>
            {rankInfo?.ranked && rankInfo.rank ? (
              <>
                <span className="rank-card-number">#{rankInfo.rank}</span>
                <span className="rank-card-meta">
                  {t.outOfPlayers(rankInfo.totalPlayers)}
                </span>
              </>
            ) : (
              <>
                <span className="rank-card-unranked">{t.notRankedYet}</span>
                <span className="rank-card-meta">
                  {t.completeChallengePrompt}
                </span>
              </>
            )}
            <span className="rank-card-cta">{t.viewLeaderboard}</span>
          </button>
        </div>
      </header>

      <main className="main-content">
        {backendError && (
          <div className="error-banner error-banner--main" role="alert">
            <div>
              <strong>Connection Error:</strong> {backendError}
            </div>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => void loadAllDailyData()}
            >
              Retry
            </button>
          </div>
        )}

        {inTutorial ? (
          <TutorialExperience
            language={language}
            onChangeLanguage={handleLanguageChange}
            onComplete={finishTutorial}
            onSkip={finishTutorial}
          />
        ) : loadingInitial ? (
          <div className="loading-card">
            <ButterflyEmblem size={48} animated />
            <p>Preparing today's miniature ecosystem…</p>
          </div>
        ) : challenge && gameState ? (
          <>
            {/* Daily Challenge Banner */}
            <section className="challenge-header-card" aria-label="Daily challenge information">
              <div className="challenge-title-block">
                <div className="challenge-badges-row">
                  <span className="day-badge">
                    DAY #{String(challenge.dayNumber).padStart(3, '0')}
                  </span>
                  <span className="date-badge">{challenge.date}</span>
                  <span className={`difficulty-badge difficulty-badge--${challenge.difficulty.toLowerCase()}`}>
                    {challenge.difficulty}
                  </span>
                  <span className="weather-badge" title={t.weather[challenge.modifier].desc}>
                    {t.weather[challenge.modifier].name}
                  </span>
                  {isPracticeMode && (
                    <span className="practice-badge">{t.practiceModeLabel}</span>
                  )}
                </div>
                <h2 className="challenge-name">{challenge.name}</h2>
                <p className="challenge-desc">{challenge.description}</p>
              </div>

              <div className="challenge-meta-block">
                <div className="moves-box" aria-label={`${t.movesRemaining}: ${movesRemaining}`}>
                  <span className="meta-label">{t.movesRemaining}</span>
                  <div className="move-pips">
                    {Array.from({ length: gameState.maxMoves }).map((_, i) => (
                      <span
                        key={i}
                        className={`move-pip ${
                          i < movesRemaining ? 'move-pip--active' : 'move-pip--used'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="countdown-box">
                  <span className="meta-label">{t.nextChallengeIn}</span>
                  <strong className="countdown-value">{countdownText}</strong>
                </div>
              </div>
            </section>

            {/* Already Submitted Today Banner (when viewing official summary vs practicing) */}
            {officialResult && !isPracticeMode && (
              <div className="submitted-banner" role="status">
                <div>
                  <strong>Today's official challenge is complete!</strong>{' '}
                  Score: {officialResult.overallScore}/100 ·{' '}
                  {rankInfo?.rank ? `Rank #${rankInfo.rank}` : 'Ranked'}
                </div>
                <div className="submitted-banner-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setShowResultModal(true)}
                  >
                    View Result & Vote
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={startPracticeAgain}
                  >
                    Practice Again
                  </button>
                </div>
              </div>
            )}

            {isPracticeMode && officialResult && (
              <div className="submitted-banner" role="status">
                <span>
                  {t.practiceModeLabel} — Moves here will not affect your official
                  score or Community Forest.
                </span>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setIsPracticeMode(false);
                    setShowResultModal(true);
                  }}
                >
                  {t.backToDaily}
                </button>
              </div>
            )}

            {/* Three Environmental Progress Indicators */}
            <ProgressIndicators
              scores={gameState.scores}
              targets={gameState.targets}
              t={t}
            />

            {/* Main 5x5 Diorama Board */}
            <GameBoard
              board={gameState.board}
              scores={gameState.scores}
              selectedAction={selectedAction}
              movesUsed={gameState.moves.length}
              maxMoves={gameState.maxMoves}
              lastEffect={gameState.lastEffect}
              onTileClick={handleTileClick}
              t={t}
              disabled={Boolean(officialResult && !isPracticeMode)}
            />

            {/* Action Cards & Controls */}
            <ActionToolbar
              selectedAction={selectedAction}
              onSelectAction={handleSelectAction}
              movesUsed={gameState.moves.length}
              maxMoves={gameState.maxMoves}
              canUndo={gameState.moves.length > 0}
              onUndo={handleUndo}
              onReset={handleReset}
              onFinish={handleFinishChallenge}
              t={t}
              disabled={Boolean(officialResult && !isPracticeMode)}
            />

            {/* Community Forest & Voting Section */}
            <div ref={communitySectionRef} className="community-grid-section">
              <CommunityForestSection forest={forest} error={backendError} />
              <div className="community-vote-card">
                <CommunityVotingPanel
                  votes={votes}
                  hasSubmittedToday={Boolean(officialResult)}
                  onVote={handleVote}
                  t={t}
                />
                <div className="community-footer-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={handleOpenStats}
                  >
                    {t.statistics}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setShowLeaderboard(true)}
                  >
                    Leaderboard
                  </button>
                  {!tutorialDone && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setInTutorial(true)}
                    >
                      Interactive Tutorial
                    </button>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : null}
      </main>

      {/* Confirmation Dialog before Official Submission */}
      {showConfirmSubmit && gameState && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-submit-title"
        >
          <div className="modal-card modal-card--narrow">
            <h2 id="confirm-submit-title">{t.confirmSubmitTitle}</h2>
            <p className="confirm-body">{t.confirmSubmitBody}</p>
            <div className="confirm-score-preview">
              <span>
                {t.foodProduction}: <strong>{gameState.scores.food}</strong>/
                {gameState.targets.food}
              </span>
              <span>
                {t.waterSupply}: <strong>{gameState.scores.water}</strong>/
                {gameState.targets.water}
              </span>
              <span>
                {t.biodiversity}:{' '}
                <strong>{gameState.scores.biodiversity}</strong>/
                {gameState.targets.biodiversity}
              </span>
              <span>
                {t.overallScore}: <strong>{gameState.scores.overall}/100</strong>
              </span>
            </div>
            {submitError && (
              <div className="error-banner" role="alert">
                {submitError}
              </div>
            )}
            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowConfirmSubmit(false)}
                disabled={submitting}
              >
                {t.cancel}
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={handleConfirmOfficialSubmit}
                disabled={submitting}
              >
                {submitting ? 'Submitting…' : t.confirmSubmitBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Midnight Reset Dialog ("A New Day Begins!") */}
      {showNewDayModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-day-title"
        >
          <div className="modal-card modal-card--narrow">
            <h2 id="new-day-title">{t.newDayTitle}</h2>
            <p className="confirm-body">{t.newDayBody}</p>
            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={continueYesterdayAsPractice}
              >
                {t.continuePracticeBtn}
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={switchToTodaysNewChallenge}
              >
                {t.switchTodayBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Welcome & Bilingual Modals */}
      <WelcomeModal
        open={showWelcome && !inTutorial}
        language={language}
        onChangeLanguage={handleLanguageChange}
        onStartTutorial={() => {
          setShowWelcome(false);
          setInTutorial(true);
        }}
        onSkipTutorial={finishTutorial}
      />

      <HowToPlayModal
        open={showHowToPlay}
        language={language}
        onChangeLanguage={handleLanguageChange}
        onClose={() => setShowHowToPlay(false)}
        onReplayTutorial={() => {
          setShowWelcome(false);
          setInTutorial(true);
        }}
      />

      {challenge && officialResult && (
        <ResultModal
          open={showResultModal}
          challenge={challenge}
          result={officialResult}
          rank={rankInfo?.rank ?? null}
          totalPlayers={rankInfo?.totalPlayers ?? 1}
          currentStreak={statsData?.statistics.currentStreak ?? 0}
          communityForest={forest}
          votes={votes}
          newlyUnlockedAchievements={newlyUnlocked}
          onShare={async (txt) => (await platform.shareResult(txt)).success}
          onVote={handleVote}
          onOpenLeaderboard={() => setShowLeaderboard(true)}
          onOpenStats={() => void handleOpenStats()}
          onOpenCommunity={() =>
            communitySectionRef.current?.scrollIntoView({ behavior: 'smooth' })
          }
          onPracticeAgain={startPracticeAgain}
          onClose={() => setShowResultModal(false)}
          t={t}
        />
      )}

      {challenge && identity && (
        <LeaderboardModal
          open={showLeaderboard}
          todayDate={challenge.date}
          currentPlayerId={identity.id}
          fetchLeaderboard={(date, page) =>
            api.getLeaderboardByDate(date, page, 20)
          }
          onClose={() => setShowLeaderboard(false)}
        />
      )}

      <StatsModal
        open={showStats}
        displayName={identity?.displayName ?? 'Keeper'}
        statistics={statsData?.statistics ?? null}
        achievements={statsData?.achievements ?? []}
        loading={statsLoading}
        error={statsError}
        onClose={() => setShowStats(false)}
      />

      {identity && (
        <SettingsModal
          open={showSettings}
          displayName={identity.displayName}
          language={language}
          soundEnabled={soundEnabled}
          presentationMode={presentationMode}
          communityContext={communityContext}
          onSaveName={handleSaveName}
          onChangeLanguage={handleLanguageChange}
          onToggleSound={handleToggleSound}
          onChangePresentationMode={(mode) => {
            setPresentationMode(mode);
            setShowSettings(false);
          }}
          onReplayTutorial={() => {
            setShowWelcome(false);
            setInTutorial(true);
          }}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}

export default App;
