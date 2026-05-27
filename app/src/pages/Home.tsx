import { useState, useCallback, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';

import { useRSVP } from '@/hooks/useRSVP';
import { useSettings } from '@/hooks/useSettings';
import { useStats } from '@/hooks/useStats';
import { useKeyboard } from '@/hooks/useKeyboard';
import { useMeditationMode } from '@/hooks/useMeditationMode';
import { TopBar } from '@/components/TopBar';
import { useTopBarVisibility } from '@/hooks/useTopBarVisibility';
import { InputView } from '@/components/InputView';
import { ReadingView } from '@/components/ReadingView';
import { ControlBar } from '@/components/ControlBar';
import { SettingsPanel } from '@/components/SettingsPanel';
import { CompletionView } from '@/components/CompletionView';

/**
 * Home Page - Main Application Shell
 * 
 * Orchestrates all components and manages the app's state machine:
 * input -> reading -> complete -> (input | reading)
 * 
 * Integrates keyboard shortcuts, meditation mode, statistics tracking,
 * and synchronizes settings across all components.
 */
export default function Home() {
  // Core hooks
  const rsvp = useRSVP();
  const { settings, updateSetting, resetSettings } = useSettings();
  const stats = useStats();
  const meditation = useMeditationMode();
  const topBarVisible = useTopBarVisibility();
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Sync RSVP settings with app settings
  useEffect(() => {
    rsvp.setWpm(settings.wpm);
  }, [settings.wpm]);

  useEffect(() => {
    rsvp.setFontSize(settings.fontSize);
  }, [settings.fontSize]);

  // Meditation mode integration
  useEffect(() => {
    if (settings.meditationMode && rsvp.state.isPlaying && rsvp.state.view === 'reading') {
      meditation.start(settings.wpm);
    } else {
      meditation.stop();
    }
  }, [settings.meditationMode, rsvp.state.isPlaying, rsvp.state.view]);

  // Update WPM from meditation mode
  useEffect(() => {
    if (meditation.isActive && meditation.currentWpm !== settings.wpm) {
      updateSetting('wpm', meditation.currentWpm);
    }
  }, [meditation.currentWpm, meditation.isActive]);

  // Track statistics during reading
  useEffect(() => {
    if (rsvp.state.view === 'reading' && !stats.stats.startTime) {
      stats.startSession();
    }
  }, [rsvp.state.view, stats.stats.startTime]);

  useEffect(() => {
    if (rsvp.state.isPlaying) {
      stats.incrementWords(1);
    }
  }, [rsvp.state.currentIndex, rsvp.state.isPlaying]);

  // Handle session completion
  const handleComplete = useCallback(() => {
    stats.endSession(rsvp.state.words.length);
  }, [rsvp.state.words.length, stats]);

  useEffect(() => {
    if (rsvp.state.view === 'complete') {
      handleComplete();
    }
  }, [rsvp.state.view, handleComplete]);

  // Keyboard shortcuts
  useKeyboard({
    onTogglePlay: rsvp.togglePlay,
    onSeekForward: () => rsvp.seekForward(10),
    onSeekBackward: () => rsvp.seekBackward(10),
    onSpeedUp: () => updateSetting('wpm', Math.min(1200, settings.wpm + 50)),
    onSpeedDown: () => updateSetting('wpm', Math.max(100, settings.wpm - 50)),
    onRestart: rsvp.restart,
    onEscape: () => {
      if (settingsOpen) {
        setSettingsOpen(false);
      } else {
        rsvp.pause();
      }
    },
    onGoToInput: rsvp.goToInput,
  });

  // Handle text input start
  const handleStartReading = useCallback((text: string) => {
    stats.resetStats();
    meditation.stop();
    rsvp.loadText(text, settings.chunkSize);
  }, [rsvp, stats, meditation, settings.chunkSize]);

  // Handle settings WPM change from control bar
  const handleWpmChange = useCallback((wpm: number) => {
    updateSetting('wpm', wpm);
    if (meditation.isActive) {
      meditation.updateBaseWpm(wpm);
    }
  }, [updateSetting, meditation]);

  // Get current word for reading view
  const currentWord = rsvp.getCurrentWord();

  return (
    <div
      className={`w-full h-screen bg-[#0D0D0D] overflow-hidden ${
        settings.meditationMode ? 'meditation-shell' : ''
      } ${settings.highContrast ? 'high-contrast' : ''}`}
    >
      {/* Input View */}
      <AnimatePresence mode="wait">
        {rsvp.state.view === 'input' && (
          <InputView key="input" onStartReading={handleStartReading} />
        )}
      </AnimatePresence>

      {/* Reading View */}
      {rsvp.state.view === 'reading' && (
        <>
          <TopBar
            isVisible={topBarVisible}
            onToggleSettings={() => setSettingsOpen(!settingsOpen)}
            onGoToInput={rsvp.goToInput}
          />

          <ReadingView
            word={currentWord}
            fontSize={settings.fontSize}
            showFocusGuide={settings.showFocusGuide}
            isPlaying={rsvp.state.isPlaying}
            reducedMotion={settings.reducedMotion}
            wordIndex={rsvp.state.currentIndex}
            dyslexiaFont={settings.dyslexiaFont}
            highContrast={settings.highContrast}
          />

          <ControlBar
            isPlaying={rsvp.state.isPlaying}
            wpm={settings.wpm}
            currentIndex={rsvp.state.currentIndex}
            totalWords={rsvp.getWordCount()}
            onTogglePlay={rsvp.togglePlay}
            onSeekForward={() => rsvp.seekForward(10)}
            onSeekBackward={() => rsvp.seekBackward(10)}
            onRestart={rsvp.restart}
            onWpmChange={handleWpmChange}
            onToggleSettings={() => setSettingsOpen(!settingsOpen)}
            onGoToInput={rsvp.goToInput}
          />
        </>
      )}

      {/* Completion View */}
      <AnimatePresence>
        {rsvp.state.view === 'complete' && (
          <CompletionView
            wordsRead={stats.stats.wordsRead}
            duration={stats.stats.duration}
            avgWpm={stats.stats.avgWpm}
            onRestart={rsvp.restart}
            onNewText={rsvp.goToInput}
          />
        )}
      </AnimatePresence>

      {/* Settings Panel */}
      <SettingsPanel
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSetting={updateSetting}
        onResetSettings={resetSettings}
      />
    </div>
  );
}
