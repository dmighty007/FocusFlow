import { motion } from 'framer-motion';
import { BookOpen, Clock, Gauge, RotateCcw, ArrowLeft } from 'lucide-react';

interface CompletionViewProps {
  wordsRead: number;
  duration: number;
  avgWpm: number;
  onRestart: () => void;
  onNewText: () => void;
}

/**
 * Completion View - Session end screen
 * 
 * Shows reading statistics in a calm, minimal overlay.
 * Displays words read, time taken, and average WPM.
 * Provides options to restart or read new text.
 */
export function CompletionView({
  wordsRead,
  duration,
  avgWpm,
  onRestart,
  onNewText,
}: CompletionViewProps) {
  const durationSeconds = Math.floor(duration / 1000);
  const minutes = Math.floor(durationSeconds / 60);
  const seconds = durationSeconds % 60;
  const timeStr = minutes > 0 
    ? `${minutes}m ${seconds}s` 
    : `${seconds}s`;

  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#0D0D0D]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Ambient glow */}
      <div 
        className="ambient-glow"
        style={{
          left: '50%',
          top: '40%',
          transform: 'translate(-50%, -50%)',
        }}
      />

      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        {/* Completion label */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mb-8"
        >
          <span className="text-[10px] tracking-[0.3em] uppercase text-[#525252]">
            Session Complete
          </span>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-8 mb-10">
          <StatCard
            icon={<BookOpen className="w-4 h-4" />}
            value={wordsRead.toLocaleString()}
            label="Words Read"
            delay={0.6}
          />
          <StatCard
            icon={<Clock className="w-4 h-4" />}
            value={timeStr}
            label="Duration"
            delay={0.7}
          />
          <StatCard
            icon={<Gauge className="w-4 h-4" />}
            value={avgWpm.toString()}
            label="Avg WPM"
            delay={0.8}
          />
        </div>

        {/* Actions */}
        <motion.div
          className="flex items-center justify-center gap-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0 }}
        >
          <button
            onClick={onRestart}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#1A1A1A] hover:bg-[#252525] text-[#E5E5E5] text-[11px] rounded-lg transition-all border border-[#333]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Read Again</span>
          </button>

          <button
            onClick={onNewText}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#E5E5E5] hover:bg-white text-[#0D0D0D] text-[11px] rounded-lg transition-all font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>New Text</span>
          </button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

// Stat card component
interface StatCardProps {
  icon: React.ReactNode;
  value: string;
  label: string;
  delay: number;
}

function StatCard({ icon, value, label, delay }: StatCardProps) {
  return (
    <motion.div
      className="flex flex-col items-center gap-2"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <span className="text-[#525252]">{icon}</span>
      <span className="text-2xl font-light text-[#E5E5E5] tabular-nums">
        {value}
      </span>
      <span className="text-[10px] text-[#525252] tracking-wide">
        {label}
      </span>
    </motion.div>
  );
}
