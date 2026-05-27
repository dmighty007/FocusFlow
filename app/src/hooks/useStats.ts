import { useState, useCallback, useRef } from 'react';

export interface SessionStats {
  wordsRead: number;
  startTime: number | null;
  endTime: number | null;
  duration: number; // in milliseconds
  avgWpm: number;
  isComplete: boolean;
  longestStreak: number;
  currentStreak: number;
}

const initialStats: SessionStats = {
  wordsRead: 0,
  startTime: null,
  endTime: null,
  duration: 0,
  avgWpm: 0,
  isComplete: false,
  longestStreak: 0,
  currentStreak: 0,
};

export function useStats() {
  const [stats, setStats] = useState<SessionStats>({ ...initialStats });
  const timerRef = useRef<number | null>(null);

  const startSession = useCallback(() => {
    const now = Date.now();
    setStats({
      ...initialStats,
      startTime: now,
    });
    
    // Start duration timer
    timerRef.current = window.setInterval(() => {
      setStats(prev => ({
        ...prev,
        duration: Date.now() - (prev.startTime || Date.now()),
      }));
    }, 1000);
  }, []);

  const incrementWords = useCallback((count: number = 1) => {
    setStats(prev => ({
      ...prev,
      wordsRead: prev.wordsRead + count,
      currentStreak: prev.currentStreak + count,
      longestStreak: Math.max(prev.longestStreak, prev.currentStreak + count),
    }));
  }, []);

  const endSession = useCallback((totalWords: number) => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    setStats(prev => {
      const endTime = Date.now();
      const duration = endTime - (prev.startTime || endTime);
      const durationMinutes = duration / (1000 * 60);
      const avgWpm = durationMinutes > 0 ? Math.round(totalWords / durationMinutes) : 0;

      return {
        ...prev,
        endTime,
        duration,
        wordsRead: totalWords,
        avgWpm,
        isComplete: true,
      };
    });
  }, []);

  const resetStats = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setStats({ ...initialStats });
  }, []);

  const formatDuration = useCallback((): string => {
    const seconds = Math.floor(stats.duration / 1000);
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (secs === 0) return `${mins}m`;
    return `${mins}m ${secs}s`;
  }, [stats.duration]);

  return {
    stats,
    startSession,
    incrementWords,
    endSession,
    resetStats,
    formatDuration,
  };
}
