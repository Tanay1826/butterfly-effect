import React from 'react';
import type { AchievementId } from '../game/engine/apiTypes';

export const AchievementBadgeSvg: React.FC<{
  id: AchievementId;
  unlocked: boolean;
  size?: number;
}> = ({ id, unlocked, size = 54 }) => {
  const ringColor = unlocked ? '#F4C95D' : '#B9C4B8';
  const bgColor = unlocked ? '#FFF8E7' : '#E9EDE6';
  const strokeColor = unlocked ? '#214E34' : '#7D8B7E';

  const renderEmblem = () => {
    switch (id) {
      case 'FIRST_FLUTTER':
        return (
          <g>
            <path d="M24 24C18 15 10 15 11 22C12 27 19 28 24 26Z" fill={unlocked ? '#83C5E8' : '#C8D1C7'} stroke={strokeColor} strokeWidth="1.4" />
            <path d="M24 24C30 15 38 15 37 22C36 27 29 28 24 26Z" fill={unlocked ? '#F4C95D' : '#C8D1C7'} stroke={strokeColor} strokeWidth="1.4" />
            <line x1="24" y1="18" x2="24" y2="33" stroke={strokeColor} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        );
      case 'GREEN_GUARDIAN':
        return (
          <g>
            <rect x="22" y="25" width="4" height="10" rx="1" fill={unlocked ? '#A67C52' : '#9AA398'} />
            <circle cx="24" cy="20" r="8" fill={unlocked ? '#73A942' : '#BAC4B8'} stroke={strokeColor} strokeWidth="1.4" />
            <circle cx="19" cy="23" r="5" fill={unlocked ? '#214E34' : '#9AA398'} />
            <circle cx="29" cy="23" r="5" fill={unlocked ? '#214E34' : '#9AA398'} />
          </g>
        );
      case 'POLLINATOR_PROTECTOR':
        return (
          <g>
            <ellipse cx="24" cy="25" rx="8" ry="6" fill={unlocked ? '#F4C95D' : '#C8D1C7'} stroke={strokeColor} strokeWidth="1.4" />
            <path d="M21 19V31M27 19V31" stroke={strokeColor} strokeWidth="1.6" />
            <ellipse cx="21" cy="17" rx="4" ry="2.5" fill="#FFF8E7" stroke={strokeColor} strokeWidth="1.1" />
            <ellipse cx="27" cy="17" rx="4" ry="2.5" fill="#FFF8E7" stroke={strokeColor} strokeWidth="1.1" />
          </g>
        );
      case 'WATER_KEEPER':
        return (
          <path
            d="M24 12C24 12 16 21 16 26.5C16 31 19.6 34.5 24 34.5C28.4 34.5 32 31 32 26.5C32 21 24 12 24 12Z"
            fill={unlocked ? '#3498DB' : '#B9C4B8'}
            stroke={strokeColor}
            strokeWidth="1.5"
          />
        );
      case 'NATURES_ALLY':
        return (
          <g>
            <path d="M14 31C14 20 20 14 33 14C33 25 26 31 14 31Z" fill={unlocked ? '#73A942' : '#BAC4B8'} stroke={strokeColor} strokeWidth="1.5" />
            <path d="M14 31L29 17" stroke="#FFF8E7" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        );
      case 'MASTER_OF_BALANCE':
        return (
          <g>
            <line x1="15" y1="20" x2="33" y2="20" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
            <line x1="24" y1="14" x2="24" y2="34" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
            <circle cx="16" cy="27" r="4" fill={unlocked ? '#83C5E8' : '#C8D1C7'} stroke={strokeColor} strokeWidth="1.2" />
            <circle cx="32" cy="27" r="4" fill={unlocked ? '#F4C95D' : '#C8D1C7'} stroke={strokeColor} strokeWidth="1.2" />
          </g>
        );
      case 'ECOSYSTEM_RESTORER':
        return (
          <g>
            <circle cx="24" cy="24" r="10" fill={unlocked ? '#CDE7B0' : '#CFD6CE'} stroke={strokeColor} strokeWidth="1.5" />
            <path d="M19 24.5L22.5 28L30 19.5" stroke={strokeColor} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case 'PERFECT_BUTTERFLY_EFFECT':
        return (
          <path
            d="M24 12L27.2 19.2L35 20.1L29.1 25.4L30.8 33L24 29L17.2 33L18.9 25.4L13 20.1L20.8 19.2Z"
            fill={unlocked ? '#F4C95D' : '#C8D1C7'}
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        );
      case 'DAILY_CHAMPION':
      case 'GOLDEN_BUTTERFLY':
        return (
          <g>
            <path
              d="M15 28L17 17L24 22L31 17L33 28Z"
              fill={unlocked ? '#F4C95D' : '#C8D1C7'}
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <rect x="15" y="29" width="18" height="4" rx="1.5" fill={unlocked ? '#73A942' : '#9AA398'} />
          </g>
        );
      case 'NATURES_ELITE':
      case 'TOP_TEN_GUARDIAN':
        return (
          <g>
            <circle cx="24" cy="24" r="9" fill={unlocked ? '#83C5E8' : '#C8D1C7'} stroke={strokeColor} strokeWidth="1.5" />
            <circle cx="24" cy="24" r="4" fill={unlocked ? '#FFF8E7' : '#E2E6E1'} />
          </g>
        );
      case 'COMMUNITY_HERO':
        return (
          <g>
            <circle cx="19" cy="25" r="5" fill={unlocked ? '#73A942' : '#BAC4B8'} stroke={strokeColor} strokeWidth="1.2" />
            <circle cx="29" cy="25" r="5" fill={unlocked ? '#3498DB' : '#BAC4B8'} stroke={strokeColor} strokeWidth="1.2" />
            <circle cx="24" cy="18" r="5.5" fill={unlocked ? '#F4C95D' : '#C8D1C7'} stroke={strokeColor} strokeWidth="1.2" />
          </g>
        );
    }
  };

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill={bgColor} stroke={ringColor} strokeWidth="3" />
      <circle cx="24" cy="24" r="17" stroke={strokeColor} strokeWidth="1" strokeDasharray="3 2" opacity="0.45" />
      {renderEmblem()}
    </svg>
  );
};
