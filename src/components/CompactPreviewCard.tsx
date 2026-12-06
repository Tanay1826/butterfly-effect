import React from 'react';
import type { CommunityForestState } from '../game/engine/apiTypes';
import type { DailyChallenge } from '../game/engine/types';
import { calculateScores } from '../game/scoring/scoring';
import { ButterflyEmblem } from '../assets/ButterflyLogo';
import { GameBoard } from './GameBoard';
import type { TranslationBundle } from '../localization/translations';

interface CompactPreviewCardProps {
  challenge: DailyChallenge;
  forest: CommunityForestState | null;
  countdownText: string;
  communityName: string;
  onPlayGame: () => void;
  t: TranslationBundle;
}

export const CompactPreviewCard: React.FC<CompactPreviewCardProps> = ({
  challenge,
  forest,
  countdownText,
  communityName,
  onPlayGame,
  t,
}) => {
  const initialScores = calculateScores(
    challenge.board,
    challenge.targets,
    challenge.modifier
  );

  return (
    <div className="compact-post-shell">
      <article className="compact-post-card" aria-label="Butterfly Effect Interactive Post Preview">
        <header className="compact-post-header">
          <div className="compact-brand">
            <ButterflyEmblem size={36} animated />
            <div>
              <h1>Butterfly Effect</h1>
              <p>r/{communityName} · Daily Interactive Post</p>
            </div>
          </div>
          <span className="compact-day-pill">
            DAY #{String(challenge.dayNumber).padStart(3, '0')}
          </span>
        </header>

        <div className="compact-challenge-meta">
          <h2>{challenge.name}</h2>
          <span className="difficulty-badge">{challenge.difficulty}</span>
        </div>

        <div className="compact-board-preview">
          <GameBoard
            board={challenge.board}
            scores={initialScores}
            selectedAction={null}
            movesUsed={0}
            maxMoves={3}
            lastEffect={null}
            onTileClick={() => {}}
            t={t}
            compact
          />
        </div>

        {forest && (
          <div className="compact-forest-strip">
            <div className="compact-forest-row">
              <span>Community Forest Restoration</span>
              <strong>
                {forest.contributionsCount} / {forest.goal} ({forest.progressPercent}%)
              </strong>
            </div>
            <div className="community-bar-track">
              <div
                className="community-bar-fill"
                style={{ width: `${Math.min(100, forest.progressPercent)}%` }}
              />
            </div>
          </div>
        )}

        <div className="compact-footer">
          <div className="compact-countdown">
            <span>Next Challenge In</span>
            <strong>{countdownText}</strong>
          </div>
          <button
            type="button"
            className="btn-primary btn-lg"
            onClick={onPlayGame}
          >
            Play Game →
          </button>
        </div>
      </article>
    </div>
  );
};
