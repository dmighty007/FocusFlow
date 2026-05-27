import { useState, useCallback, useEffect } from 'react';

export interface AppSettings {
  wpm: number;
  fontSize: number;
  showFocusGuide: boolean;
  showProgress: boolean;
  meditationMode: boolean;
  dyslexiaFont: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  chunkSize: number;
  autoProgress: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  wpm: 300,
  fontSize: 72,
  showFocusGuide: true,
  showProgress: true,
  meditationMode: false,
  dyslexiaFont: false,
  highContrast: false,
  reducedMotion: false,
  chunkSize: 1,
  autoProgress: true,
};

const STORAGE_KEY = 'focusflow_settings';

function loadSettings(): AppSettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch {
    // Fallback to defaults if localStorage fails
  }
  return { ...DEFAULT_SETTINGS };
}

function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Silently fail if localStorage is unavailable
  }
}

export function useSettings() {
  const [settings, setSettingsState] = useState<AppSettings>(loadSettings);

  // Persist settings whenever they change
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const updateSetting = useCallback(<K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K]
  ) => {
    setSettingsState(prev => ({ ...prev, [key]: value }));
  }, []);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettingsState(prev => ({ ...prev, ...partial }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettingsState({ ...DEFAULT_SETTINGS });
  }, []);

  return {
    settings,
    updateSetting,
    updateSettings,
    resetSettings,
  };
}
