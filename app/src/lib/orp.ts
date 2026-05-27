/**
 * ORP (Optimal Recognition Point) Calculation Engine
 * 
 * The ORP is the specific letter in a word where the eye should focus.
 * FocusFlow uses a Spritz/ORP-style heuristic:
 * - Words 1-3 chars: ORP at index 0
 * - Words 4-5 chars: ORP at index 1
 * - Words 6-9 chars: ORP at index 2
 * - Words 10-13 chars: ORP at index 3
 * - Longer words: about 30% into the word
 * 
 * This system anchors the ORP at a fixed screen position so the user's
 * eyes never need to move horizontally.
 */

export interface OrpData {
  word: string;
  orpIndex: number;
  beforeOrp: string;
  orpChar: string;
  afterOrp: string;
  paragraphPauseAfter: boolean;
}

/**
 * Calculate the ORP index for a given word
 * @param word - The word to analyze
 * @returns The 0-based index of the ORP character
 */
export function getOrpIndex(word: string): number {
  const len = word.length;
  if (len <= 3) return 0;
  if (len <= 5) return 1;
  if (len <= 9) return 2;
  if (len <= 13) return 3;
  return Math.min(len - 1, Math.max(4, Math.floor(len * 0.3)));
}

/**
 * Split a word into ORP components for rendering
 * @param word - The word to process
 * @returns OrpData containing before/after segments and the ORP character
 */
export function splitWordAtOrp(word: string, paragraphPauseAfter = false): OrpData {
  const cleanWord = word.trim();
  const orpIndex = getOrpIndex(cleanWord);
  
  return {
    word: cleanWord,
    orpIndex,
    beforeOrp: cleanWord.slice(0, orpIndex),
    orpChar: cleanWord[orpIndex] || '',
    afterOrp: cleanWord.slice(orpIndex + 1),
    paragraphPauseAfter,
  };
}

function chunkParagraphWords(words: string[], chunkSize: number): string[] {
  if (chunkSize <= 1) return words;

  const chunks: string[] = [];
  for (let index = 0; index < words.length; index += chunkSize) {
    chunks.push(words.slice(index, index + chunkSize).join(' '));
  }
  return chunks;
}

/**
 * Process a full text into an array of ORP-split word objects
 * @param text - The full input text
 * @returns Array of OrpData for each word
 */
export function processText(text: string, chunkSize = 1): OrpData[] {
  if (!text || text.trim().length === 0) return [];

  const safeChunkSize = Math.max(1, Math.min(3, Math.round(chunkSize)));
  const paragraphs = text
    .trim()
    .split(/\n\s*\n+/)
    .map(paragraph => paragraph.trim())
    .filter(Boolean);

  return paragraphs.flatMap((paragraph, paragraphIndex) => {
    const words = paragraph.split(/\s+/).filter(Boolean);
    const chunks = chunkParagraphWords(words, safeChunkSize);

    return chunks.map((chunk, chunkIndex) => {
      const isLastChunkInParagraph = chunkIndex === chunks.length - 1;
      const hasFollowingParagraph = paragraphIndex < paragraphs.length - 1;
      return splitWordAtOrp(chunk, isLastChunkInParagraph && hasFollowingParagraph);
    });
  });
}

/**
 * Calculate the width of text given a specific font
 * Uses canvas measurement for precise positioning
 */
let canvasContext: CanvasRenderingContext2D | null = null;

function getCanvasContext(): CanvasRenderingContext2D {
  if (!canvasContext) {
    const canvas = document.createElement('canvas');
    canvasContext = canvas.getContext('2d')!;
  }
  return canvasContext;
}

/**
 * Measure the width of a substring for precise ORP anchoring
 * @param text - Text to measure
 * @param fontSize - Font size in pixels
 * @param fontWeight - Font weight (default 300)
 * @returns Width in pixels
 */
export function measureTextWidth(
  text: string, 
  fontSize: number, 
  fontWeight: number = 300
): number {
  const ctx = getCanvasContext();
  ctx.font = `${fontWeight} ${fontSize}px Inter, sans-serif`;
  return ctx.measureText(text).width;
}

/**
 * Calculate the left offset needed to align the ORP character's center
 * at a fixed anchor position.
 * 
 * @param orpData - The word's ORP split data
 * @param fontSize - Current font size in pixels
 * @param containerWidth - Width of the container
 * @returns The left offset in pixels
 */
export function calculateOrpOffset(
  orpData: OrpData,
  fontSize: number,
  containerWidth: number
): number {
  // Measure everything before the ORP character and half of the ORP glyph.
  // Subtracting both places the ORP character's visual center on the anchor.
  const beforeWidth = measureTextWidth(orpData.beforeOrp, fontSize, 300);
  const orpHalfWidth = measureTextWidth(orpData.orpChar, fontSize, 700) / 2;
  
  // The anchor point is the center of the container
  const anchorPoint = containerWidth / 2;
  
  return anchorPoint - beforeWidth - orpHalfWidth;
}
