/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import React, { useEffect, useState } from 'react';

interface ConfettiPiece {
  id: number;
  left: number;
  color: string;
  delay: number;
  duration: number;
  rotation: number;
  size: number;
  shape: 'rect' | 'circle';
}

const CONFETTI_COLORS = ['#FBBF24', '#3B82F6', '#EF4444', '#10B981', '#F97316', '#A855F7'];

interface ConfettiBurstProps {
  trigger: number;
}

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ trigger }) => {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    if (trigger <= 0) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const next: ConfettiPiece[] = Array.from({ length: 42 }, (_, i) => ({
      id: trigger * 100 + i,
      left: 10 + Math.random() * 80,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      delay: Math.random() * 0.25,
      duration: 1.3 + Math.random() * 0.9,
      rotation: Math.random() * 540 - 270,
      size: 8 + Math.random() * 7,
      shape: i % 3 === 0 ? 'circle' : 'rect',
    }));
    setPieces(next);
    const timer = window.setTimeout(() => setPieces([]), 2400);
    return () => window.clearTimeout(timer);
  }, [trigger]);

  if (pieces.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
      aria-hidden="true"
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          className="cv-confetti-piece absolute -top-4"
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${p.shape === 'circle' ? p.size : p.size * 0.6}px`,
            borderRadius: p.shape === 'circle' ? '9999px' : '3px',
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            transform: `rotate(${p.rotation}deg)`,
          }}
        />
      ))}
    </div>
  );
};
