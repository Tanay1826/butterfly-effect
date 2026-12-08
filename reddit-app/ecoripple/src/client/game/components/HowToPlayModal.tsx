import React, { useEffect } from 'react';
import { ActionCardIllustration, TileIllustration } from '../assets/TileIllustrations';
import { ButterflyEmblem } from '../assets/ButterflyLogo';
import { TRANSLATIONS, type Language } from '../localization/translations';

interface HowToPlayModalProps {
  open: boolean;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onClose: () => void;
  onReplayTutorial: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({
  open,
  language,
  onChangeLanguage,
  onClose,
  onReplayTutorial,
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

  const content = TRANSLATIONS[language].howToPlay;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-to-play-title"
      onClick={onClose}
    >
      <div
        className={`modal-card modal-card--wide ${language === 'hi' ? 'lang-hi' : ''}`}
        lang={language}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title-row">
            <ButterflyEmblem size={30} animated={false} />
            <h2 id="how-to-play-title">{content.title}</h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close How to Play"
          >
            ✕
          </button>
        </div>

        {/* Adjacent Rectangular Language Tabs */}
        <div className="lang-tabs-bar" role="tablist" aria-label="Instruction language">
          <button
            type="button"
            role="tab"
            aria-selected={language === 'en'}
            className={`lang-tab ${language === 'en' ? 'lang-tab--active' : ''}`}
            onClick={() => onChangeLanguage('en')}
          >
            English
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={language === 'hi'}
            className={`lang-tab lang-hi ${language === 'hi' ? 'lang-tab--active' : ''}`}
            onClick={() => onChangeLanguage('hi')}
          >
            हिंदी (Hindi)
          </button>
        </div>

        <div className="modal-body help-sections">
          <section className="help-block">
            <h3>{content.whatIsTitle}</h3>
            <p>{content.whatIsBody}</p>
          </section>

          <section className="help-block">
            <h3>{content.objectiveTitle}</h3>
            <p>{content.objectiveBody}</p>
          </section>

          <section className="help-block">
            <h3>{content.howToPlayTitle}</h3>
            <ol className="help-ordered-list">
              {content.howToPlaySteps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </section>

          <section className="help-block">
            <h3>{content.availableActionsTitle}</h3>
            <div className="help-actions-list">
              {content.availableActions.map((item) => (
                <div key={item.action} className="help-action-row">
                  <div className="help-action-thumb">
                    <ActionCardIllustration action={item.action} />
                  </div>
                  <div>
                    <strong>{item.name}:</strong> {item.desc}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="help-block">
            <h3>{content.understandingTitle}</h3>
            <div className="help-chain-diagram" aria-label="Chain reaction diagram">
              <div className="chain-node">
                <div className="chain-node-icon">
                  <TileIllustration tile="F" />
                </div>
                <span>{content.chainDiagram.flower}</span>
              </div>
              <span className="chain-arrow" aria-hidden="true">→</span>
              <div className="chain-node">
                <div className="chain-node-icon">
                  <TileIllustration tile="B" visual={{ active: true }} />
                </div>
                <span>{content.chainDiagram.bees}</span>
              </div>
              <span className="chain-arrow" aria-hidden="true">→</span>
              <div className="chain-node">
                <div className="chain-node-icon">
                  <TileIllustration tile="C" visual={{ pollinated: true }} />
                </div>
                <span>{content.chainDiagram.pollination}</span>
              </div>
              <span className="chain-arrow" aria-hidden="true">→</span>
              <div className="chain-node chain-node--highlight">
                <span>{content.chainDiagram.food}</span>
              </div>
            </div>
            <ul className="help-bullet-list">
              {content.understandingLines.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </section>

          <section className="help-block">
            <h3>{content.importantRulesTitle}</h3>
            <ul className="help-bullet-list">
              {content.importantRules.map((rule, i) => (
                <li key={i}>{rule}</li>
              ))}
            </ul>
          </section>

          <section className="help-block">
            <h3>{content.scoringTitle}</h3>
            <p>{content.scoringBody}</p>
            <ul className="help-bullet-list">
              {content.scoringFormulas.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </section>

          <section className="help-block">
            <h3>{content.dailyRankingTitle}</h3>
            <ul className="help-bullet-list">
              {content.dailyRankingLines.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </section>

          <section className="help-block">
            <h3>{content.dailyResetTitle}</h3>
            <ul className="help-bullet-list">
              {content.dailyResetLines.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </section>

          <section className="help-block">
            <h3>{content.communityForestTitle}</h3>
            <ul className="help-bullet-list">
              {content.communityForestLines.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </section>

          <section className="help-block">
            <h3>{content.communityVotingTitle}</h3>
            <p>{content.communityVotingBody}</p>
          </section>

          <section className="help-quote-box">
            <strong>{content.rememberTitle}:</strong> {content.rememberQuote}
          </section>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              onClose();
              onReplayTutorial();
            }}
          >
            {content.replayTutorial}
          </button>
          <button type="button" className="btn-primary" onClick={onClose}>
            ✓
          </button>
        </div>
      </div>
    </div>
  );
};
