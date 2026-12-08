import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type {
  ActionType,
  BoardGrid,
  Coord,
  MoveEffectSummary,
  ScoreBreakdown,
} from '../game/engine/types';
import { BOARD_SIZE, isLegalMove } from '../game/rules/rules';
import { isCoordInList } from '../game/scoring/scoring';
import { TileIllustration } from '../assets/TileIllustrations';
import type { TranslationBundle } from '../localization/translations';

interface GameBoardProps {
  board: BoardGrid;
  scores: ScoreBreakdown;
  selectedAction: ActionType | null;
  movesUsed: number;
  maxMoves: number;
  lastEffect: MoveEffectSummary | null;
  onTileClick: (row: number, col: number) => void;
  t: TranslationBundle;
  disabled?: boolean;
  guidedCoord?: Coord | null;
  compact?: boolean;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  board,
  scores,
  selectedAction,
  movesUsed,
  maxMoves,
  lastEffect,
  onTileClick,
  t,
  disabled = false,
  guidedCoord = null,
  compact = false,
}) => {
  const [inspectedCoord, setInspectedCoord] = useState<Coord | null>(null);

  const inspectedTile = useMemo(() => {
    if (!inspectedCoord) return null;
    const tile = board[inspectedCoord.row]?.[inspectedCoord.col];
    if (!tile) return null;
    return {
      coord: inspectedCoord,
      tile,
      info: t.tiles[tile],
    };
  }, [board, inspectedCoord, t]);

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    row: number,
    col: number
  ) => {
    let nr = row;
    let nc = col;
    if (e.key === 'ArrowUp') nr = Math.max(0, row - 1);
    else if (e.key === 'ArrowDown') nr = Math.min(BOARD_SIZE - 1, row + 1);
    else if (e.key === 'ArrowLeft') nc = Math.max(0, col - 1);
    else if (e.key === 'ArrowRight') nc = Math.min(BOARD_SIZE - 1, col + 1);
    else return;

    e.preventDefault();
    const target = document.querySelector<HTMLButtonElement>(
      `[data-tile-coord="${nr}-${nc}"]`
    );
    target?.focus();
  };

  const toPct = (idx: number) => idx * 20 + 10;

  return (
    <div className={`board-stage ${compact ? 'board-stage--compact' : ''}`}>
      {/* Ambient clouds & butterflies around the miniature diorama */}
      {!compact && (
        <div className="board-ambient" aria-hidden="true">
          <div className="ambient-cloud ambient-cloud-1" />
          <div className="ambient-cloud ambient-cloud-2" />
          <svg
            className="ambient-butterfly"
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
          >
            <path d="M16 15C11 8 4 9 5 15C6 19 12 19 16 17Z" fill="#F4C95D" stroke="#214E34" strokeWidth="1.2" />
            <path d="M16 15C21 8 28 9 27 15C26 19 20 19 16 17Z" fill="#83C5E8" stroke="#214E34" strokeWidth="1.2" />
            <line x1="16" y1="11" x2="16" y2="21" stroke="#214E34" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
      )}

      {/* Butterfly Effect Chain Reaction Toast */}
      <AnimatePresence>
        {!compact && lastEffect && (
          <motion.div
            key={`${lastEffect.move.row}-${lastEffect.move.col}-${lastEffect.move.action}`}
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="chain-toast"
            role="status"
            aria-live="polite"
          >
            <div className="chain-toast-title">
              {lastEffect.chainLinks.length > 0
                ? t.butterflyEffectActivated
                : t.actions[lastEffect.move.action].name}
            </div>
            <div className="chain-toast-deltas">
              {lastEffect.foodDelta !== 0 && (
                <span className="delta-pill delta-food">
                  {lastEffect.foodDelta > 0 ? '+' : ''}
                  {lastEffect.foodDelta} {t.foodProduction}
                </span>
              )}
              {lastEffect.waterDelta !== 0 && (
                <span className="delta-pill delta-water">
                  {lastEffect.waterDelta > 0 ? '+' : ''}
                  {lastEffect.waterDelta} {t.waterSupply}
                </span>
              )}
              {lastEffect.biodiversityDelta !== 0 && (
                <span className="delta-pill delta-bio">
                  {lastEffect.biodiversityDelta > 0 ? '+' : ''}
                  {lastEffect.biodiversityDelta} {t.biodiversity}
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5x5 Diorama Frame */}
      <div className="diorama-frame">
        <div
          className="board-grid"
          role="grid"
          aria-label="5 by 5 ecosystem puzzle board"
        >
          {board.map((rowArr, r) =>
            rowArr.map((tile, c) => {
              const coord = { row: r, col: c };
              const legal =
                !disabled &&
                selectedAction !== null &&
                isLegalMove(board, selectedAction, r, c, movesUsed, maxMoves) &&
                (!guidedCoord ||
                  (guidedCoord.row === r && guidedCoord.col === c));

              const illegal =
                !disabled && selectedAction !== null && !legal;

              const isGuided =
                guidedCoord !== null &&
                guidedCoord.row === r &&
                guidedCoord.col === c;

              const justPlaced =
                lastEffect !== null &&
                lastEffect.move.row === r &&
                lastEffect.move.col === c;

              const active =
                tile === 'B' && isCoordInList(coord, scores.activeBees);
              const watered =
                tile === 'C' && isCoordInList(coord, scores.wateredFarms);
              const pollinated =
                tile === 'C' && isCoordInList(coord, scores.pollinatedFarms);
              const supplied =
                tile === 'H' && isCoordInList(coord, scores.suppliedHouses);

              const tileInfo = t.tiles[tile];

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  data-tile-coord={`${r}-${c}`}
                  className={[
                    'board-tile',
                    legal ? 'board-tile--legal' : '',
                    illegal ? 'board-tile--illegal' : '',
                    isGuided ? 'board-tile--guided' : '',
                    justPlaced ? 'board-tile--just-placed' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => {
                    setInspectedCoord(coord);
                    if (!disabled && selectedAction) {
                      onTileClick(r, c);
                    }
                  }}
                  onMouseEnter={() => setInspectedCoord(coord)}
                  onFocus={() => setInspectedCoord(coord)}
                  onKeyDown={(e) => handleKeyDown(e, r, c)}
                  disabled={compact}
                  aria-label={`Row ${r + 1} Column ${c + 1}: ${tileInfo.name}${
                    legal ? ' (Legal target)' : ''
                  }`}
                >
                  <TileIllustration
                    tile={tile}
                    visual={{
                      active,
                      watered,
                      pollinated,
                      supplied,
                      justPlaced,
                    }}
                  />
                  {legal && <span className="tile-legal-ring" aria-hidden="true" />}
                </button>
              );
            })
          )}

          {/* Chain Reaction Animated SVG Overlay */}
          {!compact && lastEffect && lastEffect.chainLinks.length > 0 && (
            <svg
              className="chain-overlay"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {lastEffect.chainLinks.map((link, idx) => {
                const x1 = toPct(link.from.col);
                const y1 = toPct(link.from.row);
                const x2 = toPct(link.to.col);
                const y2 = toPct(link.to.row);
                const mx = (x1 + x2) / 2;
                const my = (y1 + y2) / 2 - 4;
                const strokeColor =
                  link.kind === 'water-to-farm' || link.kind === 'water-to-house'
                    ? '#3498DB'
                    : '#F4C95D';

                return (
                  <g key={idx}>
                    <motion.path
                      d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeDasharray="3 2"
                      initial={{ strokeDashoffset: 24, opacity: 0.25 }}
                      animate={{ strokeDashoffset: 0, opacity: 0.95 }}
                      transition={{ duration: 0.55, ease: 'easeOut' }}
                    />
                    <motion.circle
                      r="1.8"
                      fill={strokeColor}
                      initial={{ cx: x1, cy: y1, opacity: 1 }}
                      animate={{ cx: x2, cy: y2, opacity: [1, 1, 0] }}
                      transition={{ duration: 0.65, ease: 'easeInOut' }}
                    />
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>

      {/* Tile Inspector Bar (works via tap, click, focus, or hover) */}
      {!compact && (
        <div className="tile-inspector" aria-live="polite">
          {inspectedTile ? (
            <>
              <span className="inspector-badge">
                ({inspectedTile.coord.row + 1},{inspectedTile.coord.col + 1}){' '}
                {inspectedTile.info.name}
              </span>
              <span className="inspector-role">{inspectedTile.info.role}</span>
            </>
          ) : (
            <span className="inspector-role">{t.selectActionHint}</span>
          )}
        </div>
      )}
    </div>
  );
};
