import { useState, useRef, useEffect, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Send, ShieldCheck } from 'lucide-react';

interface ConfessionalInputProps {
  onSubmit: (message: string) => void;
  isLoading?: boolean;
  compact?: boolean;
  onFocusChange?: (focused: boolean) => void;
}

const sampleQuestions = [
  "I am appointed as class leader. What should I do?",
  "How to control my anger?",
  "My friend lied to me. Should I forgive?",
  "Why is education important?",
  "How to be a good friend?",
];

export function ConfessionalInput({ onSubmit, isLoading = false, compact = false, onFocusChange }: ConfessionalInputProps) {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-expand textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    }
  }, [message]);

  const handleFocus = () => {
    setIsFocused(true);
    onFocusChange?.(true);
  };

  const handleBlur = () => {
    if (!message.trim()) {
      setIsFocused(false);
      onFocusChange?.(false);
    }
  };

  const handleSubmit = (e?: FormEvent) => {
    e?.preventDefault();
    if (message.trim() && !isLoading) {
      onSubmit(message.trim());
      setMessage('');
      setIsFocused(false);
      onFocusChange?.(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSuggestionClick = (question: string) => {
    if (!isLoading) {
      onSubmit(question);
    }
  };

  if (compact) {
    return (
      <motion.form
        onSubmit={handleSubmit}
        className="relative max-w-2xl mx-auto"
      >
        <div className="relative flex items-center backdrop-blur-md rounded-2xl 
                        bg-card/80 border border-border/50 shadow-lg overflow-hidden">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask another question..."
            disabled={isLoading}
            rows={1}
            className="flex-1 resize-none bg-transparent px-5 py-4 text-base text-foreground
                       placeholder:text-muted-foreground/50 focus:outline-none
                       disabled:opacity-50 font-body"
          />
          <motion.button
            type="submit"
            disabled={!message.trim() || isLoading}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="mr-2 p-2.5 rounded-xl bg-gradient-temple text-primary-foreground
                       disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200"
          >
            <Send className="w-4 h-4" />
          </motion.button>
        </div>
      </motion.form>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="w-full max-w-2xl mx-auto"
    >
      {/* The Parchment Altar */}
      <form onSubmit={handleSubmit} className="relative">
        <div className={`relative rounded-2xl transition-all duration-500
                        bg-[hsl(37,45%,97%)] border border-[hsl(36,40%,82%)]
                        shadow-[inset_0_2px_8px_hsl(24_30%_15%/0.06)]
                        ${isFocused 
                          ? 'shadow-[inset_0_2px_8px_hsl(24_30%_15%/0.06),0_0_25px_-5px_hsl(38_55%_52%/0.25)] border-[hsl(38,45%,68%)]' 
                          : ''
                        }`}>
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder="What is weighing on your mind today?"
            disabled={isLoading}
            rows={3}
            className="w-full resize-none bg-transparent 
                       px-6 pt-5 pb-12 text-lg md:text-xl text-foreground
                       font-body leading-[1.9] tracking-wide
                       placeholder:text-muted-foreground/40 placeholder:font-body
                       focus:outline-none disabled:opacity-50
                       rounded-2xl"
          />
          
          {/* Send button inside bottom-right */}
          <motion.button
            type="submit"
            disabled={!message.trim() || isLoading}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="absolute bottom-3 right-3 p-2.5 rounded-xl bg-gradient-temple text-primary-foreground
                       disabled:opacity-20 disabled:cursor-not-allowed
                       transition-all duration-300 hover:shadow-glow"
          >
            <Send className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Sacred Seal - Privacy Microcopy */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-3 flex items-center justify-center gap-1.5"
        >
          <ShieldCheck className="w-3 h-3 text-muted-foreground" strokeWidth={1.5} />
          <span className="text-xs text-muted-foreground italic tracking-wide">
            Your thoughts are private. Speak freely.
          </span>
        </motion.div>

        <p className="text-center text-[10px] text-muted-foreground mt-1 italic">
          Press Enter to seek wisdom · Shift+Enter for new line
        </p>
      </form>

      {/* Whisper Chips — below the altar */}
      <div className="mt-6 flex flex-wrap gap-2 justify-center">
        {sampleQuestions.map((question, index) => (
          <motion.button
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 + index * 0.08 }}
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => handleSuggestionClick(question)}
            disabled={isLoading}
            className="px-3.5 py-2 text-xs md:text-sm bg-transparent border-0 rounded-full 
                       text-muted-foreground/50 hover:text-foreground/80
                       transition-all duration-300 disabled:opacity-30
                       hover:shadow-[0_0_12px_hsl(38_55%_52%/0.1)]"
          >
            {question}
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
