/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import React from 'react';

/** Playful minimalist Japanese kawaii chibi inline SVG drawings — ZERO shadows, friendly soft corners */

/** Playful smiling kawaii cube brand logo with winking eye, rosy cheeks, and tiny sprout */
export const KawaiiCubeLogo: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
    {/* Cute tiny sprout on top */}
    <path d="M22 9V4.5" stroke="#1A2238" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M22 5.5C18.5 1.5 13.8 2.8 14.5 6.3C15.2 8.2 18.8 7.5 22 5.5Z" fill="#34D399" stroke="#1A2238" strokeWidth="2" strokeLinejoin="round" />
    <path d="M22 5.5C25.5 1.5 30.2 2.8 29.5 6.3C28.8 8.2 25.2 7.5 22 5.5Z" fill="#6EE7B7" stroke="#1A2238" strokeWidth="2" strokeLinejoin="round" />

    {/* Outer softly rounded cube body */}
    <clipPath id="kawaii-logo-clip">
      <rect x="4" y="9" width="36" height="31" rx="6" />
    </clipPath>
    <g clipPath="url(#kawaii-logo-clip)">
      <rect x="4" y="9" width="12" height="10.3" fill="#FF6B9D" stroke="#1A2238" strokeWidth="1.8" />
      <rect x="16" y="9" width="12" height="10.3" fill="#FACC15" stroke="#1A2238" strokeWidth="1.8" />
      <rect x="28" y="9" width="12" height="10.3" fill="#38BDF8" stroke="#1A2238" strokeWidth="1.8" />

      <rect x="4" y="19.3" width="12" height="10.4" fill="#34D399" stroke="#1A2238" strokeWidth="1.8" />
      <rect x="16" y="19.3" width="12" height="10.4" fill="#FFFDF7" stroke="#1A2238" strokeWidth="1.8" />
      <rect x="28" y="19.3" width="12" height="10.4" fill="#FB923C" stroke="#1A2238" strokeWidth="1.8" />

      <rect x="4" y="29.7" width="12" height="10.3" fill="#A78BFA" stroke="#1A2238" strokeWidth="1.8" />
      <rect x="16" y="29.7" width="12" height="10.3" fill="#FF6B9D" stroke="#1A2238" strokeWidth="1.8" />
      <rect x="28" y="29.7" width="12" height="10.3" fill="#FACC15" stroke="#1A2238" strokeWidth="1.8" />
    </g>
    <rect x="4" y="9" width="36" height="31" rx="6" stroke="#1A2238" strokeWidth="2.4" />

    {/* Cute kawaii face inside center tile */}
    <circle cx="19.6" cy="24" r="1.25" fill="#1A2238" />
    <path d="M23.5 24C24.2 22.9 25.3 22.9 25.9 24" stroke="#1A2238" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M20.8 26.3C21.6 27.3 22.9 27.3 23.7 26.3" stroke="#1A2238" strokeWidth="1.35" strokeLinecap="round" />
    <ellipse cx="18.2" cy="25.8" rx="1.3" ry="0.8" fill="#FF6B9D" />
    <ellipse cx="25.8" cy="25.8" rx="1.3" ry="0.8" fill="#FF6B9D" />
  </svg>
);

export const BrandCubeMark: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <KawaiiCubeLogo className={className} />
);

export const DoodleStar: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-6 h-6',
  color = '#FACC15',
}) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M16 3L19.6 11.4L29 12.4L22 18.8L23.8 28L16 23.2L8.2 28L10 18.8L3 12.4L12.4 11.4L16 3Z"
      fill={color}
      stroke="#1A2238"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);

export const DoodleSparkBurst: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <path d="M24 5V13" stroke="#FF6B9D" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M24 35V43" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M5 24H13" stroke="#34D399" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M35 24H43" stroke="#FACC15" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="12" cy="12" r="3.4" fill="#FB923C" stroke="#1A2238" strokeWidth="1.6" />
    <circle cx="36" cy="36" r="3.4" fill="#A78BFA" stroke="#1A2238" strokeWidth="1.6" />
  </svg>
);

export const DoodleRainbowArc: React.FC<{ className?: string }> = ({ className = 'w-14 h-9' }) => (
  <svg viewBox="0 0 64 38" fill="none" className={className} aria-hidden="true">
    <path d="M6 34C6 19.6 17.6 8 32 8C46.4 8 58 19.6 58 34" stroke="#1A2238" strokeWidth="11" strokeLinecap="round" />
    <path d="M6 34C6 19.6 17.6 8 32 8C46.4 8 58 19.6 58 34" stroke="#FF6B9D" strokeWidth="7" strokeLinecap="round" />
    <path d="M13 34C13 23.5 21.5 15 32 15C42.5 15 51 23.5 51 34" stroke="#FACC15" strokeWidth="5.5" strokeLinecap="round" />
    <path d="M20 34C20 27.4 25.4 22 32 22C38.6 22 44 27.4 44 34" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
  </svg>
);

