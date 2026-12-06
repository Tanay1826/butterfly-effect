import React from 'react';

interface CommunityForestDioramaProps {
  progressPercent: number;
  completed: boolean;
}

export const CommunityForestDiorama: React.FC<CommunityForestDioramaProps> = ({
  progressPercent,
  completed,
}) => {
  const stage25 = progressPercent >= 25;
  const stage50 = progressPercent >= 50;
  const stage75 = progressPercent >= 75;
  const stage100 = completed || progressPercent >= 100;

  // Interpolate ground tone smoothly across milestones
  const groundFill = stage50 ? '#B7DD8E' : stage25 ? '#C8DB9B' : '#DEC39C';
  const hillFill = stage50 ? '#73A942' : stage25 ? '#97BD68' : '#C9A87D';

  return (
    <svg
      viewBox="0 0 640 200"
      className="forest-diorama-svg"
      role="img"
      aria-label={`Community Forest restoration diorama at ${progressPercent}% progress`}
    >
      <defs>
        <linearGradient id="forestSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stage75 ? '#83C5E8' : '#BCE0F2'} />
          <stop offset="100%" stopColor="#FFF8E7" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width="640" height="200" rx="16" fill="url(#forestSky)" />

      {/* Sun */}
      <circle
        cx="560"
        cy="42"
        r={stage100 ? 24 : 18}
        fill="#F4C95D"
        opacity={stage50 ? 0.95 : 0.65}
      />

      {/* Slowly moving clouds */}
      <g className="anim-cloud-drift" opacity="0.85">
        <ellipse cx="130" cy="40" rx="34" ry="13" fill="#FFF8E7" />
        <ellipse cx="152" cy="34" rx="22" ry="12" fill="#FFF8E7" />
        <ellipse cx="380" cy="32" rx="38" ry="13" fill="#FFF8E7" />
        <ellipse cx="404" cy="27" rx="22" ry="11" fill="#FFF8E7" />
      </g>

      {/* Rolling Hills */}
      <path d="M0 142Q150 96 310 132T640 120V200H0Z" fill={hillFill} />
      <path d="M0 156Q210 124 410 152T640 145V200H0Z" fill={groundFill} />

      {/* 0% dry patches when under 25% */}
      {!stage25 && (
        <g stroke="#A67C52" strokeWidth="2" strokeLinecap="round" opacity="0.65">
          <path d="M120 172L136 164L145 175" />
          <path d="M310 170L325 162L338 172" />
          <path d="M490 174L508 166L516 176" />
        </g>
      )}

      {/* 50% Flowing River appears */}
      {stage50 && (
        <g>
          <path
            d="M270 130C295 148 255 168 300 200H365C322 170 354 148 315 129Z"
            fill="#3498DB"
          />
          <path
            d="M294 145Q310 156 300 170Q292 182 325 196"
            stroke="#83C5E8"
            strokeWidth="3"
            fill="none"
            className="anim-water-ripple"
          />
        </g>
      )}

      {/* 25% Small Trees begin growing */}
      {stage25 && (
        <g>
          {[
            { x: 92, y: 146, s: stage75 ? 1.15 : 0.78 },
            { x: 195, y: 150, s: stage75 ? 1.2 : 0.82 },
            { x: 465, y: 148, s: stage75 ? 1.1 : 0.78 },
          ].map((t, idx) => (
            <g key={idx} transform={`translate(${t.x}, ${t.y}) scale(${t.s})`} className="anim-sway">
              <rect x="-4" y="-12" width="8" height="24" rx="2" fill="#A67C52" />
              <circle cx="0" cy="-24" r="18" fill="#214E34" />
              <circle cx="-11" cy="-16" r="12" fill="#2E6B47" />
              <circle cx="11" cy="-16" r="12" fill="#73A942" />
            </g>
          ))}
        </g>
      )}

      {/* 75% Larger Trees & Active Bees */}
      {stage75 && (
        <g>
          {[
            { x: 540, y: 145, s: 1.25 },
            { x: 385, y: 142, s: 1.05 },
          ].map((t, idx) => (
            <g key={`big-${idx}`} transform={`translate(${t.x}, ${t.y}) scale(${t.s})`} className="anim-sway">
              <rect x="-5" y="-12" width="10" height="28" rx="2" fill="#A67C52" />
              <circle cx="0" cy="-28" r="21" fill="#214E34" />
              <circle cx="-13" cy="-18" r="13" fill="#73A942" />
              <circle cx="12" cy="-20" r="14" fill="#2E6B47" />
            </g>
          ))}
          {/* Active Bees */}
          <g className="anim-bee-orbit">
            <g transform="translate(150,115)">
              <ellipse cx="0" cy="0" rx="5" ry="3.2" fill="#F4C95D" stroke="#214E34" strokeWidth="1.2" />
              <ellipse cx="-1" cy="-4" rx="3.5" ry="2.2" fill="#FFF8E7" />
            </g>
            <g transform="translate(425,112)">
              <ellipse cx="0" cy="0" rx="5" ry="3.2" fill="#F4C95D" stroke="#214E34" strokeWidth="1.2" />
              <ellipse cx="-1" cy="-4" rx="3.5" ry="2.2" fill="#FFF8E7" />
            </g>
          </g>
        </g>
      )}

      {/* 50%+ Blooming Flowers */}
      {stage50 && (
        <g>
          {[135, 165, 240, 415, 440, 505, 575].map((x, idx) => (
            <g key={x} transform={`translate(${x}, ${168 + (idx % 2) * 8})`}>
              <line x1="0" y1="0" x2="0" y2="12" stroke="#214E34" strokeWidth="2" />
              <circle
                cx="0"
                cy="0"
                r="4.5"
                fill={idx % 3 === 0 ? '#F4C95D' : idx % 3 === 1 ? '#FFF8E7' : '#83C5E8'}
              />
              <circle cx="0" cy="0" r="1.8" fill="#A67C52" />
            </g>
          ))}
        </g>
      )}

      {/* 100% Flying Butterflies */}
      {stage100 && (
        <g className="bf-flutter">
          {[
            { x: 220, y: 78, c: '#F4C95D' },
            { x: 350, y: 68, c: '#83C5E8' },
            { x: 495, y: 84, c: '#F4C95D' },
          ].map((b, idx) => (
            <g key={idx} transform={`translate(${b.x}, ${b.y})`}>
              <path d="M0 0C-8 -9 -15 -5 -12 3C-9 7 -3 5 0 2Z" fill={b.c} stroke="#214E34" strokeWidth="1.2" />
              <path d="M0 0C8 -9 15 -5 12 3C9 7 3 5 0 2Z" fill={b.c} stroke="#214E34" strokeWidth="1.2" />
              <line x1="0" y1="-4" x2="0" y2="6" stroke="#214E34" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          ))}
        </g>
      )}

      {/* Milestone Badges along bottom edge */}
      {[25, 50, 75, 100].map((m) => {
        const reached = progressPercent >= m || (m === 100 && completed);
        const x = (m / 100) * 560 + 40;
        return (
          <g key={m} transform={`translate(${x}, 186)`}>
            <circle
              cx="0"
              cy="0"
              r="9"
              fill={reached ? '#214E34' : '#FFF8E7'}
              stroke="#214E34"
              strokeWidth="1.5"
            />
            <text
              x="0"
              y="3"
              textAnchor="middle"
              fontSize="7.5"
              fontWeight="700"
              fill={reached ? '#FFF8E7' : '#214E34'}
            >
              {m}%
            </text>
          </g>
        );
      })}
    </svg>
  );
};
