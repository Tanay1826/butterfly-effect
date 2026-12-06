import React, { useState } from 'react';
import type { CommunityVotesSummary } from '../game/engine/apiTypes';
import type { EnvironmentalCondition } from '../game/engine/types';
import type { TranslationBundle } from '../localization/translations';

interface CommunityVotingPanelProps {
  votes: CommunityVotesSummary | null;
  hasSubmittedToday: boolean;
  onVote: (condition: EnvironmentalCondition) => Promise<void>;
  t: TranslationBundle;
}

const CONDITIONS: readonly EnvironmentalCondition[] = [
  'CLEAR_SKIES',
  'GENTLE_RAIN',
  'WILDFLOWER_BLOOM',
];

export const CommunityVotingPanel: React.FC<CommunityVotingPanelProps> = ({
  votes,
  hasSubmittedToday,
  onVote,
  t,
}) => {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleVote = async (condition: EnvironmentalCondition) => {
    setSubmitting(true);
    setError(null);
    try {
      await onVote(condition);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to record vote.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="voting-panel">
      <div className="voting-header">
        <div>
          <h4>Vote for Tomorrow's Environmental Condition</h4>
          <p className="voting-subtitle">
            {hasSubmittedToday
              ? votes?.userVote
                ? `Your vote: ${t.weather[votes.userVote].name}`
                : 'Choose tomorrow’s weather modifier (one vote per day).'
              : 'Submit today’s official challenge result to unlock community voting.'}
          </p>
        </div>
        {votes && (
          <span className="voting-total-badge">
            {votes.totalVotes} {votes.totalVotes === 1 ? 'vote' : 'votes'}
          </span>
        )}
      </div>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      <div className="voting-options-grid">
        {CONDITIONS.map((cond) => {
          const info = t.weather[cond];
          const count = votes?.counts[cond] ?? 0;
          const pct = votes?.percentages[cond] ?? 0;
          const isPicked = votes?.userVote === cond;
          const isLeading = votes?.projectedWinner === cond && (votes?.totalVotes ?? 0) > 0;
          const disabled =
            !hasSubmittedToday || Boolean(votes?.userVote) || submitting;

          return (
            <button
              key={cond}
              type="button"
              disabled={disabled}
              onClick={() => handleVote(cond)}
              className={[
                'vote-option-card',
                isPicked ? 'vote-option-card--picked' : '',
                isLeading ? 'vote-option-card--leading' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <div className="vote-option-top">
                <strong>{info.name}</strong>
                <span>{pct}%</span>
              </div>
              <p className="vote-option-desc">{info.desc}</p>
              <div className="vote-bar-track">
                <div className="vote-bar-fill" style={{ width: `${pct}%` }} />
              </div>
              <div className="vote-option-foot">
                <span>
                  {count} {count === 1 ? 'vote' : 'votes'}
                </span>
                {isPicked && <span className="voted-pill">Voted</span>}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
