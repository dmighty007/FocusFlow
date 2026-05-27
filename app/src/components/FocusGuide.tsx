import { useMemo } from 'react';
import { calculateOrpOffset, measureTextWidth } from '@/lib/orp';
import type { OrpData } from '@/lib/orp';

interface FocusGuideProps {
  fontSize: number;
  containerWidth: number;
  word: OrpData | null;
}

/**
 * Focus Guide Markers
 * 
 * Subtle vertical tick marks positioned at the ORP anchor point
 * to help the user's eye lock onto the fixed reading position.
 * The markers are placed above and below where the ORP character appears,
 * creating a minimal crosshair effect without being distracting.
 */
export function FocusGuide({ fontSize, containerWidth, word }: FocusGuideProps) {
  // Calculate the exact X position of the ORP character
  const orpPosition = useMemo(() => {
    if (!word) return containerWidth / 2;
    
    // Get the left offset of the word container
    const leftOffset = calculateOrpOffset(word, fontSize, containerWidth);
    
    // Measure the width of text before ORP to find where the ORP char starts
    const beforeWidth = measureTextWidth(word.beforeOrp, fontSize, 300);
    
    // Measure half the ORP character width to center the guide on it.
    // This mirrors calculateOrpOffset, so the guide and red glyph share one anchor.
    const orpHalfWidth = measureTextWidth(word.orpChar, fontSize, 700) / 2;
    
    // The ORP character's center position relative to the container
    return leftOffset + beforeWidth + orpHalfWidth;
  }, [word, fontSize, containerWidth]);

  const verticalOffset = fontSize * 0.75;
  const tickHeight = Math.max(8, fontSize * 0.12);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Top tick mark */}
      <div
        className="absolute"
        style={{
          left: `${orpPosition}px`,
          top: `calc(50% - ${verticalOffset}px)`,
          transform: 'translateX(-50%)',
        }}
      >
        <div
          className="w-[1px] bg-[#404040]"
          style={{
            height: `${tickHeight}px`,
            animation: 'pulse-soft 3s ease-in-out infinite',
          }}
        />
      </div>

      {/* Bottom tick mark */}
      <div
        className="absolute"
        style={{
          left: `${orpPosition}px`,
          top: `calc(50% + ${verticalOffset - tickHeight}px)`,
          transform: 'translateX(-50%)',
        }}
      >
        <div
          className="w-[1px] bg-[#404040]"
          style={{
            height: `${tickHeight}px`,
            animation: 'pulse-soft 3s ease-in-out infinite 1.5s',
          }}
        />
      </div>

      {/* Optional: very faint horizontal center line */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        style={{
          width: `${Math.min(200, containerWidth * 0.25)}px`,
          height: '1px',
          background: 'linear-gradient(90deg, transparent 0%, rgba(64, 64, 64, 0.3) 50%, transparent 100%)',
        }}
      />
    </div>
  );
}