export const DoodleHeartSpark: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-7 h-7',
  color = '#FF6B9D',
}) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M16 27C16 27 5 20.5 5 12.2C5 8.5 7.9 6 11.2 6C13.3 6 15.1 7.1 16 8.8C16.9 7.1 18.7 6 20.8 6C24.1 6 27 8.5 27 12.2C27 20.5 16 27 16 27Z"
      fill={color}
      stroke="#1A2238"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <circle cx="11" cy="11.5" r="1.5" fill="#FFFDF7" opacity="0.85" />
  </svg>
);

export const DoodleCloud: React.FC<{ className?: string }> = ({ className = 'w-14 h-9' }) => (
  <svg viewBox="0 0 64 38" fill="none" className={className} aria-hidden="true">
    <path
      d="M15 31H49C54.5 31 59 26.8 59 21.6C59 16.7 55.1 12.7 50.1 12.3C48.4 7.4 43.7 4 38.2 4C32.4 4 27.5 7.8 26 13.1C24.8 12.6 23.4 12.3 22 12.3C16.6 12.3 12.2 16.3 11.6 21.4C8.4 22.1 6 24.9 6 28.2C6 29.8 7.3 31 15 31Z"
      fill="#FFFDF7"
      stroke="#1A2238"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
    <circle cx="27" cy="21" r="1.6" fill="#1A2238" />
    <circle cx="37" cy="21" r="1.6" fill="#1A2238" />
    <path d="M29.8 24.2C31 25.4 33 25.4 34.2 24.2" stroke="#1A2238" strokeWidth="1.7" strokeLinecap="round" />
    <ellipse cx="23.5" cy="23.2" rx="1.8" ry="1.1" fill="#FF9EBB" />
    <ellipse cx="40.5" cy="23.2" rx="1.8" ry="1.1" fill="#FF9EBB" />
  </svg>
);

export const DoodleMusicNotes: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <path d="M16 29V11L32 7V25" stroke="#1A2238" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="11.5" cy="29.5" r="4.5" fill="#FF6B9D" stroke="#1A2238" strokeWidth="2.2" />
    <circle cx="27.5" cy="25.5" r="4.5" fill="#38BDF8" stroke="#1A2238" strokeWidth="2.2" />
    <path d="M16 16L32 12" stroke="#FACC15" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

export const DoodleFlag: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <path d="M8 32V5" stroke="#1A2238" strokeWidth="2.8" strokeLinecap="round" />
    <path d="M8 6L29 12L8 20Z" fill="#34D399" stroke="#1A2238" strokeWidth="2.2" strokeLinejoin="round" />
    <circle cx="8" cy="5" r="2.2" fill="#FACC15" stroke="#1A2238" strokeWidth="1.6" />
  </svg>
);

export const DoodleCurvedArrow: React.FC<{ className?: string }> = ({ className = 'w-12 h-8' }) => (
  <svg viewBox="0 0 64 36" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 28C14 8 36 6 56 18"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeDasharray="4 5"
    />
    <path
      d="M48 9L57 18.5L44.5 22.5"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DoodleSquiggle: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-28 h-4',
  color = '#FF6B9D',
}) => (
  <svg viewBox="0 0 120 14" fill="none" className={className} aria-hidden="true">
    <path
      d="M3 8C14 2 26 13 38 7C50 1 62 13 74 7C86 1 98 13 117 6"
      stroke={color}
      strokeWidth="4.2"
      strokeLinecap="round"
    />
  </svg>
);

