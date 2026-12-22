/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  applyAlgorithm,
  applyMove,
  createSolvedCube,
  CubeState,
  generateScramble,
  invertMove,
  MoveSpec,
  parseAlgorithm,
  parseMove,
} from '../cube/engine';
import { ActiveTurnAnimation } from '../components/cube/Cube3D';
import { playTurnSound } from '../utils/audio';

interface UseCubeControllerOptions {
  soundEnabled: boolean;
  onMoveExecuted?: (notation: string) => void;
}

export function useCubeController({ soundEnabled, onMoveExecuted }: UseCubeControllerOptions) {
  const [cubeState, setCubeState] = useState<CubeState>(() => createSolvedCube());
  const [history, setHistory] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const [activeTurn, setActiveTurn] = useState<ActiveTurnAnimation | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const stateRef = useRef(cubeState);
  stateRef.current = cubeState;
  const queueRef = useRef<{ spec: MoveSpec; record: boolean }[]>([]);
  const animatingRef = useRef(false);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const onMoveRef = useRef(onMoveExecuted);
  onMoveRef.current = onMoveExecuted;

  const processNext = useCallback(() => {
    if (animatingRef.current) return;
    const next = queueRef.current.shift();
    if (!next) {
      setIsPlaying(false);
      setActiveTurn(null);
      return;
    }
    animatingRef.current = true;
    setIsPlaying(true);
    if (soundRef.current) {
      playTurnSound(Math.abs(next.spec.quarterTurns) === 2);
    }

    setActiveTurn({
      spec: next.spec,
      onComplete: () => {
        const updated = applyMove(stateRef.current, next.spec);
        stateRef.current = updated;
        setCubeState(updated);
        if (next.record) {
          setHistory((prev) => [...prev, next.spec.notation]);
          setRedoStack([]);
          onMoveRef.current?.(next.spec.notation);
        }
        animatingRef.current = false;
        setActiveTurn(null);
        // Continue queue smoothly
        if (queueRef.current.length > 0) {
          window.setTimeout(processNext, 25);
        } else {
          setIsPlaying(false);
        }
      },
    });
  }, []);

  const clearQueue = useCallback(() => {
    queueRef.current = [];
    setIsPlaying(false);
  }, []);

  const enqueueMove = useCallback(
    (notation: string, record = true) => {
      const spec = parseMove(notation);
      if (!spec) return;
      queueRef.current.push({ spec, record });
      processNext();
    },
    [processNext]
  );

  const enqueueAlgorithm = useCallback(
    (alg: string, record = true) => {
      const { moves } = parseAlgorithm(alg);
      if (moves.length === 0) return;
      for (const m of moves) {
        queueRef.current.push({ spec: m, record });
      }
      processNext();
    },
    [processNext]
  );

  const setInstantState = useCallback((nextState: CubeState, newHistory: string[] = []) => {
    queueRef.current = [];
    animatingRef.current = false;
    setActiveTurn(null);
    setIsPlaying(false);
    stateRef.current = nextState;
    setCubeState(nextState);
    setHistory(newHistory);
    setRedoStack([]);
  }, []);

  const reset = useCallback(() => {
    setInstantState(createSolvedCube(), []);
  }, [setInstantState]);

  const applyInstantAlgorithm = useCallback(
    (alg: string, startFromSolved = false) => {
      const base = startFromSolved ? createSolvedCube() : stateRef.current;
      const next = applyAlgorithm(base, alg);
      const parsed = parseAlgorithm(alg).moves.map((m) => m.notation);
      setInstantState(next, startFromSolved ? parsed : [...history, ...parsed]);
    },
    [history, setInstantState]
  );

  const scramble = useCallback(
    (length = 20, animate = false, seed?: number): string => {
      const seq = generateScramble(length, seed);
      if (animate) {
        setInstantState(createSolvedCube(), []);
        enqueueAlgorithm(seq, true);
      } else {
        const next = applyAlgorithm(createSolvedCube(), seq);
        setInstantState(next, seq.split(' '));
      }
      return seq;
    },
    [enqueueAlgorithm, setInstantState]
  );

  const undo = useCallback(() => {
    if (history.length === 0 || animatingRef.current) return;
    const last = history[history.length - 1];
    const inv = invertMove(last);
    const updated = applyMove(stateRef.current, inv);
    stateRef.current = updated;
    setCubeState(updated);
    setHistory((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, last]);
  }, [history]);

  const redo = useCallback(() => {
    if (redoStack.length === 0 || animatingRef.current) return;
    const move = redoStack[redoStack.length - 1];
    const updated = applyMove(stateRef.current, move);
    stateRef.current = updated;
    setCubeState(updated);
    setRedoStack((prev) => prev.slice(0, -1));
    setHistory((prev) => [...prev, move]);
  }, [redoStack]);

  const randomMove = useCallback(() => {
    const pool = ['R', "R'", 'L', "L'", 'U', "U'", 'D', "D'", 'F', "F'", 'B', "B'"];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    enqueueMove(pick, true);
    return pick;
  }, [enqueueMove]);

  useEffect(() => {
    return () => {
      queueRef.current = [];
    };
  }, []);

  return {
    cubeState,
    history,
    redoStack,
    activeTurn,
    isPlaying,
    enqueueMove,
    enqueueAlgorithm,
    clearQueue,
    setInstantState,
    applyInstantAlgorithm,
    reset,
    scramble,
    undo,
    redo,
    randomMove,
  };
}
