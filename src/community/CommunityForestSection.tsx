import React from 'react';
import type { CommunityForestState } from '../game/engine/apiTypes';
import { CommunityForestDiorama } from '../community/CommunityForestDiorama';

interface CommunityForestSectionProps {
  forest: CommunityForestState | null;
  error?: string | null;
}

export const CommunityForestSection: React.FC<CommunityForestSectionProps> = ({
  forest,
  error,
}) => {
  return (
    <section className="community-forest-card" aria-label="Community Forest">
      <div className="community-header">
        <div>
          <span className="section-eyebrow">TODAY'S COMMUNITY MISSION</span>
          <h3>Restore the Butterfly Forest</h3>
        </div>
        {forest && (
          <div className="community-progress-readout">
            <strong>
              {forest.contributionsCount} / {forest.goal}
            </strong>
            <span> ({forest.progressPercent}%)</span>
          </div>
        )}
      </div>

      {error && !forest && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      {forest && (
        <>
          <div className="forest-diorama-wrap">
            <CommunityForestDiorama
              progressPercent={forest.progressPercent}
              completed={forest.completed}
            />
          </div>

          <div
            className="community-bar-track"
            role="progressbar"
            aria-valuenow={forest.contributionsCount}
            aria-valuemin={0}
            aria-valuemax={forest.goal}
            aria-label="Community Forest restoration progress"
          >
            <div
              className="community-bar-fill"
              style={{ width: `${Math.min(100, forest.progressPercent)}%` }}
            />
          </div>

          <div className="community-stats-grid">
            <div className="comm-stat">
              <span className="comm-stat-val">{forest.treesPlanted}</span>
              <span className="comm-stat-lbl">Trees Planted</span>
            </div>
            <div className="comm-stat">
              <span className="comm-stat-val">{forest.flowersPlanted}</span>
              <span className="comm-stat-lbl">Flowers Planted</span>
            </div>
            <div className="comm-stat">
              <span className="comm-stat-val">{forest.riversRestored}</span>
              <span className="comm-stat-lbl">Rivers Restored</span>
            </div>
            <div className="comm-stat">
              <span className="comm-stat-val">{forest.reservoirsBuilt}</span>
              <span className="comm-stat-lbl">Reservoirs Built</span>
            </div>
            <div className="comm-stat">
              <span className="comm-stat-val">{forest.farmlandRestored}</span>
              <span className="comm-stat-lbl">Farmland Restored</span>
            </div>
            <div className="comm-stat">
              <span className="comm-stat-val">{forest.successfulEcosystems}</span>
              <span className="comm-stat-lbl">Ecosystems Restored</span>
            </div>
          </div>
        </>
      )}
    </section>
  );
};