/** Miniature playful cube sticker */
export const MiniCubeIcon: React.FC<{
  className?: string;
  top?: string;
  left?: string;
  right?: string;
}> = ({ className = 'w-9 h-9', top = '#FACC15', left = '#38BDF8', right = '#FF6B9D' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <polygon points="20,4 35,12 20,20 5,12" fill={top} stroke="#1A2238" strokeWidth="2.2" strokeLinejoin="round" />
    <polygon points="5,12 20,20 20,36 5,28" fill={left} stroke="#1A2238" strokeWidth="2.2" strokeLinejoin="round" />
    <polygon points="20,20 35,12 35,28 20,36" fill={right} stroke="#1A2238" strokeWidth="2.2" strokeLinejoin="round" />
  </svg>
);

/** Playful rounded 2D pattern mini-drawings for Magic Tricks buttons */
export const PatternDrawing: React.FC<{
  pattern: 'checker' | 'cubeInCube' | 'stripes' | 'cross' | 'flower' | 'superflip';
  className?: string;
}> = ({ pattern, className = 'w-9 h-9' }) => {
  const grids: Record<string, string[]> = {
    checker: ['#38BDF8', '#FACC15', '#38BDF8', '#FACC15', '#38BDF8', '#FACC15', '#38BDF8', '#FACC15', '#38BDF8'],
    cubeInCube: ['#FF6B9D', '#FF6B9D', '#FF6B9D', '#FF6B9D', '#38BDF8', '#FACC15', '#FF6B9D', '#FACC15', '#34D399'],
    stripes: ['#34D399', '#FACC15', '#34D399', '#34D399', '#FACC15', '#34D399', '#34D399', '#FACC15', '#34D399'],
    cross: ['#FFFDF7', '#38BDF8', '#FFFDF7', '#38BDF8', '#FACC15', '#38BDF8', '#FFFDF7', '#38BDF8', '#FFFDF7'],
    flower: ['#FF6B9D', '#FF6B9D', '#FF6B9D', '#FF6B9D', '#FACC15', '#FF6B9D', '#FF6B9D', '#FF6B9D', '#FF6B9D'],
    superflip: ['#FACC15', '#38BDF8', '#FACC15', '#FF6B9D', '#FACC15', '#34D399', '#FACC15', '#FB923C', '#FACC15'],
  };
  const cells = grids[pattern];
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <rect x="1" y="1" width="34" height="34" rx="7" fill="#1A2238" />
      {cells.map((color, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        return (
          <rect
            key={i}
            x={4 + col * 10}
            y={4 + row * 10}
            width="8"
            height="8"
            rx="2"
            fill={color}
          />
        );
      })}
    </svg>
  );
};

/** Cute playful rounded kawaii piece-family icons (Center / Edge / Corner) */
export const DoodlePieceLegend: React.FC<{
  type: 'center' | 'edge' | 'corner';
  className?: string;
}> = ({ type, className = 'w-12 h-12' }) => {
  if (type === 'center') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <rect x="6" y="6" width="36" height="36" rx="10" fill="#FACC15" stroke="#1A2238" strokeWidth="2.5" />
        <circle cx="19" cy="22" r="2.2" fill="#1A2238" />
        <circle cx="29" cy="22" r="2.2" fill="#1A2238" />
        <path d="M21 28C22.6 29.8 25.4 29.8 27 28" stroke="#1A2238" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="14.5" cy="26" rx="2.3" ry="1.4" fill="#FF6B9D" />
        <ellipse cx="33.5" cy="26" rx="2.3" ry="1.4" fill="#FF6B9D" />
      </svg>
    );
  }
  if (type === 'edge') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <rect x="5" y="10" width="38" height="28" rx="9" fill="#38BDF8" stroke="#1A2238" strokeWidth="2.5" />
        <path d="M24 10H34C38.97 10 43 14.03 43 19V29C43 33.97 38.97 38 34 38H24V10Z" fill="#FF6B9D" stroke="#1A2238" strokeWidth="2.5" />
        <circle cx="15" cy="23" r="2" fill="#1A2238" />
        <circle cx="33" cy="23" r="2" fill="#1A2238" />
        <path d="M21 28.5C22.6 30 25.4 30 27 28.5" stroke="#1A2238" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <polygon points="24,6 42,16 24,26 6,16" fill="#FACC15" stroke="#1A2238" strokeWidth="2.4" strokeLinejoin="round" />
      <polygon points="6,16 24,26 24,42 6,32" fill="#38BDF8" stroke="#1A2238" strokeWidth="2.4" strokeLinejoin="round" />
      <polygon points="24,26 42,16 42,32 24,42" fill="#34D399" stroke="#1A2238" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="14" cy="27" r="1.8" fill="#1A2238" />
      <circle cx="34" cy="27" r="1.8" fill="#1A2238" />
    </svg>
  );
};

/** Joyful strip of tiny smiling colorful cube tiles for section dividers */
export const DoodleTileStrip: React.FC<{ className?: string }> = ({ className = 'w-full h-5' }) => (
  <svg viewBox="0 0 240 20" fill="none" className={className} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    {[
      { x: 4, c: '#FF6B9D' },
      { x: 30, c: '#FACC15' },
      { x: 56, c: '#38BDF8' },
      { x: 82, c: '#34D399' },
      { x: 108, c: '#A78BFA' },
      { x: 134, c: '#FB923C' },
      { x: 160, c: '#FF6B9D' },
      { x: 186, c: '#FACC15' },
      { x: 212, c: '#38BDF8' },
    ].map((t, i) => (
      <g key={i} transform={`translate(${t.x}, 2)`}>
        <rect width="16" height="16" rx="4.5" fill={t.c} stroke="#1A2238" strokeWidth="1.8" />
        <circle cx="5.5" cy="7.5" r="1.1" fill="#1A2238" />
        <circle cx="10.5" cy="7.5" r="1.1" fill="#1A2238" />
        <path d="M6.4 10.5C7.3 11.4 8.7 11.4 9.6 10.5" stroke="#1A2238" strokeWidth="1.2" strokeLinecap="round" />
      </g>
    ))}
  </svg>
);
