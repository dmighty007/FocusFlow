import { useEffect, useCallback, useRef } from 'react';

export interface KeyboardHandlers {
  onTogglePlay?: () => void;
  onSeekForward?: () => void;
  onSeekBackward?: () => void;
  onSpeedUp?: () => void;
  onSpeedDown?: () => void;
  onRestart?: () => void;
  onEscape?: () => void;
  onGoToInput?: () => void;
}

/**
 * Global keyboard shortcuts hook for FocusFlow
 * 
 * Shortcuts:
 * - Space: Play/Pause
 * - Right Arrow: Seek forward
 * - Left Arrow: Seek backward
 * - Up Arrow: Increase WPM
 * - Down Arrow: Decrease WPM
 * - R: Restart session
 * - Escape: Stop / Go to input
 */
export function useKeyboard(handlers: KeyboardHandlers) {
  const handlersRef = useRef(handlers);

  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Don't trigger shortcuts when typing in input/textarea
    const target = e.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
      // Allow Escape even in inputs
      if (e.key !== 'Escape') return;
    }

    const h = handlersRef.current;

    switch (e.key) {
      case ' ':
        e.preventDefault();
        h.onTogglePlay?.();
        break;
      
      case 'ArrowRight':
        e.preventDefault();
        h.onSeekForward?.();
        break;
      
      case 'ArrowLeft':
        e.preventDefault();
        h.onSeekBackward?.();
        break;
      
      case 'ArrowUp':
        e.preventDefault();
        h.onSpeedUp?.();
        break;
      
      case 'ArrowDown':
        e.preventDefault();
        h.onSpeedDown?.();
        break;
      
      case 'r':
      case 'R':
        h.onRestart?.();
        break;
      
      case 'Escape':
        h.onEscape?.();
        break;
      
      case 'i':
      case 'I':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          h.onGoToInput?.();
        }
        break;
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
}
