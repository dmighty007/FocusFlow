import { useMemo, useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { calculateOrpOffset } from '@/lib/orp';
import type { OrpData } from '@/lib/orp';
import { FocusGuide } from './FocusGuide';

interface ReadingViewProps {
  word: OrpData | null;
  fontSize: number;
  showFocusGuide: boolean;
  isPlaying: boolean;
  reducedMotion: boolean;
  wordIndex: number;
  dyslexiaFont: boolean;
  highContrast: boolean;
}

/**
 * The core reading display component.
 *
 * ORP Anchoring Strategy:
 * Instead of centering the entire word, we calculate the width of the text
 * BEFORE the ORP character and offset the word container by that amount.
 * This ensures the ORP letter stays at the exact same horizontal position
 * for every word, eliminating the need for eye movement.
 *
 * The calculation uses Canvas text measurement for sub-pixel precision:
 * 1. Measure width of text before ORP at the current font size
 * 2. The anchor point is always containerWidth / 2
 * 3. leftOffset = anchorPoint - beforeOrpWidth
 * 4. Apply this offset to position the word
 */
export function ReadingView({
  word,
  fontSize,
  showFocusGuide,
  isPlaying,
  reducedMotion,
  wordIndex,
  dyslexiaFont,
  highContrast,
}: ReadingViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(800);

  // Measure container width for ORP calculation
  useEffect(() => {
    const measure = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Calculate the left offset to anchor the ORP character
  const leftOffset = useMemo(() => {
    if (!word) return containerWidth / 2;
    return calculateOrpOffset(word, fontSize, containerWidth);
  }, [word, fontSize, containerWidth]);

  // Animation variants for word transitions
  const wordVariants = {
    enter: {
      opacity: 0,
      scale: reducedMotion ? 1 : 0.98,
    },
    center: {
      opacity: 1,
      scale: 1,
    },
    exit: {
      opacity: 0,
      scale: reducedMotion ? 1 : 1.01,
    },
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex items-center justify-center overflow-hidden"
    >
      {/* Ambient breathing glow behind the word */}
      <div
        className="ambient-glow"
        style={{
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      />

      {/* Focus guide markers */}
      {showFocusGuide && (
        <FocusGuide
          fontSize={fontSize}
          containerWidth={containerWidth}
          word={word}
        />
      )}

      {/* Paused indicator */}
      {!isPlaying && word && (
        <div
          className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
          style={{ top: `calc(50% + ${fontSize * 0.8}px)` }}
        >
          <div className="w-1 h-1 rounded-full bg-[#FF3333] animate-pulse" />
          <span className="text-[9px] text-[#404040] tracking-[0.2em] uppercase">Paused</span>
        </div>
      )}

      {/* The reading word with ORP anchoring */}
      <div className="relative w-full h-full flex items-center justify-center">
        <AnimatePresence mode="sync">
          {word ? (
            <motion.div
              key={wordIndex}
              className={`reading-word absolute ${dyslexiaFont ? 'dyslexia-reading-font' : ''}`}
              style={{
                fontSize: `${fontSize}px`,
                lineHeight: '1.2',
                left: `${leftOffset}px`,
                top: '50%',
                transform: 'translateY(-50%)',
                willChange: 'transform, opacity',
              }}
              variants={wordVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                duration: reducedMotion ? 0 : 0.08,
                ease: [0.45, 0.05, 0.55, 0.95],
              }}
            >
              {/* Before ORP */}
              <span className={highContrast ? 'text-white' : 'text-[#E5E5E5]'}>
                {word.beforeOrp}
              </span>

              {/* ORP character - the anchor point */}
              <span className="orp-letter">
                {word.orpChar}
              </span>

              {/* After ORP */}
              <span className={highContrast ? 'text-white' : 'text-[#E5E5E5]'}>
                {word.afterOrp}
              </span>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              className="text-[#525252] text-lg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              Ready
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
