import { useState, useCallback, useRef, useEffect } from 'react';
import { processText } from '@/lib/orp';
import type { OrpData } from '@/lib/orp';
import { calculateWordDuration } from '@/lib/timing';

export type AppView = 'input' | 'reading' | 'complete';

export interface RsvpState {
  view: AppView;
  words: OrpData[];
  currentIndex: number;
  isPlaying: boolean;
  wpm: number;
  fontSize: number;
  showFocusGuide: boolean;
}

export function useRSVP() {
  const [state, setState] = useState<RsvpState>({
    view: 'input',
    words: [],
    currentIndex: 0,
    isPlaying: false,
    wpm: 300,
    fontSize: 72,
    showFocusGuide: true,
  });

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPlayingRef = useRef(false);
  const currentIndexRef = useRef(0);
  const wordsRef = useRef<OrpData[]>([]);
  const wpmRef = useRef(300);
  const scheduleNextWordRef = useRef<() => void>(() => {});

  // Keep refs in sync with state for the timer loop
  useEffect(() => {
    isPlayingRef.current = state.isPlaying;
  }, [state.isPlaying]);

  useEffect(() => {
    currentIndexRef.current = state.currentIndex;
  }, [state.currentIndex]);

  useEffect(() => {
    wordsRef.current = state.words;
  }, [state.words]);

  useEffect(() => {
    wpmRef.current = state.wpm;
  }, [state.wpm]);

  /**
   * Core RSVP timer loop
   * Uses setTimeout for precise timing rather than setInterval
   * because each word can have a different duration based on punctuation
   */
  const scheduleNextWord = useCallback(() => {
    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    const words = wordsRef.current;
    const index = currentIndexRef.current;

    // Check if we've reached the end
    if (index >= words.length) {
      setState(prev => ({ ...prev, isPlaying: false, view: 'complete' }));
      return;
    }

    // Calculate how long to show this word
    const currentWord = words[index];
    const duration = calculateWordDuration(
      currentWord?.word || '',
      wpmRef.current,
      currentWord?.paragraphPauseAfter || false
    );

    // Schedule the next word
    timeoutRef.current = setTimeout(() => {
      const nextIndex = currentIndexRef.current + 1;
      
      if (nextIndex >= words.length) {
        // Reading complete
        currentIndexRef.current = nextIndex;
        setState(prev => ({ 
          ...prev, 
          currentIndex: nextIndex,
          isPlaying: false, 
          view: 'complete' 
        }));
      } else {
        // Move to next word - update ref BEFORE recursive call
        currentIndexRef.current = nextIndex;
        setState(prev => ({ ...prev, currentIndex: nextIndex }));
        
        // Continue the loop if still playing
        if (isPlayingRef.current) {
          scheduleNextWordRef.current();
        }
      }
    }, duration);
  }, []);

  useEffect(() => {
    scheduleNextWordRef.current = scheduleNextWord;
  }, [scheduleNextWord]);

  // Start or stop the RSVP loop when isPlaying changes
  useEffect(() => {
    if (state.isPlaying && state.view === 'reading') {
      timeoutRef.current = setTimeout(scheduleNextWord, 0);
    } else {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [state.isPlaying, state.view, scheduleNextWord]);

  /**
   * Load text and start reading session
   */
  const loadText = useCallback((text: string, chunkSize = 1) => {
    const words = processText(text, chunkSize);
    if (words.length === 0) return;

    // Clear any existing timer
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    setState(prev => ({
      ...prev,
      words,
      currentIndex: 0,
      view: 'reading',
      isPlaying: false,
    }));
  }, []);

  /**
   * Toggle play/pause
   */
  const togglePlay = useCallback(() => {
    setState(prev => {
      // If at the end, restart from beginning
      if (prev.currentIndex >= prev.words.length) {
        return { ...prev, currentIndex: 0, isPlaying: true, view: 'reading' };
      }
      return { ...prev, isPlaying: !prev.isPlaying };
    });
  }, []);

  /**
   * Pause playback
   */
  const pause = useCallback(() => {
    setState(prev => ({ ...prev, isPlaying: false }));
  }, []);

  /**
   * Start playback
   */
  const play = useCallback(() => {
    setState(prev => {
      if (prev.currentIndex >= prev.words.length) {
        return { ...prev, currentIndex: 0, isPlaying: true, view: 'reading' };
      }
      return { ...prev, isPlaying: true };
    });
  }, []);

  /**
   * Seek forward by a number of words
   */
  const seekForward = useCallback((amount: number = 10) => {
    setState(prev => ({
      ...prev,
      currentIndex: Math.min(prev.currentIndex + amount, prev.words.length),
    }));
  }, []);

  /**
   * Seek backward by a number of words
   */
  const seekBackward = useCallback((amount: number = 10) => {
    setState(prev => ({
      ...prev,
      currentIndex: Math.max(prev.currentIndex - amount, 0),
    }));
  }, []);

  /**
   * Restart the current session
   */
  const restart = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentIndex: 0,
      isPlaying: true,
      view: 'reading',
    }));
  }, []);

  /**
   * Go back to input screen
   */
  const goToInput = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setState(prev => ({
      ...prev,
      view: 'input',
      isPlaying: false,
      currentIndex: 0,
      words: [],
    }));
  }, []);

  /**
   * Update WPM
   */
  const setWpm = useCallback((wpm: number) => {
    setState(prev => ({ ...prev, wpm: Math.max(100, Math.min(1200, wpm)) }));
  }, []);

  /**
   * Update font size
   */
  const setFontSize = useCallback((size: number) => {
    setState(prev => ({ ...prev, fontSize: Math.max(32, Math.min(120, size)) }));
  }, []);

  /**
   * Toggle focus guide visibility
   */
  const toggleFocusGuide = useCallback(() => {
    setState(prev => ({ ...prev, showFocusGuide: !prev.showFocusGuide }));
  }, []);

  /**
   * Get progress percentage
   */
  const getProgress = useCallback((): number => {
    if (state.words.length === 0) return 0;
    return (state.currentIndex / state.words.length) * 100;
  }, [state.currentIndex, state.words.length]);

  /**
   * Get current word data
   */
  const getCurrentWord = useCallback((): OrpData | null => {
    if (state.currentIndex >= state.words.length) return null;
    return state.words[state.currentIndex] || null;
  }, [state.currentIndex, state.words]);

  /**
   * Get word count
   */
  const getWordCount = useCallback((): number => {
    return state.words.length;
  }, [state.words]);

  return {
    state,
    loadText,
    togglePlay,
    play,
    pause,
    seekForward,
    seekBackward,
    restart,
    goToInput,
    setWpm,
    setFontSize,
    toggleFocusGuide,
    getProgress,
    getCurrentWord,
    getWordCount,
  };
}
