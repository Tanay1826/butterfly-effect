import React from 'react';
import { ButterflyEmblem } from '../assets/ButterflyLogo';
import { TRANSLATIONS, type Language } from '../localization/translations';

interface WelcomeModalProps {
  open: boolean;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onStartTutorial: () => void;
  onSkipTutorial: () => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({
  open,
  language,
  onChangeLanguage,
  onStartTutorial,
  onSkipTutorial,
}) => {
  if (!open) return null;

  const t = TRANSLATIONS[language];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-title"
    >
      <div className={`modal-card welcome-card ${language === 'hi' ? 'lang-hi' : ''}`} lang={language}>
        <div className="welcome-emblem-wrap">
          <ButterflyEmblem size={68} animated />
        </div>
        <h2 id="welcome-title" className="welcome-title">
          {t.welcome.title}
        </h2>
        <p className="welcome-desc">{t.welcome.description}</p>

        <div className="welcome-lang-box">
          <span className="welcome-lang-label">{t.welcome.languageLabel}</span>
          <div className="lang-tabs-bar" role="tablist" aria-label="Language selection">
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
        </div>

        <div className="welcome-actions">
          <button
            type="button"
            className="btn-primary btn-lg"
            onClick={onStartTutorial}
          >
            {t.welcome.startTutorial}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={onSkipTutorial}
          >
            {t.welcome.skipTutorial}
          </button>
        </div>
      </div>
    </div>
  );
};
