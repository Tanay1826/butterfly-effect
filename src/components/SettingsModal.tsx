import React, { useState } from 'react';
import type {
  CommunityContext,
  PresentationMode,
} from '../platform/interfaces/PlatformAdapter';
import type { Language } from '../localization/translations';

interface SettingsModalProps {
  open: boolean;
  displayName: string;
  language: Language;
  soundEnabled: boolean;
  presentationMode: PresentationMode;
  communityContext: CommunityContext;
  onSaveName: (name: string) => Promise<void>;
  onChangeLanguage: (lang: Language) => void;
  onToggleSound: () => void;
  onChangePresentationMode: (mode: PresentationMode) => void;
  onReplayTutorial: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  displayName,
  language,
  soundEnabled,
  presentationMode,
  communityContext,
  onSaveName,
  onChangeLanguage,
  onToggleSound,
  onChangePresentationMode,
  onReplayTutorial,
  onClose,
}) => {
  const [nameInput, setNameInput] = useState(displayName);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  if (!open) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveName(nameInput);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="settings-modal-title">Settings & Preferences</h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close Settings"
          >
            ✕
          </button>
        </div>

        <div className="modal-body settings-body">
          <form onSubmit={handleSave} className="settings-section">
            <label htmlFor="player-name-input" className="settings-label">
              Public Display Name (for Leaderboard)
            </label>
            <div className="settings-name-row">
              <input
                id="player-name-input"
                type="text"
                maxLength={28}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="text-input"
              />
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
            {savedNotice && <span className="saved-hint">✓ Name updated</span>}
          </form>

          <div className="settings-section">
            <span className="settings-label">Instruction Language</span>
            <div className="lang-tabs-bar">
              <button
                type="button"
                className={`lang-tab ${language === 'en' ? 'lang-tab--active' : ''}`}
                onClick={() => onChangeLanguage('en')}
              >
                English
              </button>
              <button
                type="button"
                className={`lang-tab lang-hi ${language === 'hi' ? 'lang-tab--active' : ''}`}
                onClick={() => onChangeLanguage('hi')}
              >
                हिंदी (Hindi)
              </button>
            </div>
          </div>

          <div className="settings-section settings-row-between">
            <div>
              <span className="settings-label">Organic Sound Effects</span>
              <p className="settings-desc">Muted by default; synthesized locally via Web Audio.</p>
            </div>
            <button
              type="button"
              className="btn-secondary"
              onClick={onToggleSound}
            >
              {soundEnabled ? 'Sound On' : 'Muted'}
            </button>
          </div>

          <div className="settings-section">
            <span className="settings-label">Interactive Post Presentation Mode</span>
            <p className="settings-desc">
              Switch between Full Interactive Game and Compact Interactive Post Preview.
            </p>
            <div className="lang-tabs-bar">
              <button
                type="button"
                className={`lang-tab ${presentationMode === 'full' ? 'lang-tab--active' : ''}`}
                onClick={() => onChangePresentationMode('full')}
              >
                Full Game
              </button>
              <button
                type="button"
                className={`lang-tab ${presentationMode === 'compact' ? 'lang-tab--active' : ''}`}
                onClick={() => onChangePresentationMode('compact')}
              >
                Compact Preview
              </button>
            </div>
          </div>

          <div className="settings-section platform-context-box">
            <span className="settings-label">Platform Adapter Status</span>
            <p className="settings-desc">
              Community: <strong>r/{communityContext.communityName}</strong>{' '}
              ({communityContext.isSimulated ? 'Simulated Local Context' : 'Live Platform'})
            </p>
            <p className="settings-desc">
              Live Reddit/Devvit Deployment:{' '}
              <strong>
                {communityContext.liveIntegrationVerified
                  ? 'Verified'
                  : 'Not Connected (Local Development Mode)'}
              </strong>
            </p>
          </div>

          <div className="settings-section">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                onClose();
                onReplayTutorial();
              }}
            >
              Replay Interactive Tutorial
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
