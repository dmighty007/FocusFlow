import { useState, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Upload, FileText, ArrowRight, Zap, Library } from 'lucide-react';

interface InputViewProps {
  onStartReading: (text: string) => void;
}

const EXAMPLE_TEXTS = [
  {
    title: 'Focus Primer',
    text: `Take a slow breath. Let your shoulders drop. Reading can become a quiet instrument of attention.

One word arrives. One word leaves. The mind follows the rhythm without chasing the line across the page.

This is FocusFlow: meditation through reading. The red letter is your fixed point. Rest your gaze there and let the sentence assemble itself in silence.`,
  },
  {
    title: 'Alice',
    text: `Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do.

Once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it.

So she was considering in her own mind whether the pleasure of making a daisy-chain would be worth the trouble of getting up.`,
  },
  {
    title: 'Sherlock',
    text: `To Sherlock Holmes she is always the woman. I have seldom heard him mention her under any other name.

In his eyes she eclipses and predominates the whole of her sex. It was not that he felt any emotion akin to love.

All emotions, and that one particularly, were abhorrent to his cold, precise, but admirably balanced mind.`,
  },
  {
    title: 'Moby-Dick',
    text: `Call me Ishmael. Some years ago, never mind how long precisely, having little or no money in my purse, I thought I would sail about a little and see the watery part of the world.

It is a way I have of driving off the spleen and regulating the circulation.`,
  },
  {
    title: 'Pride',
    text: `It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.

However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families.`,
  },
  {
    title: 'Sci-Fi Pulse',
    text: `The station lights dimmed to a blue line along the corridor. Beyond the glass, the planet turned with impossible patience.

Mara counted three breaths before the signal returned. The message was only six words, but every word changed the shape of the mission.`,
  },
  {
    title: 'Breath Cycle',
    text: `Inhale for four. Hold for two. Exhale for six.

Let the eyes soften. Let the word arrive at the same point again and again.

Attention is not force. Attention is return.`,
  },
  {
    title: 'Technical',
    text: `A resilient interface removes unnecessary decisions. It makes the primary action visible, keeps state predictable, and responds without surprise.

Performance is not only speed. It is also rhythm, stability, and the absence of visual noise.`,
  },
];

/**
 * Input View - Text entry screen
 * 
 * A clean, centered interface where users paste or upload text.
 * The design is minimal and calm, inviting the user to enter
 * their reading material before transitioning to the immersive mode.
 */
export function InputView({ onStartReading }: InputViewProps) {
  const [text, setText] = useState(EXAMPLE_TEXTS[0].text);
  const [selectedExample, setSelectedExample] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const wordCount = text.trim().split(/\s+/).filter(w => w.length > 0).length;
  const canStart = wordCount > 0;

  const handleStart = useCallback(() => {
    if (canStart) {
      onStartReading(text);
    }
  }, [text, canStart, onStartReading]);

  const handleFileUpload = useCallback((file: File) => {
    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setText(content);
      };
      reader.readAsText(file);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  }, [handleFileUpload]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
  }, [handleFileUpload]);

  const loadExampleText = useCallback((index: number) => {
    setSelectedExample(index);
    setText(EXAMPLE_TEXTS[index].text);
  }, []);

  return (
    <motion.div
      className="w-full h-screen flex flex-col items-center justify-center px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      <motion.div 
        className="mb-8 text-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
      >
        <div className="flex items-center justify-center gap-3 mb-3">
          <Zap className="w-5 h-5 text-[#FF3333]" />
          <h1 className="text-[11px] font-medium tracking-[0.3em] uppercase text-[#A3A3A3]">
            FocusFlow
          </h1>
        </div>
        <p className="text-[#525252] text-xs tracking-wide">
          Meditation through reading
        </p>
      </motion.div>

      {/* Text Input Area */}
      <motion.div 
        className="w-full max-w-5xl grid gap-4 lg:grid-cols-[1fr_18rem]"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <div
          className={`relative border border-[#333] rounded-lg transition-all duration-300 ${
            isDragging ? 'border-[#FF3333] bg-[#1a0a0a]' : 'bg-[#1A1A1A] hover:border-[#444]'
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your text here to begin..."
            className="w-full h-64 bg-transparent text-[#E5E5E5] text-sm leading-relaxed p-5 resize-none outline-none placeholder-[#525252]"
            spellCheck={false}
          />

          {/* Bottom bar inside textarea */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#2a2a2a]">
            <div className="flex items-center gap-4">
              {/* Word count */}
              <span className="text-[11px] text-[#525252]">
                {wordCount > 0 ? `${wordCount} words` : 'Paste or drop text'}
              </span>

              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt"
                onChange={handleFileInputChange}
                className="hidden"
              />

              {/* Upload button */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 text-[11px] text-[#525252] hover:text-[#A3A3A3] transition-colors"
              >
                <Upload className="w-3 h-3" />
                <span>Upload TXT</span>
              </button>

              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-[#525252]">
                <FileText className="w-3 h-3" />
                EPUB/PDF ready
              </span>
            </div>

            {/* Start button */}
            <button
              onClick={handleStart}
              disabled={!canStart}
              className={`flex items-center gap-2 px-4 py-2 rounded text-[11px] font-medium tracking-wide transition-all duration-300 ${
                canStart
                  ? 'bg-[#E5E5E5] text-[#0D0D0D] hover:bg-white'
                  : 'bg-[#2a2a2a] text-[#525252] cursor-not-allowed'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Begin Reading</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Drag overlay */}
        {isDragging && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-[#FF3333] text-sm">Drop file here</span>
          </div>
        )}

        <div className="border border-[#242424] bg-[#111]/80 rounded-lg p-3">
          <div className="flex items-center gap-2 px-1 pb-3">
            <Library className="w-3.5 h-3.5 text-[#FF4D4D]" />
            <span className="text-[10px] tracking-[0.22em] uppercase text-[#737373]">
              Examples
            </span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
            {EXAMPLE_TEXTS.map((example, index) => (
              <button
                key={example.title}
                onClick={() => loadExampleText(index)}
                className={`min-h-9 px-3 py-2 rounded-md border text-left text-[11px] transition-colors ${
                  selectedExample === index
                    ? 'border-[#FF4D4D]/70 bg-[#FF4D4D]/10 text-[#F5F5F5]'
                    : 'border-[#2A2A2A] bg-[#161616] text-[#737373] hover:border-[#3A3A3A] hover:text-[#CFCFCF]'
                }`}
              >
                {example.title}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Footer hints */}
      <motion.div 
        className="mt-8 flex items-center gap-6 text-[10px] text-[#404040] tracking-wide"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
      >
        <span className="flex items-center gap-1.5">
          <kbd className="px-1.5 py-0.5 bg-[#1A1A1A] border border-[#333] rounded text-[9px]">Space</kbd>
          Play/Pause
        </span>
        <span className="flex items-center gap-1.5">
          <kbd className="px-1.5 py-0.5 bg-[#1A1A1A] border border-[#333] rounded text-[9px]">↑↓</kbd>
          Speed
        </span>
        <span className="flex items-center gap-1.5">
          <kbd className="px-1.5 py-0.5 bg-[#1A1A1A] border border-[#333] rounded text-[9px]">←→</kbd>
          Seek
        </span>
      </motion.div>
    </motion.div>
  );
}
