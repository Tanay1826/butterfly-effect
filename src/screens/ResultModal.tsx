import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type {
  CommunityForestState,
  CommunityVotesSummary,
  OfficialResultRecord,
  UnlockedAchievement,
} from '../game/engine/apiTypes';
import type { BoardGrid, DailyChallenge, EnvironmentalCondition } from '../game/engine/types';
import { replayMoves } from '../game/engine/engine';
import { ACHIEVEMENT_MAP } from '../game/engine/achievements';
import { AchievementBadgeSvg } from '../assets/AchievementBadges';
import { ButterflyEmblem } from '../assets/ButterflyLogo';
import { TileIllustration } from '../assets/TileIllustrations';
import { CommunityVotingPanel } from '../community/CommunityVotingPanel';
import type { TranslationBundle } from '../localization/translations';

interface ResultModalProps {
  open: boolean;
  challenge: DailyChallenge;
  result: OfficialResultRecord;
  rank: number | null;
  totalPlayers: number;
  currentStreak: number;
  communityForest: CommunityForestState | null;
  votes: CommunityVotesSummary | null;
  newlyUnlockedAchievements: UnlockedAchievement[];
  onShare: (text: string) => Promise<boolean>;
  onVote: (condition: EnvironmentalCondition) => Promise<void>;
  onOpenLeaderboard: () => void;
  onOpenStats: () => void;
  onOpenCommunity: () => void;
  onPracticeAgain: () => void;
  onClose: () => void;
  t: TranslationBundle;
}

const MiniBoard: React.FC<{ board: BoardGrid; label: string }> = ({
  board,
  label,
}) => (
  <div className="mini-board-wrap">
    <span className="mini-board-label">{label}</span>
    <div className="mini-board-grid" aria-label={label}>
      {board.map((row, r) =>
        row.map((tile, c) => (
          <div key={`${r}-${c}`} className="mini-board-cell">
            <TileIllustration tile={tile} />
          </div>
        ))
      )}
    </div>
  </div>
);

export function buildShareableResultText(
  challenge: DailyChallenge,
  result: OfficialResultRecord,
  rank: number | null
): string {
  const paddedDay = String(challenge.dayNumber).padStart(3, '0');
  const statusLine = result.won
    ? 'Mission Completed!'
    : `Targets Reached: ${result.targetsCompleted}/3`;
  const rankLine = rank ? `Current Daily Rank: #${rank}` : 'Daily Result Recorded';

  return [
    `BUTTERFLY EFFECT #${paddedDay}`,
    challenge.name,
    '',
    `Food:          ${result.foodScore}`,
    `Water:         ${result.waterScore}`,
    `Biodiversity:  ${result.biodiversityScore}`,
    '',
    statusLine,
    `Score: ${result.overallScore}/100`,
    `Moves: ${result.movesUsed}/3`,
    `Targets: ${result.targetsCompleted}/3`,
    '',
    rankLine,
    '',
    'One small decision.',
    'A completely different world.',
  ].join('\n');
}

