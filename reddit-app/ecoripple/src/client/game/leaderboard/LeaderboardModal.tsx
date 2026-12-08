import React, { useEffect, useState } from 'react';
import type { LeaderboardResponse } from '../game/engine/apiTypes';
import { addDaysToDate } from '../game/challenges/generator';
import { RankingMedalSvg } from '../assets/ButterflyLogo';

interface LeaderboardModalProps {
  open: boolean;
  todayDate: string;
  currentPlayerId: string;
  fetchLeaderboard: (date: string, page: number) => Promise<LeaderboardResponse>;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  open,
  todayDate,
  currentPlayerId,
  fetchLeaderboard,
  onClose,
}) => {
  const yesterdayDate = addDaysToDate(todayDate, -1);
  const [tab, setTab] = useState<'today' | 'yesterday' | 'previous'>('today');
  const [selectedDate, setSelectedDate] = useState<string>(todayDate);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchLeaderboard(selectedDate, page)
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Could not load leaderboard from server.'
          );
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [open, selectedDate, page, fetchLeaderboard]);

  if (!open) return null;

  const handleTabChange = (nextTab: 'today' | 'yesterday' | 'previous') => {
    setTab(nextTab);
    setPage(1);
    if (nextTab === 'today') {
      setSelectedDate(todayDate);
    } else if (nextTab === 'yesterday') {
      setSelectedDate(yesterdayDate);
    } else {
      const older = data?.availableDates.find(
        (d) => d !== todayDate && d !== yesterdayDate
      );
      setSelectedDate(older ?? yesterdayDate);
    }
  };

  const topThree =
    data && data.page === 1
      ? data.entries.filter((e) => e.rank >= 1 && e.rank <= 3)
      : [];

  const personalVisibleOnPage =
    data?.personalEntry &&
    data.entries.some((e) => e.playerId === data.personalEntry!.playerId);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leaderboard-title"
      onClick={onClose}
    >
      <div
        className="modal-card modal-card--wide"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2 id="leaderboard-title">Daily Leaderboard</h2>
            {data && (
              <p className="modal-subtitle">
                {data.date} · {data.challengeName} ·{' '}
                {data.finalized ? 'Finalized' : 'Live Standings'}
              </p>
            )}
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close Leaderboard"
          >
            ✕
          </button>
        </div>

        {/* Tabs */}
        <div className="lb-tabs-row" role="tablist" aria-label="Leaderboard timeframe">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'today'}
            className={`lb-tab ${tab === 'today' ? 'lb-tab--active' : ''}`}
            onClick={() => handleTabChange('today')}
          >
            Today
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'yesterday'}
            className={`lb-tab ${tab === 'yesterday' ? 'lb-tab--active' : ''}`}
            onClick={() => handleTabChange('yesterday')}
          >
            Yesterday
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'previous'}
            className={`lb-tab ${tab === 'previous' ? 'lb-tab--active' : ''}`}
            onClick={() => handleTabChange('previous')}
          >
            Previous Days
          </button>

          {tab === 'previous' && data && data.availableDates.length > 0 && (
            <select
              aria-label="Select historical challenge date"
              className="lb-date-select"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setPage(1);
              }}
            >
              {data.availableDates.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="modal-body">
          {loading && <p className="status-msg">Loading daily rankings…</p>}
          {error && (
            <div className="error-banner" role="alert">
              {error}
            </div>
          )}

          {data && !loading && !error && (
            <>
              <div className="lb-summary-strip">
                <div className="lb-stat-chip">
                  <span className="lb-stat-label">Ranked Players</span>
                  <strong>{data.totalPlayers}</strong>
                </div>
                <div className="lb-stat-chip">
                  <span className="lb-stat-label">Successful</span>
                  <strong>{data.successfulCompletions}</strong>
                </div>
                <div className="lb-stat-chip">
                  <span className="lb-stat-label">Your Rank</span>
                  <strong>
                    {data.personalEntry ? `#${data.personalEntry.rank}` : 'Not Ranked'}
                  </strong>
                </div>
                <div className="lb-stat-chip">
                  <span className="lb-stat-label">Your Score</span>
                  <strong>
                    {data.personalEntry ? `${data.personalEntry.overallScore}/100` : '—'}
                  </strong>
                </div>
              </div>

              {/* Podium (only occupied positions) */}
              {topThree.length > 0 && (
                <div className="lb-podium" aria-label="Top three podium">
                  {topThree.map((entry) => (
                    <div
                      key={entry.playerId}
                      className={`podium-slot podium-slot--${entry.rank}`}
                    >
                      <RankingMedalSvg rank={entry.rank as 1 | 2 | 3} size={38} />
                      <div className="podium-name">{entry.displayName}</div>
                      <div className="podium-score">
                        {entry.overallScore}/100 · {entry.movesUsed}m
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {data.entries.length === 0 ? (
                <div className="empty-state-box">
                  No official submissions recorded for {data.date} yet.
                </div>
              ) : (
                <div className="lb-table-wrap">
                  <table className="lb-table">
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>Player</th>
                        <th>Score</th>
                        <th>Targets</th>
                        <th>Moves</th>
                        <th>Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.entries.map((entry) => {
                        const isMe = entry.playerId === currentPlayerId;
                        return (
                          <tr
                            key={entry.playerId}
                            className={isMe ? 'lb-row--me' : ''}
                          >
                            <td>#{entry.rank}</td>
                            <td>
                              {entry.displayName}
                              {isMe && <span className="you-tag">You</span>}
                            </td>
                            <td>{entry.overallScore}</td>
                            <td>{entry.targetsCompleted}/3</td>
                            <td>{entry.movesUsed}/3</td>
                            <td>
                              <span
                                className={`result-pill ${
                                  entry.won ? 'result-pill--won' : 'result-pill--partial'
                                }`}
                              >
                                {entry.won ? 'Restored' : 'Partial'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}

                      {/* Pinned current player row if outside current page */}
                      {data.personalEntry && !personalVisibleOnPage && (
                        <>
                          <tr className="lb-row-divider">
                            <td colSpan={6}>···</td>
                          </tr>
                          <tr className="lb-row--me">
                            <td>#{data.personalEntry.rank}</td>
                            <td>
                              {data.personalEntry.displayName}{' '}
                              <span className="you-tag">You</span>
                            </td>
                            <td>{data.personalEntry.overallScore}</td>
                            <td>{data.personalEntry.targetsCompleted}/3</td>
                            <td>{data.personalEntry.movesUsed}/3</td>
                            <td>
                              <span
                                className={`result-pill ${
                                  data.personalEntry.won
                                    ? 'result-pill--won'
                                    : 'result-pill--partial'
                                }`}
                              >
                                {data.personalEntry.won ? 'Restored' : 'Partial'}
                              </span>
                            </td>
                          </tr>
                        </>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {data.totalPages > 1 && (
                <div className="lb-pagination">
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    ← Prev
                  </button>
                  <span>
                    Page {data.page} of {data.totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={page >= data.totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(data.totalPages, p + 1))
                    }
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
