import { useState, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Send, Sparkles } from 'lucide-react';

interface ChatInputProps {
  onSubmit: (message: string) => void;
  isLoading?: boolean;
}

const sampleQuestions = [
  "I am appointed as class leader. What should I do?",
  "How to control my anger?",
  "My friend lied to me. Should I forgive?",
  "Why is education important?",
  "How to be a good friend?",
];

export function ChatInput({ onSubmit, isLoading = false }: ChatInputProps) {
  const [message, setMessage] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (message.trim() && !isLoading) {
      onSubmit(message.trim());
      setMessage('');
    }
  };

  const handleSuggestionClick = (question: string) => {
    if (!isLoading) {
      onSubmit(question);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="w-full"
    >
      {/* Sample questions */}
      <div className="mb-4 flex flex-wrap gap-2 justify-center">
        {sampleQuestions.map((question, index) => (
          <motion.button
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 + index * 0.1 }}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleSuggestionClick(question)}
            disabled={isLoading}
            className="px-3 py-2 text-xs md:text-sm bg-card border border-border rounded-full 
                       text-muted-foreground hover:text-foreground hover:border-temple-gold/50
                       transition-all duration-200 hover:shadow-temple disabled:opacity-50"
          >
            {question}
          </motion.button>
        ))}
      </div>

      {/* Input form */}
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center">
          <div className="absolute left-4 text-temple-gold">
            <Sparkles className="w-5 h-5" />
          </div>
          
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask for wisdom... / ஞானம் கேளுங்கள்..."
            disabled={isLoading}
            className="ancient-input pl-12 pr-14 py-4 text-base md:text-lg
                       placeholder:text-muted-foreground/70
                       disabled:opacity-50 disabled:cursor-not-allowed"
          />
          
          <motion.button
            type="submit"
            disabled={!message.trim() || isLoading}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="absolute right-2 p-2.5 rounded-lg bg-gradient-temple text-primary-foreground
                       disabled:opacity-40 disabled:cursor-not-allowed
                       transition-all duration-200 hover:shadow-glow"
          >
            <Send className="w-5 h-5" />
          </motion.button>
        </div>
      </form>

      {/* Helper text */}
      <p className="mt-2 text-center text-xs text-muted-foreground">
        Ask any question about life, friendship, learning, or values
      </p>
    </motion.div>
  );
}
