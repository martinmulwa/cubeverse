/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import React, { useState } from 'react';

interface MoveKeypadProps {
  onMove: (notation: string) => void;
  disabled?: boolean;
  showAdvanced?: boolean;
  compact?: boolean;
}

const FACE_CONFIG = [
  {
    face: 'R',
    label: 'Right',
    arrow: '↑',
    classes: 'bg-[#FF6B9D] border-[#1A2238] text-[#1A2238] hover:bg-[#FF558F]',
    softClasses: 'bg-[#FFE3EE] border-[#1A2238] text-[#1A2238] hover:bg-[#FFC7DC] dark:bg-[#FF6B9D]/30 dark:border-[#FF6B9D] dark:text-[#FFFDF7]',
  },
  {
    face: 'L',
    label: 'Left',
    arrow: '↓',
    classes: 'bg-[#FB923C] border-[#1A2238] text-[#1A2238] hover:bg-[#F97316]',
    softClasses: 'bg-[#FFE8D6] border-[#1A2238] text-[#1A2238] hover:bg-[#FFD1AE] dark:bg-[#FB923C]/30 dark:border-[#FB923C] dark:text-[#FFFDF7]',
  },
  {
    face: 'U',
    label: 'Top',
    arrow: '←',
    classes: 'bg-[#FACC15] border-[#1A2238] text-[#1A2238] hover:bg-[#F5BC0B]',
    softClasses: 'bg-[#FFF3B0] border-[#1A2238] text-[#1A2238] hover:bg-[#FFE880] dark:bg-[#FACC15]/30 dark:border-[#FACC15] dark:text-[#FFFDF7]',
  },
  {
    face: 'D',
    label: 'Down',
    arrow: '→',
    classes: 'bg-[#FFFDF7] border-[#1A2238] text-[#1A2238] hover:bg-[#F2EDE2]',
    softClasses: 'bg-[#EDE6FF] border-[#1A2238] text-[#1A2238] hover:bg-[#DDD0FF] dark:bg-white/15 dark:border-white/50 dark:text-[#FFFDF7]',
  },
  {
    face: 'F',
    label: 'Front',
    arrow: '↻',
    classes: 'bg-[#38BDF8] border-[#1A2238] text-[#1A2238] hover:bg-[#22B0F0]',
    softClasses: 'bg-[#DFF4FF] border-[#1A2238] text-[#1A2238] hover:bg-[#BFE8FF] dark:bg-[#38BDF8]/30 dark:border-[#38BDF8] dark:text-[#FFFDF7]',
  },
  {
    face: 'B',
    label: 'Back',
    arrow: '↺',
    classes: 'bg-[#34D399] border-[#1A2238] text-[#1A2238] hover:bg-[#20C58A]',
    softClasses: 'bg-[#DCFAED] border-[#1A2238] text-[#1A2238] hover:bg-[#B7F2D9] dark:bg-[#34D399]/30 dark:border-[#34D399] dark:text-[#FFFDF7]',
  },
];

const ADVANCED_MOVES = ['M', "M'", 'M2', 'E', 'S', 'r', 'l', 'u', 'f', 'x', 'y', 'z'];

export const MoveKeypad: React.FC<MoveKeypadProps> = ({
  onMove,
  disabled = false,
  showAdvanced = false,
  compact = false,
}) => {
  const [advancedOpen, setAdvancedOpen] = useState(showAdvanced);

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-6 gap-1.5">
        {FACE_CONFIG.map(({ face, label, arrow, classes }) => (
          <button
            key={face}
            type="button"
            disabled={disabled}
            onClick={() => onMove(face)}
            aria-label={`Turn ${label} (${face}) clockwise`}
            title={`Turn ${label} (${face})`}
            className={`toy-btn ${compact ? 'py-1.5 px-1' : 'py-2 px-1'} rounded-xl border-2 font-mono font-extrabold flex flex-col items-center justify-center leading-tight cursor-pointer disabled:opacity-40 whitespace-nowrap ${classes}`}
          >
            <span className={compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'}>
              {face}<span className="font-sans text-xs ml-0.5">{arrow}</span>
            </span>
            <span className="hidden sm:inline font-sans text-xs font-bold opacity-85">{label}</span>
          </button>
        ))}

        {FACE_CONFIG.map(({ face, label, softClasses }) => (
          <button
            key={`${face}'`}
            type="button"
            disabled={disabled}
            onClick={() => onMove(`${face}'`)}
            aria-label={`Turn ${label} (${face}) backwards`}
            title={`Turn ${label} backwards (${face}')`}
            className={`toy-btn ${compact ? 'py-1.5 px-1' : 'py-2 px-1'} rounded-xl border-2 font-mono font-extrabold flex flex-col items-center justify-center leading-tight cursor-pointer disabled:opacity-40 whitespace-nowrap ${softClasses}`}
          >
            <span className={compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'}>{face}′</span>
            <span className="hidden sm:inline font-sans text-xs font-bold opacity-80">back</span>
          </button>
        ))}

        {!compact &&
          FACE_CONFIG.map(({ face, softClasses }) => (
            <button
              key={`${face}2`}
              type="button"
              disabled={disabled}
              onClick={() => onMove(`${face}2`)}
              aria-label={`Turn ${face} twice (180 degrees)`}
              className={`toy-btn h-8 rounded-xl border-2 text-xs font-mono font-extrabold cursor-pointer disabled:opacity-40 whitespace-nowrap ${softClasses}`}
            >
              {face}2
            </button>
          ))}
      </div>

      {!compact && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setAdvancedOpen((v) => !v)}
            className="text-xs font-bold text-[#1A2238] underline underline-offset-4 hover:text-[#FF6B9D] dark:text-[#FACC15] dark:hover:text-[#FF9EBB] transition-colors cursor-pointer"
          >
            {advancedOpen ? 'Hide extra moves' : 'More moves (M, E, S, wide & flips)'}
          </button>
          {advancedOpen && (
            <div className="mt-2 grid grid-cols-6 gap-1.5">
              {ADVANCED_MOVES.map((m) => (
                <button
                  key={m}
                  type="button"
                  disabled={disabled}
                  onClick={() => onMove(m)}
                  aria-label={`Move ${m}`}
                  className="toy-btn h-9 rounded-xl border-2 border-[#1A2238] dark:border-white/25 bg-[#EDE6FF] dark:bg-[#2A2E52] text-xs font-mono font-extrabold text-[#1A2238] dark:text-[#FFFDF7] hover:bg-[#DDD0FF] cursor-pointer disabled:opacity-40"
                >
                  {m.replace("'", '′')}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
