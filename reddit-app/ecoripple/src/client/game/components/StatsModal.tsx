import React, { useEffect } from 'react';
import type {
  PlayerStatistics,
  UnlockedAchievement,
} from '../game/engine/apiTypes';
import { ACHIEVEMENT_DEFINITIONS } from '../game/engine/achievements';
import { AchievementBadgeSvg } from '../assets/AchievementBadges';

interface StatsModalProps {
  open: boolean;
  displayName: string;
  statistics: PlayerStatistics | null;
  achievements: UnlockedAchievement[];
  loading: boolean;
  error: string | null;
  onClose: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({
  open,
  displayName,
  statistics,
  achievements,
  loading,
  error,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const unlockedMap = new Map(achievements.map((a) => [a.id, a]));

  const statItems = statistics
    ? [
        { label: 'Challenges Played', value: statistics.totalPlayed },
        { label: 'Successful Restorations', value: statistics.totalSuccessful },
        { label: 'Win Percentage', value: `${statistics.winPercentage}%` },
        { label: 'Current Streak', value: statistics.currentStreak },
        { label: 'Best Streak', value: statistics.bestStreak },
        { label: 'Average Score', value: statistics.averageScore },
        { label: 'Highest Score', value: statistics.highestScore },
        {
          label: 'Best Finalized Rank',
          value: statistics.bestFinalizedRank
            ? `#${statistics.bestFinalizedRank}`
            : '—',
        },
        { label: '1st Place Finishes', value: statistics.firstPlaceFinishes },
        { label: 'Top-3 Finishes', value: statistics.topThreeFinishes },
        { label: 'Top-10 Finishes', value: statistics.topTenFinishes },
        { label: 'Trees Planted', value: statistics.totalTreesPlanted },
        { label: 'Flowers Planted', value: statistics.totalFlowersPlanted },
        { label: 'Rivers Restored', value: statistics.totalRiversRestored },
        {
          label: 'Ecosystems Restored',
          value: statistics.totalEcosystemsRestored,
        },
      ]
    : [];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stats-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-card modal-card--wide"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2 id="stats-modal-title">Player Statistics & Achievements</h2>
            <p className="modal-subtitle">Keeper: {displayName}</p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close Statistics"
          >
            ✕
          </button>
        </div>

        <div className="modal-body">
          {loading && <p className="status-msg">Loading statistics…</p>}
          {error && (
            <div className="error-banner" role="alert">
              {error}
            </div>
          )}

          {statistics && !loading && (
            <>
              <div className="stats-grid">
                {statItems.map((item) => (
                  <div key={item.label} className="stat-box">
                    <span className="stat-box-val">{item.value}</span>
                    <span className="stat-box-lbl">{item.label}</span>
                  </div>
                ))}
              </div>

              <h3 className="achievements-heading">
                Achievement Badges ({achievements.length} /{' '}
                {ACHIEVEMENT_DEFINITIONS.length})
              </h3>
              <div className="achievements-grid">
                {ACHIEVEMENT_DEFINITIONS.map((def) => {
                  const unlocked = unlockedMap.get(def.id);
                  return (
                    <div
                      key={def.id}
                      className={`achievement-card ${
                        unlocked ? 'achievement-card--unlocked' : ''
                      }`}
                    >
                      <AchievementBadgeSvg
                        id={def.id}
                        unlocked={Boolean(unlocked)}
                        size={50}
                      />
                      <div className="achievement-info">
                        <strong>{def.name}</strong>
                        <p>{def.description}</p>
                        {unlocked && (
                          <span className="achievement-date">
                            Unlocked {unlocked.challengeDate ?? unlocked.unlockedAt.slice(0, 10)}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
