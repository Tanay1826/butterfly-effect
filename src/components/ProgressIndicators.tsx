import React from 'react';
import { motion } from 'framer-motion';
import type { EnvironmentalTargets, ScoreBreakdown } from '../game/engine/types';
import { IndicatorIconSvg } from '../assets/ButterflyLogo';
import type { TranslationBundle } from '../localization/translations';

interface ProgressIndicatorsProps {
  scores: ScoreBreakdown;
  targets: EnvironmentalTargets;
  t: TranslationBundle;
  highlightAll?: boolean;
}

export const ProgressIndicators: React.FC<ProgressIndicatorsProps> = ({
  scores,
  targets,
  t,
  highlightAll = false,
}) => {
  const items = [
    {
      key: 'food' as const,
      label: t.foodProduction,
      value: scores.food,
      target: targets.food,
      met: scores.targetsMet.food,
      barColor: '#F4C95D',
      bgTint: 'rgba(244, 201, 93, 0.16)',
    },
    {
      key: 'water' as const,
      label: t.waterSupply,
      value: scores.water,
      target: targets.water,
      met: scores.targetsMet.water,
      barColor: '#3498DB',
      bgTint: 'rgba(52, 152, 219, 0.14)',
    },
    {
      key: 'biodiversity' as const,
      label: t.biodiversity,
      value: scores.biodiversity,
      target: targets.biodiversity,
      met: scores.targetsMet.biodiversity,
      barColor: '#73A942',
      bgTint: 'rgba(115, 169, 66, 0.16)',
    },
  ];

  return (
    <div
      className={`indicators-row ${highlightAll ? 'indicators-row--highlighted' : ''}`}
      aria-label="Environmental progress indicators"
    >
      {items.map((item) => {
        const pct = item.target > 0 ? Math.min(100, (item.value / item.target) * 100) : 100;
        return (
          <div
            key={item.key}
            className={`indicator-card ${item.met ? 'indicator-card--met' : ''}`}
            style={{ backgroundColor: item.met ? 'rgba(205, 231, 176, 0.45)' : item.bgTint }}
          >
            <div className="indicator-head">
              <div className="indicator-title-wrap">
                <IndicatorIconSvg kind={item.key} size={22} />
                <span className="indicator-label">{item.label}</span>
              </div>
              {item.met && (
                <span
                  className="indicator-check"
                  aria-label={`${item.label} target achieved`}
                  title="Target achieved"
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M3 8.5L6.5 12L13 4.5"
                      stroke="#FFF8E7"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              )}
            </div>

            <div className="indicator-score-line">
              <motion.span
                key={item.value}
                initial={{ scale: 1.18, color: '#214E34' }}
                animate={{ scale: 1, color: '#214E34' }}
                transition={{ duration: 0.35 }}
                className="indicator-current"
              >
                {item.value}
              </motion.span>
              <span className="indicator-target">/ {item.target}</span>
            </div>

            <div
              className="indicator-bar-track"
              role="progressbar"
              aria-valuenow={item.value}
              aria-valuemin={0}
              aria-valuemax={item.target}
              aria-label={item.label}
            >
              <motion.div
                className="indicator-bar-fill"
                style={{ backgroundColor: item.barColor }}
                initial={false}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
