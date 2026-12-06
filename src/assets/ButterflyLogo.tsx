import React from 'react';

export const ButterflyEmblem: React.FC<{
  size?: number;
  animated?: boolean;
  className?: string;
}> = ({ size = 40, animated = true, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`${animated ? 'bf-flutter' : ''} ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="bfWingUpper" x1="8" y1="10" x2="32" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F4C95D" />
        <stop offset="55%" stopColor="#73A942" />
        <stop offset="100%" stopColor="#214E34" />
      </linearGradient>
      <linearGradient id="bfWingLower" x1="12" y1="32" x2="30" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#83C5E8" />
        <stop offset="100%" stopColor="#3498DB" />
      </linearGradient>
    </defs>
    {/* Left Wings */}
    <g className={animated ? 'bf-wing-left' : ''}>
      <path
        d="M31 30C23 14 7 11 8 24C9 33 21 35 31 33Z"
        fill="url(#bfWingUpper)"
        stroke="#214E34"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M31 33C21 35 12 42 16 50C20 56 29 48 31 38Z"
        fill="url(#bfWingLower)"
        stroke="#214E34"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="17" cy="23" r="3" fill="#FFF8E7" opacity="0.85" />
      <circle cx="21" cy="43" r="2.2" fill="#FFF8E7" opacity="0.85" />
    </g>
    {/* Right Wings */}
    <g className={animated ? 'bf-wing-right' : ''}>
      <path
        d="M33 30C41 14 57 11 56 24C55 33 43 35 33 33Z"
        fill="url(#bfWingUpper)"
        stroke="#214E34"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M33 33C43 35 52 42 48 50C44 56 35 48 33 38Z"
        fill="url(#bfWingLower)"
        stroke="#214E34"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="47" cy="23" r="3" fill="#FFF8E7" opacity="0.85" />
      <circle cx="43" cy="43" r="2.2" fill="#FFF8E7" opacity="0.85" />
    </g>
    {/* Body & Antennae */}
    <rect x="30.2" y="21" width="3.6" height="23" rx="1.8" fill="#214E34" />
    <circle cx="32" cy="20" r="2.4" fill="#214E34" />
    <path d="M31 18C28 13 25 11 22 12" stroke="#214E34" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M33 18C36 13 39 11 42 12" stroke="#214E34" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="22" cy="12" r="1.4" fill="#F4C95D" />
    <circle cx="42" cy="12" r="1.4" fill="#F4C95D" />
  </svg>
);

export const RankingMedalSvg: React.FC<{
  rank: 1 | 2 | 3;
  size?: number;
}> = ({ rank, size = 34 }) => {
  const palette =
    rank === 1
      ? { outer: '#F4C95D', inner: '#FFE89E', stroke: '#A67C52', ribbon: '#214E34' }
      : rank === 2
        ? { outer: '#D4DEE6', inner: '#F4F8FB', stroke: '#7A8C99', ribbon: '#3498DB' }
        : { outer: '#C98C5B', inner: '#E9B98F', stroke: '#7D4E2B', ribbon: '#73A942' };

  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="M12 4H19L21 15H15L12 4Z" fill={palette.ribbon} />
      <path d="M28 4H21L19 15H25L28 4Z" fill={palette.ribbon} opacity="0.85" />
      <circle cx="20" cy="24" r="12" fill={palette.outer} stroke={palette.stroke} strokeWidth="2" />
      <circle cx="20" cy="24" r="8.5" fill={palette.inner} stroke={palette.stroke} strokeWidth="1" />
      <text
        x="20"
        y="28"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill="#214E34"
        fontFamily="inherit"
      >
        {rank}
      </text>
    </svg>
  );
};

export const IndicatorIconSvg: React.FC<{
  kind: 'food' | 'water' | 'biodiversity';
  size?: number;
}> = ({ kind, size = 26 }) => {
  if (kind === 'food') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M16 27V11" stroke="#73A942" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="12" cy="18" rx="4" ry="2.3" transform="rotate(-30 12 18)" fill="#F4C95D" stroke="#A67C52" strokeWidth="1" />
        <ellipse cx="20" cy="18" rx="4" ry="2.3" transform="rotate(30 20 18)" fill="#F4C95D" stroke="#A67C52" strokeWidth="1" />
        <ellipse cx="12.5" cy="12.5" rx="3.8" ry="2.1" transform="rotate(-30 12.5 12.5)" fill="#F4C95D" stroke="#A67C52" strokeWidth="1" />
        <ellipse cx="19.5" cy="12.5" rx="3.8" ry="2.1" transform="rotate(30 19.5 12.5)" fill="#F4C95D" stroke="#A67C52" strokeWidth="1" />
        <ellipse cx="16" cy="7.5" rx="2.4" ry="4" fill="#F4C95D" stroke="#A67C52" strokeWidth="1" />
      </svg>
    );
  }
  if (kind === 'water') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path
          d="M16 5C16 5 8 14.5 8 20C8 24.4 11.6 28 16 28C20.4 28 24 24.4 24 20C24 14.5 16 5 16 5Z"
          fill="#3498DB"
          stroke="#214E34"
          strokeWidth="1.5"
        />
        <path
          d="M12.5 19.5C12.5 22 14 23.8 16.5 24"
          stroke="#FFF8E7"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M7 25C7 14 14 7 25 7C25 18 18 25 7 25Z"
        fill="#73A942"
        stroke="#214E34"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M7 25C12 20 17 15 23 9" stroke="#CDE7B0" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="11" cy="12" r="2.2" fill="#F4C95D" />
    </svg>
  );
};
