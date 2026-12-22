/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import React from 'react';
import { CubeState, getFaceletGrid } from '../../cube/engine';
import { COLOR_SCHEMES } from '../../cube/palettes';
import { ColorSchemeId, CubeColor, FaceKey } from '../../types';

interface CubeNet2DProps {
  cubeState: CubeState;
  colorScheme: ColorSchemeId;
  editable?: boolean;
  selectedColor?: CubeColor;
  onPaint?: (face: FaceKey, row: number, col: number, color: CubeColor) => void;
  compact?: boolean;
}

const NET_LAYOUT: { face: FaceKey; gridRow: number; gridCol: number; label: string }[] = [
  { face: 'U', gridRow: 1, gridCol: 2, label: 'U' },
  { face: 'L', gridRow: 2, gridCol: 1, label: 'L' },
  { face: 'F', gridRow: 2, gridCol: 2, label: 'F' },
  { face: 'R', gridRow: 2, gridCol: 3, label: 'R' },
  { face: 'B', gridRow: 2, gridCol: 4, label: 'B' },
  { face: 'D', gridRow: 3, gridCol: 2, label: 'D' },
];

export const CubeNet2D: React.FC<CubeNet2DProps> = ({
  cubeState,
  colorScheme,
  editable = false,
  selectedColor = 'W',
  onPaint,
  compact = false,
}) => {
  const colors = COLOR_SCHEMES[colorScheme].colors;
  const cellSize = compact
    ? 'w-3.5 h-3.5 rounded-[3px]'
    : 'w-4.5 h-4.5 min-[420px]:w-5.5 min-[420px]:h-5.5 sm:w-7 sm:h-7 rounded-[4px]';

  return (
    <div
      className="inline-grid grid-cols-4 gap-1 sm:gap-2 max-w-full"
      role="group"
      aria-label="2D unfolded Rubik's Cube net"
    >
      {NET_LAYOUT.map(({ face, gridRow, gridCol, label }) => {
        const grid = getFaceletGrid(cubeState, face);
        return (
          <div
            key={face}
            style={{ gridRow, gridColumn: gridCol }}
            className="flex flex-col items-center gap-0.5"
          >
            <div className="grid grid-cols-3 gap-[2px] p-1 rounded-lg bg-[#1A2238] border border-[#1A2238]">
              {grid.map((c, idx) => {
                const row = Math.floor(idx / 3);
                const col = idx % 3;
                const isCenter = row === 1 && col === 1;
                if (editable && !isCenter && onPaint) {
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onPaint(face, row, col, selectedColor)}
                      style={{ backgroundColor: colors[c] }}
                      aria-label={`Set ${face} row ${row + 1} col ${col + 1} to ${selectedColor}`}
                      className={`${cellSize} transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FACC15] cursor-pointer`}
                    />
                  );
                }
                return (
                  <div
                    key={idx}
                    style={{ backgroundColor: colors[c] }}
                    title={isCenter ? `${label} center (fixed)` : `${label} sticker`}
                    className={`${cellSize} ${isCenter && editable ? 'ring-1 ring-inset ring-black/40' : ''}`}
                  />
                );
              })}
            </div>
            {!compact && (
              <span className="text-xs font-mono font-bold text-[#1A2238]/65 dark:text-[#FFFDF7]/65">{label}</span>
            )}
          </div>
        );
      })}
    </div>
  );
};
