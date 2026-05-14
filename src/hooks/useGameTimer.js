import { useEffect, useRef } from 'react';

/**
 * useGameTimer
 * Runs a callback on a fixed interval (default 100ms).
 * Pauses when `paused` is true.
 * Cleans up on unmount.
 */
export default function useGameTimer(callback, intervalMs = 100, paused = false) {
  const cbRef = useRef(callback);
  const timerRef = useRef(null);

  // Always use latest callback
  useEffect(() => { cbRef.current = callback; }, [callback]);

  useEffect(() => {
    if (paused) {
      clearInterval(timerRef.current);
      timerRef.current = null;
      return;
    }
    timerRef.current = setInterval(() => cbRef.current(), intervalMs);
    return () => clearInterval(timerRef.current);
  }, [paused, intervalMs]);
}
