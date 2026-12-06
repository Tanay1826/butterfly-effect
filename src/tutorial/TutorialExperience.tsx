import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { applyMove, createGameState } from '../game/engine/engine';
import type { ActionType, Coord, GameState } from '../game/engine/types';
import { parseBoardRows } from '../game/rules/rules';
import { TUTORIAL_SPEC } from '../game/challenges/originalChallenges';
import { ButterflyEmblem } from '../assets/ButterflyLogo';
import { ActionToolbar } from '../components/ActionToolbar';
import { GameBoard } from '../components/GameBoard';
import { ProgressIndicators } from '../components/ProgressIndicators';
import { soundService } from '../services/soundService';
import { TRANSLATIONS, type Language } from '../localization/translations';

interface TutorialExperienceProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onComplete: () => void;
  onSkip: () => void;
}

const STEP_TARGETS: Record<
  number,
  { action: ActionType; coord: Coord } | null
> = {
  1: null,
  2: { action: 'ADD_FLOWERS', coord: { row: 1, col: 2 } }, // row 2, col 3
  3: { action: 'BUILD_RESERVOIR', coord: { row: 2, col: 3 } }, // row 3, col 4
  4: { action: 'PLANT_TREE', coord: { row: 3, col: 1 } }, // row 4, col 2
  5: null,
};

export const TutorialExperience: React.FC<TutorialExperienceProps> = ({
  language,
  onChangeLanguage,
  onComplete,
  onSkip,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [selectedAction, setSelectedAction] = useState<ActionType | null>(null);
  const [gameState, setGameState] = useState<GameState>(() =>
    createGameState({
      id: 'tutorial',
      board: parseBoardRows(TUTORIAL_SPEC.rows),
      targets: TUTORIAL_SPEC.targets,
      modifier: 'CLEAR_SKIES',
    })
  );

  const t = TRANSLATIONS[language];
  const guided = STEP_TARGETS[step];

  const handleTileClick = (row: number, col: number) => {
    if (!guided || !selectedAction) return;
    if (
      selectedAction !== guided.action ||
      row !== guided.coord.row ||
      col !== guided.coord.col
    ) {
      return;
    }

    const res = applyMove(gameState, selectedAction, row, col);
    if (!res.applied) return;

    if (selectedAction === 'ADD_FLOWERS') {
      soundService.playFlowerBloom();
      if (res.effect && res.effect.activatedBees.length > 0) {
        soundService.playBeeActivate();
      }
    } else if (selectedAction === 'BUILD_RESERVOIR') {
      soundService.playWaterFlow();
    } else if (selectedAction === 'PLANT_TREE') {
      soundService.playPlantTree();
    }

    setGameState(res.state);
    setSelectedAction(null);

    if (step === 2) setStep(3);
    else if (step === 3) setStep(4);
    else if (step === 4) {
      soundService.playChallengeWin();
      setStep(5);
    }
  };

  return (
    <section
      className={`tutorial-shell ${language === 'hi' ? 'lang-hi' : ''}`}
      lang={language}
      aria-label={t.tutorial.badge}
    >
      <div className="tutorial-top-bar">
        <div className="tutorial-badge-group">
          <span className="tutorial-pill">{t.tutorial.badge}</span>
          <span className="tutorial-step-counter">
            {t.tutorial.stepOf(step, 5)}
          </span>
        </div>

        <div className="tutorial-top-controls">
          <div className="lang-tabs-mini" role="tablist" aria-label="Tutorial language">
            <button
              type="button"
              role="tab"
              aria-selected={language === 'en'}
              className={`lang-mini-btn ${language === 'en' ? 'lang-mini-btn--active' : ''}`}
              onClick={() => onChangeLanguage('en')}
            >
              EN
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={language === 'hi'}
              className={`lang-mini-btn lang-hi ${language === 'hi' ? 'lang-mini-btn--active' : ''}`}
              onClick={() => onChangeLanguage('hi')}
            >
              हिंदी
            </button>
          </div>
          <button type="button" className="btn-link-cancel" onClick={onSkip}>
            {t.tutorial.skip}
          </button>
        </div>
      </div>

      {/* Step Instruction Card */}
      <motion.div
        key={step}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="tutorial-prompt-card"
      >
        {step === 1 && (
          <>
            <h2>{t.tutorial.step1Title}</h2>
            <p>{t.tutorial.step1Body}</p>
            <p className="tutorial-subhint">{t.tutorial.step1Hint}</p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                soundService.playSelect();
                setStep(2);
              }}
            >
              {t.tutorial.nextStep}
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <h2>{t.tutorial.step2Title}</h2>
            <p>{t.tutorial.step2Body}</p>
            <div className="tutorial-chain-strip" aria-label="Chain reaction guide">
              {t.tutorial.step2Diagram.map((label, idx) => (
                <React.Fragment key={label}>
                  <span className="tutorial-chain-chip">{label}</span>
                  {idx < 3 && <span aria-hidden="true">↓</span>}
                </React.Fragment>
              ))}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2>{t.tutorial.step3Title}</h2>
            <p>{t.tutorial.step3Body}</p>
          </>
        )}

        {step === 4 && (
          <>
            <h2>{t.tutorial.step4Title}</h2>
            <p>{t.tutorial.step4Body}</p>
          </>
        )}

        {step === 5 && (
          <div className="tutorial-complete-panel">
            <div className="tutorial-celebration-butterflies">
              <ButterflyEmblem size={56} animated />
              <ButterflyEmblem size={40} animated />
            </div>
            <h2>{t.tutorial.step5Title}</h2>
            <ul className="tutorial-summary-list">
              {t.tutorial.step5Summary.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
            <button
              type="button"
              className="btn-primary btn-lg"
              onClick={onComplete}
            >
              {t.tutorial.playTodaysChallenge}
            </button>
          </div>
        )}
      </motion.div>

      <ProgressIndicators
        scores={gameState.scores}
        targets={gameState.targets}
        t={t}
        highlightAll={step === 1}
      />

      <GameBoard
        board={gameState.board}
        scores={gameState.scores}
        selectedAction={selectedAction}
        movesUsed={gameState.moves.length}
        maxMoves={gameState.maxMoves}
        lastEffect={gameState.lastEffect}
        onTileClick={handleTileClick}
        t={t}
        disabled={step === 1 || step === 5}
        guidedCoord={guided?.coord ?? null}
      />

      {step >= 2 && step <= 4 && guided && (
        <ActionToolbar
          selectedAction={selectedAction}
          onSelectAction={(action) => {
            soundService.playSelect();
            setSelectedAction(action);
          }}
          movesUsed={gameState.moves.length}
          maxMoves={gameState.maxMoves}
          canUndo={false}
          onUndo={() => {}}
          onReset={() => {}}
          onFinish={() => {}}
          t={t}
          guidedAction={guided.action}
          hideSecondaryControls
        />
      )}
    </section>
  );
};
