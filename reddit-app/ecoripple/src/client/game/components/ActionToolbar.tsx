import React from 'react';
import type { ActionType } from '../game/engine/types';
import { ALL_ACTIONS } from '../game/rules/rules';
import { ActionCardIllustration } from '../assets/TileIllustrations';
import type { TranslationBundle } from '../localization/translations';

interface ActionToolbarProps {
  selectedAction: ActionType | null;
  onSelectAction: (action: ActionType | null) => void;
  movesUsed: number;
  maxMoves: number;
  canUndo: boolean;
  onUndo: () => void;
  onReset: () => void;
  onFinish: () => void;
  t: TranslationBundle;
  guidedAction?: ActionType | null;
  hideSecondaryControls?: boolean;
  disabled?: boolean;
}

export const ActionToolbar: React.FC<ActionToolbarProps> = ({
  selectedAction,
  onSelectAction,
  movesUsed,
  maxMoves,
  canUndo,
  onUndo,
  onReset,
  onFinish,
  t,
  guidedAction = null,
  hideSecondaryControls = false,
  disabled = false,
}) => {
  const outOfMoves = movesUsed >= maxMoves;

  return (
    <section className="action-toolbar-wrap" aria-label="Action toolbar">
      {selectedAction && (
        <div className="action-context-banner" role="status">
          <span>{t.selectTileHint(t.actions[selectedAction].name)}</span>
          <button
            type="button"
            className="btn-link-cancel"
            onClick={() => onSelectAction(null)}
          >
            {t.cancelAction}
          </button>
        </div>
      )}

      <div className="action-cards-grid">
        {ALL_ACTIONS.map((action) => {
          const isSelected = selectedAction === action;
          const isGuided = guidedAction === action;
          const isLockedByTutorial =
            guidedAction !== null && guidedAction !== action;
          const isDisabled = disabled || outOfMoves || isLockedByTutorial;
          const copy = t.actions[action];

          return (
            <button
              key={action}
              type="button"
              className={[
                'action-card',
                isSelected ? 'action-card--selected' : '',
                isGuided ? 'action-card--guided' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              disabled={isDisabled}
              aria-pressed={isSelected}
              title={copy.ruleHint}
              onClick={() => onSelectAction(isSelected ? null : action)}
            >
              <div className="action-card-icon">
                <ActionCardIllustration action={action} />
              </div>
              <div className="action-card-text">
                <span className="action-card-name">{copy.name}</span>
                <span className="action-card-desc">{copy.shortDesc}</span>
              </div>
            </button>
          );
        })}
      </div>

      {!hideSecondaryControls && (
        <div className="toolbar-controls">
          <button
            type="button"
            className="btn-secondary"
            onClick={onUndo}
            disabled={disabled || !canUndo}
          >
            ↩ {t.undo}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={onReset}
            disabled={disabled || !canUndo}
          >
            ↺ {t.reset}
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={onFinish}
            disabled={disabled}
          >
            ✓ {t.finishChallenge}
          </button>
        </div>
      )}
    </section>
  );
};