export const ResultModal: React.FC<ResultModalProps> = ({
  open,
  challenge,
  result,
  rank,
  totalPlayers,
  currentStreak,
  communityForest,
  votes,
  newlyUnlockedAchievements,
  onShare,
  onVote,
  onOpenLeaderboard,
  onOpenStats,
  onOpenCommunity,
  onPracticeAgain,
  onClose,
  t,
}) => {
  const [copied, setCopied] = useState(false);

  const afterBoard = useMemo(() => {
    const replay = replayMoves(
      challenge.board,
      challenge.targets,
      challenge.modifier,
      result.submittedMoves
    );
    return replay.finalBoard;
  }, [challenge, result.submittedMoves]);

  const shareText = useMemo(
    () => buildShareableResultText(challenge, result, rank),
    [challenge, result, rank]
  );

  if (!open) return null;

  const handleCopy = async () => {
    const ok = await onShare(shareText);
    setCopied(ok);
    if (ok) {
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="result-modal-title"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="modal-card modal-card--wide"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title-row">
            <ButterflyEmblem size={34} animated />
            <div>
              <h2 id="result-modal-title">
                {result.won
                  ? 'You Made a Difference!'
                  : 'Every Small Action Matters'}
              </h2>
              <p className="modal-subtitle">
                Day #{String(challenge.dayNumber).padStart(3, '0')} —{' '}
                {challenge.name} ({challenge.date})
              </p>
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close Result Screen"
          >
            ✕
          </button>
        </div>

        <div className="modal-body result-body">
          {/* Before & After Miniature Worlds */}
          <div className="before-after-row">
            <MiniBoard board={challenge.board} label="Before" />
            <div className="before-after-arrow" aria-hidden="true">
              →
            </div>
            <MiniBoard board={afterBoard} label="After" />
          </div>

          {/* Target Breakdown */}
          <div className="result-metrics-grid">
            <div
              className={`result-metric-box ${
                result.foodScore >= challenge.targets.food
                  ? 'result-metric-box--met'
                  : ''
              }`}
            >
              <span>{t.foodProduction}</span>
              <strong>
                {result.foodScore} / {challenge.targets.food}
              </strong>
            </div>
            <div
              className={`result-metric-box ${
                result.waterScore >= challenge.targets.water
                  ? 'result-metric-box--met'
                  : ''
              }`}
            >
              <span>{t.waterSupply}</span>
              <strong>
                {result.waterScore} / {challenge.targets.water}
              </strong>
            </div>
            <div
              className={`result-metric-box ${
                result.biodiversityScore >= challenge.targets.biodiversity
                  ? 'result-metric-box--met'
                  : ''
              }`}
            >
              <span>{t.biodiversity}</span>
              <strong>
                {result.biodiversityScore} / {challenge.targets.biodiversity}
              </strong>
            </div>
          </div>

          {/* Summary Stat Pills */}
          <div className="result-summary-grid">
            <div className="result-stat-pill">
              <span>Overall Score</span>
              <strong>{result.overallScore}/100</strong>
            </div>
            <div className="result-stat-pill">
              <span>Moves Used</span>
              <strong>{result.movesUsed}/3</strong>
            </div>
            <div className="result-stat-pill">
              <span>Targets</span>
              <strong>{result.targetsCompleted}/3</strong>
            </div>
            <div className="result-stat-pill">
              <span>Daily Rank</span>
              <strong>
                {rank ? `#${rank} / ${totalPlayers}` : 'Pending'}
              </strong>
            </div>
            <div className="result-stat-pill">
              <span>Streak</span>
              <strong>{currentStreak}</strong>
            </div>
            <div className="result-stat-pill">
              <span>Community Forest</span>
              <strong>
                {communityForest
                  ? `${communityForest.contributionsCount}/${communityForest.goal}`
                  : 'Contributed'}
              </strong>
            </div>
          </div>

          {/* Newly Unlocked Achievements */}
          {newlyUnlockedAchievements.length > 0 && (
            <div className="unlocked-banner">
              <h4>New Achievement Unlocked!</h4>
              <div className="unlocked-list">
                {newlyUnlockedAchievements.map((a) => {
                  const def = ACHIEVEMENT_MAP[a.id];
                  return (
                    <div key={a.id} className="unlocked-chip">
                      <AchievementBadgeSvg id={a.id} unlocked size={38} />
                      <div>
                        <strong>{def.name}</strong>
                        <p>{def.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Spoiler-free Shareable Result Card */}
          <div className="share-card-box">
            <div className="share-card-header">
              <h4>Share Result (Spoiler-Free)</h4>
              <button
                type="button"
                className="btn-primary"
                onClick={handleCopy}
              >
                {copied ? '✓ Copied to Clipboard' : 'Share Result'}
              </button>
            </div>
            <pre className="share-card-preview">{shareText}</pre>
          </div>

          {/* Community Voting */}
          <CommunityVotingPanel
            votes={votes}
            hasSubmittedToday
            onVote={onVote}
            t={t}
          />
        </div>

        <div className="modal-footer result-footer-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              onClose();
              onOpenLeaderboard();
            }}
          >
            View Leaderboard
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              onClose();
              onOpenStats();
            }}
          >
            View Statistics
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              onClose();
              onOpenCommunity();
            }}
          >
            Community Forest
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              onClose();
              onPracticeAgain();
            }}
          >
            Practice Again
          </button>
        </div>
      </motion.div>
    </div>
  );
};
