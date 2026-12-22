/**
 * CUBEVERSE — Theme-consistent flat animated pastel cube loader.
 * @author MULWA
 */
import React from 'react';

interface CubeLoaderProps {
  label?: string;
  compact?: boolean;
}

const TILE_COLORS = [
  '#FF6B9D',
  '#FACC15',
  '#38BDF8',
  '#34D399',
  '#FFFDF7',
  '#FB923C',
  '#A78BFA',
  '#FF6B9D',
  '#FACC15',
];

export const CubeLoader: React.FC<CubeLoaderProps> = ({
  label = 'Loading…',
  compact = false,
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={`flex flex-col items-center justify-center gap-4 ${
        compact ? 'py-10' : 'min-h-[calc(100vh-140px)] px-4 py-16'
      }`}
    >
      <div className="cv-loader-bob relative flex flex-col items-center">
        {/* Sprout */}
        <svg viewBox="0 0 36 14" fill="none" className="w-9 h-3.5 -mb-0.5" aria-hidden="true">
          <path d="M18 14V5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="text-[#1A2238] dark:text-[#FFFDF7]" />
          <path d="M18 7C13.5 1 7.5 2.5 8.5 7.5C9.5 10.2 14.2 9.4 18 7Z" fill="#34D399" stroke="#1A2238" strokeWidth="2" strokeLinejoin="round" />
          <path d="M18 7C22.5 1 28.5 2.5 27.5 7.5C26.5 10.2 21.8 9.4 18 7Z" fill="#6EE7B7" stroke="#1A2238" strokeWidth="2" strokeLinejoin="round" />
        </svg>

        {/* Flat 3x3 animated cube tiles */}
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl border-2 border-[#1A2238] dark:border-white/30 bg-[#FFFDF7] dark:bg-[#1E2542] p-2">
          {TILE_COLORS.map((color, idx) => (
            <span
              key={idx}
              style={{
                backgroundColor: color,
                animationDelay: `${idx * 75}ms`,
              }}
              className="cv-tile-wave relative flex h-5 w-5 items-center justify-center rounded-[5px] border-2 border-[#1A2238]"
            >
              {idx === 4 && (
                <svg viewBox="0 0 16 12" fill="none" className="w-3.5 h-2.5" aria-hidden="true">
                  <circle cx="4.5" cy="4.5" r="1.3" fill="#1A2238" />
                  <circle cx="11.5" cy="4.5" r="1.3" fill="#1A2238" />
                  <path d="M5.6 7.8C6.6 9.3 9.4 9.3 10.4 7.8" stroke="#1A2238" strokeWidth="1.5" strokeLinecap="round" />
                  <ellipse cx="3" cy="7.2" rx="1.2" ry="0.7" fill="#FF6B9D" />
                  <ellipse cx="13" cy="7.2" rx="1.2" ry="0.7" fill="#FF6B9D" />
                </svg>
              )}
            </span>
          ))}
        </div>
      </div>

      <span className="font-display text-sm font-extrabold tracking-tight text-[#1A2238] dark:text-[#FFFDF7]">
        {label}
      </span>
    </div>
  );
};
