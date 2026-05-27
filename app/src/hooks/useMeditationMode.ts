import { useState, useCallback, useRef, useEffect } from 'react';

interface MeditationModeState {
  isActive: boolean;
  baseWpm: number;
  currentWpm: number;
  elapsedMinutes: number;
}

/**
 * Meditation Mode Hook
 * 
 * Implements a progressive speed acceleration feature for meditation-style reading.
 * Every minute, the WPM increases by 5% of the base speed, up to a maximum of 2x.
 * This creates a gradual, meditative acceleration that helps the mind settle into focus.
 */
export function useMeditationMode() {
  const [state, setState] = useState<MeditationModeState>({
    isActive: false,
    baseWpm: 300,
    currentWpm: 300,
    elapsedMinutes: 0,
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number | null>(null);

  /**
   * Start meditation mode with a given base WPM
   */
  const start = useCallback((baseWpm: number) => {
    // Clear any existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    startTimeRef.current = Date.now();
    
    setState({
      isActive: true,
      baseWpm,
      currentWpm: baseWpm,
      elapsedMinutes: 0,
    });

    // Update every minute
    intervalRef.current = setInterval(() => {
      if (!startTimeRef.current) return;
      
      const elapsed = Date.now() - startTimeRef.current;
      const minutes = Math.floor(elapsed / (60 * 1000));
      
      // Increase by 5% per minute, capped at 2x base
      const maxMultiplier = 2.0;
      const increasePerMinute = 0.05;
      const multiplier = Math.min(1 + minutes * increasePerMinute, maxMultiplier);
      const newWpm = Math.round(baseWpm * multiplier);

      setState(prev => ({
        ...prev,
        currentWpm: newWpm,
        elapsedMinutes: minutes,
      }));
    }, 60 * 1000); // Every minute
  }, []);

  /**
   * Stop meditation mode
   */
  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    startTimeRef.current = null;
    
    setState(prev => ({
      ...prev,
      isActive: false,
      elapsedMinutes: 0,
    }));
  }, []);

  /**
   * Update base WPM while meditation mode is active
   */
  const updateBaseWpm = useCallback((newBaseWpm: number) => {
    setState(prev => ({
      ...prev,
      baseWpm: newBaseWpm,
      // Recalculate current WPM based on elapsed time
      currentWpm: prev.isActive 
        ? Math.round(newBaseWpm * Math.min(1 + prev.elapsedMinutes * 0.05, 2.0))
        : newBaseWpm,
    }));
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    isActive: state.isActive,
    currentWpm: state.currentWpm,
    elapsedMinutes: state.elapsedMinutes,
    multiplier: state.baseWpm > 0 ? state.currentWpm / state.baseWpm : 1,
    start,
    stop,
    updateBaseWpm,
  };
}
