import React from 'react';
import type { ActionType, TileType } from '../game/engine/types';

export interface TileVisualState {
  active?: boolean;
  watered?: boolean;
  pollinated?: boolean;
  supplied?: boolean;
  justPlaced?: boolean;
}

export const TileIllustration: React.FC<{
  tile: TileType;
  visual?: TileVisualState;
}> = ({ tile, visual = {} }) => {
  switch (tile) {
    case 'G':
      return (
        <svg viewBox="0 0 80 80" className="tile-svg" aria-hidden="true">
          <rect width="80" height="80" rx="10" fill="#CDE7B0" />
          <path d="M8 62Q24 54 40 62T72 60V74H8Z" fill="#B5DB91" />
          {/* Gentle grass tufts */}
          <path d="M22 48L20 39M22 48L25 40M22 48L27 44" stroke="#73A942" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M54 34L52 26M54 34L57 27" stroke="#73A942" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M40 58L38 50M40 58L43 51" stroke="#5A8F32" strokeWidth="2" strokeLinecap="round" />
          <circle cx="31" cy="29" r="2.2" fill="#FFF8E7" opacity="0.85" />
          <circle cx="60" cy="52" r="1.8" fill="#F4C95D" opacity="0.85" />
        </svg>
      );

    case 'D':
      return (
        <svg viewBox="0 0 80 80" className="tile-svg" aria-hidden="true">
          <rect width="80" height="80" rx="10" fill="#DFC39D" />
          <path d="M6 56Q28 50 48 58T74 54V74H6Z" fill="#CFA97E" />
          {/* Cracked parched earth */}
          <path
            d="M18 24L30 33L25 46M30 33L44 29L56 38M44 29L48 16M56 38L65 34M56 38L52 52M25 46L15 53"
            stroke="#8B633F"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="62" cy="21" r="2.5" fill="#A67C52" opacity="0.55" />
          <circle cx="22" cy="60" r="2" fill="#A67C52" opacity="0.55" />
        </svg>
      );

    case 'T':
      return (
        <svg
          viewBox="0 0 80 80"
          className={`tile-svg ${visual.justPlaced ? 'anim-plant-tree' : ''}`}
          aria-hidden="true"
        >
          <rect width="80" height="80" rx="10" fill="#BCE09C" />
          <ellipse cx="40" cy="64" rx="18" ry="6" fill="#214E34" opacity="0.18" />
          {/* Trunk */}
          <path
            d="M36 63L37 42H43L44 63Z"
            fill="#A67C52"
            stroke="#6E4E30"
            strokeWidth="1.5"
          />
          <path d="M40 48L33 41M40 46L47 40" stroke="#6E4E30" strokeWidth="2" strokeLinecap="round" />
          {/* Swaying Leafy Canopy */}
          <g className="anim-sway">
            <circle cx="40" cy="30" r="16" fill="#214E34" />
            <circle cx="29" cy="36" r="11" fill="#2E6B47" />
            <circle cx="51" cy="36" r="11" fill="#2E6B47" />
            <circle cx="40" cy="24" r="11" fill="#73A942" />
            <circle cx="35" cy="21" r="4" fill="#CDE7B0" opacity="0.6" />
          </g>
          {visual.justPlaced && (
            <g className="anim-sparkle">
              <circle cx="18" cy="22" r="2.4" fill="#73A942" />
              <circle cx="62" cy="24" r="2.2" fill="#F4C95D" />
              <circle cx="58" cy="48" r="2" fill="#CDE7B0" />
            </g>
          )}
        </svg>
      );

    case 'F':
      return (
        <svg
          viewBox="0 0 80 80"
          className={`tile-svg ${visual.justPlaced ? 'anim-bloom-flower' : ''}`}
          aria-hidden="true"
        >
          <rect width="80" height="80" rx="10" fill="#CDE7B0" />
          <g className="anim-sway-gentle">
            {/* Stems */}
            <path d="M26 60Q25 46 27 36" stroke="#214E34" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M44 62Q46 46 43 30" stroke="#214E34" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M58 60Q59 48 56 40" stroke="#214E34" strokeWidth="2" strokeLinecap="round" />
            {/* Leaves */}
            <ellipse cx="38" cy="52" rx="5" ry="2.4" transform="rotate(-25 38 52)" fill="#73A942" />
            <ellipse cx="49" cy="50" rx="5" ry="2.4" transform="rotate(25 49 50)" fill="#73A942" />
            {/* Flower 1 - Coral/Cream */}
            <g transform="translate(27,34)">
              <circle cx="0" cy="-6" r="4" fill="#FFF8E7" />
              <circle cx="6" cy="-1" r="4" fill="#FFF8E7" />
              <circle cx="4" cy="5" r="4" fill="#FFF8E7" />
              <circle cx="-4" cy="5" r="4" fill="#FFF8E7" />
              <circle cx="-6" cy="-1" r="4" fill="#FFF8E7" />
              <circle cx="0" cy="0" r="3.5" fill="#F4C95D" />
            </g>
            {/* Flower 2 - Golden */}
            <g transform="translate(43,27)">
              <circle cx="0" cy="-7" r="4.5" fill="#F4C95D" />
              <circle cx="7" cy="-2" r="4.5" fill="#F4C95D" />
              <circle cx="4.5" cy="6" r="4.5" fill="#F4C95D" />
              <circle cx="-4.5" cy="6" r="4.5" fill="#F4C95D" />
              <circle cx="-7" cy="-2" r="4.5" fill="#F4C95D" />
              <circle cx="0" cy="0" r="3.8" fill="#A67C52" />
            </g>
            {/* Flower 3 - Sky Blue */}
            <g transform="translate(56,39)">
              <circle cx="0" cy="-5" r="3.5" fill="#83C5E8" />
              <circle cx="5" cy="-1" r="3.5" fill="#83C5E8" />
              <circle cx="3" cy="4.5" r="3.5" fill="#83C5E8" />
              <circle cx="-3" cy="4.5" r="3.5" fill="#83C5E8" />
              <circle cx="-5" cy="-1" r="3.5" fill="#83C5E8" />
              <circle cx="0" cy="0" r="2.8" fill="#F4C95D" />
            </g>
          </g>
        </svg>
      );

    case 'B':
      return (
        <svg viewBox="0 0 80 80" className="tile-svg" aria-hidden="true">
          <rect
            width="80"
            height="80"
            rx="10"
            fill={visual.active ? '#E4F1BE' : '#D4E4B4'}
          />
          {visual.active && (
            <circle cx="40" cy="40" r="31" fill="#F4C95D" opacity="0.22" className="anim-pulse-soft" />
          )}
          {/* Wooden Beehive Post */}
          <rect x="37" y="50" width="6" height="16" rx="2" fill="#A67C52" />
          {/* Hive Body */}
          <ellipse cx="40" cy="36" rx="14" ry="16" fill="#F4C95D" stroke="#A67C52" strokeWidth="1.8" />
          <path d="M27 32H53M26 39H54M29 46H51" stroke="#A67C52" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="40" cy="42" rx="3.6" ry="4.5" fill="#214E34" />
          {/* Bees (orbiting when active, resting when inactive) */}
          <g className={visual.active ? 'anim-bee-orbit' : ''}>
            <g transform="translate(19,21)">
              <ellipse cx="0" cy="-3" rx="3.2" ry="2" fill="#FFF8E7" opacity="0.9" />
              <ellipse cx="0" cy="0" rx="4.2" ry="2.8" fill="#F4C95D" stroke="#214E34" strokeWidth="1.1" />
              <line x1="-1" y1="-2.5" x2="-1" y2="2.5" stroke="#214E34" strokeWidth="1.2" />
              <line x1="1.5" y1="-2.5" x2="1.5" y2="2.5" stroke="#214E34" strokeWidth="1.2" />
            </g>
            {visual.active && (
              <g transform="translate(60,24)">
                <ellipse cx="0" cy="-3" rx="3.2" ry="2" fill="#FFF8E7" opacity="0.9" />
                <ellipse cx="0" cy="0" rx="4.2" ry="2.8" fill="#F4C95D" stroke="#214E34" strokeWidth="1.1" />
                <line x1="-1" y1="-2.5" x2="-1" y2="2.5" stroke="#214E34" strokeWidth="1.2" />
                <line x1="1.5" y1="-2.5" x2="1.5" y2="2.5" stroke="#214E34" strokeWidth="1.2" />
              </g>
            )}
          </g>
        </svg>
      );

    case 'C':
      return (
        <svg
          viewBox="0 0 80 80"
          className={`tile-svg ${visual.justPlaced ? 'anim-sprout-farm' : ''}`}
          aria-hidden="true"
        >
          <rect width="80" height="80" rx="10" fill={visual.watered ? '#C8E19E' : '#D5D89B'} />
          {/* Soil rows */}
          <rect x="10" y="16" width="60" height="50" rx="8" fill="#A67C52" />
          <path d="M14 29H66M14 42H66M14 55H66" stroke="#7E5B38" strokeWidth="3" strokeLinecap="round" />
          {/* Crop sprouts along rows */}
          {[22, 34, 46, 58].map((x) => (
            <g key={`r1-${x}`}>
              <path d={`M${x} 28V20`} stroke="#73A942" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx={x} cy="19" r="3" fill={visual.pollinated ? '#F4C95D' : '#CDE7B0'} />
            </g>
          ))}
          {[22, 34, 46, 58].map((x) => (
            <g key={`r2-${x}`}>
              <path d={`M${x} 41V33`} stroke="#73A942" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx={x} cy="32" r="3" fill={visual.pollinated ? '#F4C95D' : '#CDE7B0'} />
            </g>
          ))}
          {[22, 34, 46, 58].map((x) => (
            <g key={`r3-${x}`}>
              <path d={`M${x} 54V46`} stroke="#73A942" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx={x} cy="45" r="3" fill={visual.pollinated ? '#F4C95D' : '#CDE7B0'} />
            </g>
          ))}
          {/* Water droplet badge if irrigated */}
          {visual.watered && (
            <circle cx="64" cy="16" r="5.5" fill="#3498DB" stroke="#FFF8E7" strokeWidth="1.5" />
          )}
          {/* Pollinated golden glow */}
          {visual.pollinated && (
            <rect
              x="8"
              y="14"
              width="64"
              height="54"
              rx="9"
              stroke="#F4C95D"
              strokeWidth="2.4"
              fill="none"
              className="anim-pulse-soft"
            />
          )}
        </svg>
      );

    case 'W':
      return (
        <svg
          viewBox="0 0 80 80"
          className={`tile-svg ${visual.justPlaced ? 'anim-water-fill' : ''}`}
          aria-hidden="true"
        >
          <rect width="80" height="80" rx="10" fill="#BCE09C" />
          <path
            d="M0 24C20 14 34 34 52 24C64 17 72 20 80 24V58C64 66 48 48 30 58C18 64 8 60 0 56Z"
            fill="#3498DB"
          />
          <path
            d="M4 28C22 19 36 38 54 28C65 22 72 24 78 27"
            stroke="#83C5E8"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          {/* Flowing ripple lines */}
          <g className="anim-water-ripple">
            <path d="M14 41Q24 36 34 41" stroke="#FFF8E7" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
            <path d="M44 45Q55 40 66 45" stroke="#FFF8E7" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
          </g>
        </svg>
      );

    case 'R':
      return (
        <svg
          viewBox="0 0 80 80"
          className={`tile-svg ${visual.justPlaced ? 'anim-water-fill' : ''}`}
          aria-hidden="true"
        >
          <rect width="80" height="80" rx="10" fill="#CDE7B0" />
          {/* Stone Reservoir Basin */}
          <rect
            x="12"
            y="18"
            width="56"
            height="46"
            rx="12"
            fill="#A67C52"
            stroke="#214E34"
            strokeWidth="2"
          />
          <rect x="17" y="23" width="46" height="36" rx="8" fill="#3498DB" />
          <g className="anim-water-ripple">
            <ellipse cx="40" cy="41" rx="13" ry="6" stroke="#83C5E8" strokeWidth="2" fill="none" />
            <path d="M26 34H37" stroke="#FFF8E7" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
          </g>
          {/* Wooden sluice accent */}
          <rect x="35" y="13" width="10" height="8" rx="2" fill="#7D5836" />
        </svg>
      );

    case 'H':
      return (
        <svg viewBox="0 0 80 80" className="tile-svg" aria-hidden="true">
          <rect width="80" height="80" rx="10" fill="#CDE7B0" />
          <ellipse cx="40" cy="63" rx="21" ry="5.5" fill="#214E34" opacity="0.16" />
          {/* Chimney */}
          <rect x="50" y="19" width="7" height="14" rx="1.5" fill="#A67C52" />
          {/* Cottage Walls */}
          <rect
            x="20"
            y="36"
            width="40"
            height="26"
            rx="3"
            fill="#FFF8E7"
            stroke="#A67C52"
            strokeWidth="1.8"
          />
          {/* Roof */}
          <path
            d="M14 38L40 16L66 38Z"
            fill="#A67C52"
            stroke="#214E34"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Door & Window */}
          <rect x="35" y="45" width="10" height="17" rx="2" fill="#7D5836" />
          <rect x="24" y="43" width="7" height="7" rx="1.5" fill="#83C5E8" stroke="#A67C52" strokeWidth="1.2" />
          <rect x="49" y="43" width="7" height="7" rx="1.5" fill="#83C5E8" stroke="#A67C52" strokeWidth="1.2" />
          {/* Water supplied indicator */}
          {visual.supplied && (
            <g transform="translate(57,12)">
              <circle cx="8" cy="8" r="8" fill="#3498DB" stroke="#FFF8E7" strokeWidth="1.5" />
              <path d="M8 3.5C8 3.5 4.5 7.5 4.5 9.8C4.5 11.7 6.1 13 8 13C9.9 13 11.5 11.7 11.5 9.8C11.5 7.5 8 3.5 8 3.5Z" fill="#FFF8E7" />
            </g>
          )}
        </svg>
      );
  }
};

export const ActionCardIllustration: React.FC<{ action: ActionType }> = ({
  action,
}) => {
  const tileMap: Record<ActionType, TileType> = {
    PLANT_TREE: 'T',
    ADD_FLOWERS: 'F',
    RESTORE_RIVER: 'W',
    BUILD_RESERVOIR: 'R',
    RESTORE_FARMLAND: 'C',
  };
  return <TileIllustration tile={tileMap[action]} />;
};
