import { useState, useCallback, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  RotateCcw,
  Settings,
  Minus,
  Plus,
  Gauge,
} from 'lucide-react';

interface ControlBarProps {
  isPlaying: boolean;
  wpm: number;
  currentIndex: number;
  totalWords: number;
  onTogglePlay: () => void;
  onSeekForward: () => void;
  onSeekBackward: () => void;
  onRestart: () => void;
  onWpmChange: (wpm: number) => void;
  onToggleSettings: () => void;
  onGoToInput: () => void;
}

/**
 * Control Bar - Playback controls at the bottom of the screen
 * 
 * Appears when the user moves their mouse to the bottom edge.
 * Contains play/pause, seek, WPM adjustment, progress display,
 * and access to settings.
 */
export function ControlBar({
  isPlaying,
  wpm,
  currentIndex,
  totalWords,
  onTogglePlay,
  onSeekForward,
  onSeekBackward,
  onRestart,
  onWpmChange,
  onToggleSettings,
  onGoToInput,
}: ControlBarProps) {
  const [isVisible, setIsVisible] = useState(false);
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  // Show bar on mouse move near bottom
  const handleMouseMove = useCallback((e: MouseEvent) => {
    const threshold = window.innerHeight - 100;
    if (e.clientY > threshold) {
      setIsVisible(true);
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
      hideTimeoutRef.current = setTimeout(() => {
        setIsVisible(false);
      }, 3000);
    }
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
    };
  }, [handleMouseMove]);

  const handleWpmSliderChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onWpmChange(Number(e.target.value));
  }, [onWpmChange]);

  const progressPercent = totalWords > 0 ? (currentIndex / totalWords) * 100 : 0;

  return (
    <div
      ref={barRef}
      className={`control-bar fixed bottom-0 left-0 right-0 z-50 ${isVisible ? 'visible' : ''}`}
    >
      {/* Progress bar at very top */}
      <div className="w-full h-[2px] bg-[#1A1A1A]">
        <div
          className="h-full bg-[#FF3333] transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Controls container */}
      <div className="bg-[#0D0D0D]/90 backdrop-blur-md border-t border-[#1A1A1A]">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Left: Playback controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={onGoToInput}
              className="p-2 text-[#525252] hover:text-[#A3A3A3] transition-colors rounded"
              title="New text"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              onClick={onSeekBackward}
              className="p-2 text-[#525252] hover:text-[#A3A3A3] transition-colors rounded"
              title="Back 10 words"
            >
              <Minus className="w-4 h-4" />
            </button>

            <button
              onClick={onTogglePlay}
              className="p-3 mx-1 bg-[#1A1A1A] hover:bg-[#252525] text-[#E5E5E5] rounded-full transition-all"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 ml-0.5" />
              )}
            </button>

            <button
              onClick={onSeekForward}
              className="p-2 text-[#525252] hover:text-[#A3A3A3] transition-colors rounded"
              title="Forward 10 words"
            >
              <Plus className="w-4 h-4" />
            </button>

            <button
              onClick={onRestart}
              className="p-2 text-[#525252] hover:text-[#A3A3A3] transition-colors rounded"
              title="Restart"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Center: WPM Control */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <Gauge className="w-3.5 h-3.5 text-[#525252]" />
              <span className="text-[11px] text-[#525252] w-8 text-right tabular-nums">
                {wpm}
              </span>
              <span className="text-[10px] text-[#404040]">WPM</span>
            </div>
            <input
              type="range"
              min={100}
              max={1200}
              step={10}
              value={wpm}
              onChange={handleWpmSliderChange}
              className="w-32"
            />
          </div>

          {/* Right: Progress & Settings */}
          <div className="flex items-center gap-4">
            <span className="text-[11px] text-[#525252] tabular-nums">
              {currentIndex} / {totalWords}
            </span>

            <button
              onClick={onToggleSettings}
              className="p-2 text-[#525252] hover:text-[#A3A3A3] transition-colors rounded"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
