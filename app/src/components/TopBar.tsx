import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Settings, ArrowLeft } from 'lucide-react';

interface TopBarProps {
  onToggleSettings: () => void;
  onGoToInput: () => void;
  isVisible: boolean;
}

/**
 * Top Bar - Minimal header shown on hover at top edge
 * 
 * Contains the app logo and a settings button.
 * Only appears when the user hovers near the top of the screen.
 */
export function TopBar({ onToggleSettings, onGoToInput, isVisible }: TopBarProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed top-0 left-0 right-0 z-50"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          <div className="bg-[#0D0D0D]/80 backdrop-blur-md border-b border-[#1A1A1A]">
            <div className="max-w-4xl mx-auto px-6 py-3 flex items-center justify-between">
              {/* Logo */}
              <button
                onClick={onGoToInput}
                className="flex items-center gap-2.5 group"
              >
                <Zap className="w-3.5 h-3.5 text-[#FF3333]" />
                <span className="text-[10px] tracking-[0.3em] uppercase text-[#525252] group-hover:text-[#A3A3A3] transition-colors">
                  FocusFlow
                </span>
              </button>

              {/* Right actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={onGoToInput}
                  className="p-2 text-[#525252] hover:text-[#A3A3A3] transition-colors rounded"
                  title="New text"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={onToggleSettings}
                  className="p-2 text-[#525252] hover:text-[#A3A3A3] transition-colors rounded"
                  title="Settings"
                >
                  <Settings className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
