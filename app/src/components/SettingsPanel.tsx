import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Type,
  Eye,
  Gauge,
  RotateCcw,
  Contrast,
  Zap,
  Layers,
  Accessibility,
  Glasses,
} from 'lucide-react';
import type { AppSettings } from '@/hooks/useSettings';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  onResetSettings: () => void;
}

/**
 * Settings Panel - Overlay for adjusting reading preferences
 * 
 * Slides in from the right side with a frosted glass effect.
 * Contains controls for font size, WPM, focus guide, themes,
 * accessibility options, and reading mode preferences.
 */
export function SettingsPanel({
  isOpen,
  onClose,
  settings,
  onUpdateSetting,
  onResetSettings,
}: SettingsPanelProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            className="fixed right-0 top-0 bottom-0 w-80 bg-[#0D0D0D]/95 backdrop-blur-xl border-l border-[#1A1A1A] z-50 overflow-y-auto"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#1A1A1A]">
              <h2 className="text-[12px] font-medium tracking-[0.2em] uppercase text-[#A3A3A3]">
                Settings
              </h2>
              <button
                onClick={onClose}
                className="p-1.5 text-[#525252] hover:text-[#E5E5E5] transition-colors rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Settings Content */}
            <div className="px-6 py-6 space-y-8">
              {/* Reading Speed */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Gauge className="w-3.5 h-3.5 text-[#525252]" />
                  <label className="text-[11px] text-[#A3A3A3] tracking-wide">
                    Reading Speed
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={100}
                    max={1200}
                    step={10}
                    value={settings.wpm}
                    onChange={(e) => onUpdateSetting('wpm', Number(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-[11px] text-[#E5E5E5] w-12 text-right tabular-nums">
                    {settings.wpm}
                  </span>
                </div>
                <div className="flex justify-between text-[9px] text-[#404040]">
                  <span>100</span>
                  <span>1200 WPM</span>
                </div>
              </div>

              {/* Font Size */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Type className="w-3.5 h-3.5 text-[#525252]" />
                  <label className="text-[11px] text-[#A3A3A3] tracking-wide">
                    Font Size
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={32}
                    max={120}
                    step={2}
                    value={settings.fontSize}
                    onChange={(e) => onUpdateSetting('fontSize', Number(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-[11px] text-[#E5E5E5] w-10 text-right tabular-nums">
                    {settings.fontSize}
                  </span>
                </div>
              </div>

              {/* Chunk Size */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-[#525252]" />
                  <label className="text-[11px] text-[#A3A3A3] tracking-wide">
                    Words Per Display
                  </label>
                </div>
                <div className="flex gap-2">
                  {[1, 2, 3].map((size) => (
                    <button
                      key={size}
                      onClick={() => onUpdateSetting('chunkSize', size)}
                      className={`flex-1 py-2 text-[11px] rounded border transition-all ${
                        settings.chunkSize === size
                          ? 'border-[#FF3333] text-[#FF3333] bg-[#FF3333]/10'
                          : 'border-[#333] text-[#525252] hover:border-[#444] hover:text-[#A3A3A3]'
                      }`}
                    >
                      {size} {size === 1 ? 'word' : 'words'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-4">
                <ToggleRow
                  icon={<Eye className="w-3.5 h-3.5" />}
                  label="Focus Guide"
                  description="Show anchor markers"
                  value={settings.showFocusGuide}
                  onChange={(v) => onUpdateSetting('showFocusGuide', v)}
                />

                <ToggleRow
                  icon={<Zap className="w-3.5 h-3.5" />}
                  label="Meditation Mode"
                  description="Ambient pulse and acceleration"
                  value={settings.meditationMode}
                  onChange={(v) => onUpdateSetting('meditationMode', v)}
                />

                <ToggleRow
                  icon={<Contrast className="w-3.5 h-3.5" />}
                  label="High Contrast"
                  description="Enhanced visibility"
                  value={settings.highContrast}
                  onChange={(v) => onUpdateSetting('highContrast', v)}
                />

                <ToggleRow
                  icon={<Accessibility className="w-3.5 h-3.5" />}
                  label="Reduced Motion"
                  description="Minimize transitions"
                  value={settings.reducedMotion}
                  onChange={(v) => onUpdateSetting('reducedMotion', v)}
                />

                <ToggleRow
                  icon={<Glasses className="w-3.5 h-3.5" />}
                  label="Dyslexia Font"
                  description="Use a wider fallback face"
                  value={settings.dyslexiaFont}
                  onChange={(v) => onUpdateSetting('dyslexiaFont', v)}
                />
              </div>

              {/* Reset */}
              <div className="pt-4 border-t border-[#1A1A1A]">
                <button
                  onClick={onResetSettings}
                  className="flex items-center gap-2 text-[11px] text-[#525252] hover:text-[#A3A3A3] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Defaults</span>
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// Toggle row component
interface ToggleRowProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

function ToggleRow({ icon, label, description, value, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <span className="text-[#525252]">{icon}</span>
        <div>
          <div className="text-[11px] text-[#E5E5E5]">{label}</div>
          <div className="text-[10px] text-[#525252]">{description}</div>
        </div>
      </div>
      <button
        onClick={() => onChange(!value)}
        className={`relative w-9 h-5 rounded-full transition-colors ${
          value ? 'bg-[#FF3333]' : 'bg-[#333]'
        }`}
      >
        <div
          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
            value ? 'translate-x-4' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}
