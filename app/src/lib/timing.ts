/**
 * Timing System for RSVP Reading
 * 
 * Provides natural reading cadence by adding pauses based on punctuation.
 * This mimics how the human brain processes sentence structure.
 */

/** Base pause durations in milliseconds */
const PAUSES = {
  comma: 100,        // , ; :
  period: 250,       // . ! ?
  paragraph: 500,    // \n\n (paragraph break)
  longWord: 50,      // Extra pause for very long words
};

/** Characters that trigger a comma-level pause */
const COMMA_CHARS = new Set([',', ';', ':', ')', ']', '}', '"', "'"]);

/** Characters that trigger a period-level pause */
const PERIOD_CHARS = new Set(['.', '!', '?']);

/**
 * Get the additional pause time for a word based on its ending punctuation
 * @param word - The current word
 * @returns Additional pause duration in milliseconds
 */
export function getPauseForWord(word: string): number {
  if (!word || word.length === 0) return 0;
  
  const lastChar = word[word.length - 1];
  
  if (PERIOD_CHARS.has(lastChar)) return PAUSES.period;
  if (COMMA_CHARS.has(lastChar)) return PAUSES.comma;
  
  // Extra pause for very long words (harder to process)
  if (word.length > 12) return PAUSES.longWord;
  
  return 0;
}

export function getParagraphPause(): number {
  return PAUSES.paragraph;
}

/**
 * Check if a word ends a sentence (has period, exclamation, or question mark)
 * @param word - The word to check
 * @returns True if the word ends a sentence
 */
export function isSentenceEnd(word: string): boolean {
  if (!word || word.length === 0) return false;
  return PERIOD_CHARS.has(word[word.length - 1]);
}

/**
 * Calculate the display duration for a word at a given WPM
 * @param word - The word to display
 * @param wpm - Words per minute
 * @returns Total display duration in milliseconds (base + pause)
 */
export function calculateWordDuration(
  word: string,
  wpm: number,
  paragraphPauseAfter = false
): number {
  if (wpm <= 0) return 0;
  
  // Base duration: 60 seconds / WPM = ms per word
  const baseDuration = (60 * 1000) / wpm;
  
  // Add punctuation pause
  const pause = getPauseForWord(word);
  
  // Longer words get slightly more time
  const lengthBonus = word.length > 8 ? (word.length - 8) * 20 : 0;
  
  return baseDuration + pause + lengthBonus + (paragraphPauseAfter ? PAUSES.paragraph : 0);
}

/**
 * Detect paragraph breaks in text
 * @param text - Full text
 * @returns Array of indices where paragraph breaks occur
 */
export function detectParagraphBreaks(text: string): Set<number> {
  const breaks = new Set<number>();
  const paragraphs = text.split(/\n\s*\n/);
  let wordIndex = 0;
  
  for (let i = 0; i < paragraphs.length; i++) {
    const words = paragraphs[i].trim().split(/\s+/).filter(w => w.length > 0);
    wordIndex += words.length;
    if (i < paragraphs.length - 1) {
      breaks.add(wordIndex);
    }
  }
  
  return breaks;
}

/**
 * Calculate total estimated reading time
 * @param wordCount - Number of words
 * @param wpm - Words per minute
 * @returns Estimated duration in seconds
 */
export function estimateReadingTime(wordCount: number, wpm: number): number {
  if (wpm <= 0) return 0;
  return Math.round((wordCount / wpm) * 60);
}

/**
 * Format seconds into a readable time string
 * @param seconds - Duration in seconds
 * @returns Formatted string like "2m 30s" or "45s"
 */
export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (secs === 0) return `${mins}m`;
  return `${mins}m ${secs}s`;
}
