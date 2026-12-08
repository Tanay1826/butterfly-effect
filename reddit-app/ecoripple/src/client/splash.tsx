import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

export const Splash = () => {
  return (
    <div className="flex flex-col justify-center items-center min-h-screen gap-5 px-6 py-8 bg-[#f4f7f2] text-[#1c2b21]">
      <svg
        width="56"
        height="56"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M32 30C24 14 8 10 8 24C8 32 18 36 32 34C46 36 56 32 56 24C56 10 40 14 32 30Z"
          fill="#2E7D5B"
        />
        <path
          d="M32 34C21 36 13 42 15 50C17 56 27 52 32 40C37 52 47 56 49 50C51 42 43 36 32 34Z"
          fill="#6FB98F"
        />
        <rect x="30.5" y="18" width="3" height="28" rx="1.5" fill="#1C2B21" />
      </svg>

      <div className="flex flex-col items-center gap-1.5 text-center max-w-sm">
        <h1 className="text-2xl font-bold tracking-tight">Butterfly Effect</h1>
        <p className="text-sm text-[#4a5d50]">
          One small decision. A completely different world.
        </p>
        {context.username && (
          <p className="text-xs text-[#64786a] mt-1">
            Welcome, {context.username}
          </p>
        )}
      </div>

      <button
        type="button"
        className="bg-[#2e7d5b] hover:bg-[#246348] text-white font-semibold text-sm px-6 py-2.5 rounded-full cursor-pointer transition-colors shadow-sm"
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
      >
        Play Today&apos;s Challenge
      </button>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
