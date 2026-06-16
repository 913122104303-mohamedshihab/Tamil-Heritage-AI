import { motion } from 'framer-motion';
import { Sparkles, Bell, BellOff } from 'lucide-react';

interface WisdomHeaderProps {
  compact?: boolean;
  isAudioEnabled?: boolean;
  onToggleAudio?: () => void;
}

function ShrutiToggle({ isAudioEnabled, onToggleAudio }: { isAudioEnabled: boolean; onToggleAudio: () => void }) {
  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={onToggleAudio}
      aria-label={isAudioEnabled ? 'Mute ambient sound' : 'Enable ambient sound'}
      className={`p-2 rounded-full transition-all duration-500 ${
        isAudioEnabled
          ? 'opacity-100 text-temple-gold shadow-[0_0_12px_hsl(var(--temple-gold)/0.3)]'
          : 'opacity-50 text-muted-foreground hover:opacity-75'
      }`}
    >
      {isAudioEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
    </motion.button>
  );
}

export function WisdomHeader({ compact = false, isAudioEnabled = false, onToggleAudio }: WisdomHeaderProps) {
  if (compact) {
    return (
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative py-4 px-6 text-center border-b border-border/20 transition-colors duration-[1500ms]"
      >
        <div className="flex items-center justify-center gap-3">
          <span className="text-temple-gold text-lg">✦</span>
          <h1 className="font-display text-lg md:text-xl text-foreground font-semibold tracking-wide">
            Ancient Tamil Wisdom
          </h1>
          <span className="tamil-text text-sm text-muted-foreground">
            தமிழ் ஞான சுடர்
          </span>
          <span className="text-temple-gold text-lg">✦</span>
          {onToggleAudio && <ShrutiToggle isAudioEnabled={isAudioEnabled} onToggleAudio={onToggleAudio} />}
        </div>
      </motion.header>
    );
  }

  return (
    <motion.header 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="relative py-8 px-6 text-center transition-colors duration-[1500ms]"
    >
      {/* Audio toggle */}
      {onToggleAudio && (
        <div className="absolute top-4 right-4 z-10">
          <ShrutiToggle isAudioEnabled={isAudioEnabled} onToggleAudio={onToggleAudio} />
        </div>
      )}
      {/* Decorative top border */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-temple" />
      
      {/* Temple ornament */}
      <motion.div 
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
        className="flex items-center justify-center gap-3 mb-4"
      >
        <span className="text-temple-gold text-2xl">✦</span>
        <div className="w-16 h-px bg-gradient-to-r from-transparent via-temple-gold to-transparent" />
        <span className="text-3xl">🪔</span>
        <div className="w-16 h-px bg-gradient-to-r from-transparent via-temple-gold to-transparent" />
        <span className="text-temple-gold text-2xl">✦</span>
      </motion.div>

      {/* Title */}
      <h1 className="font-display text-3xl md:text-4xl lg:text-5xl text-gradient-temple font-bold mb-2">
        Ancient Tamil Wisdom
      </h1>
      
      {/* Tamil title */}
      <p className="tamil-text text-xl md:text-2xl text-foreground/80 mb-3">
        தமிழ் ஞான சுடர்
      </p>
      
      {/* Subtitle */}
      <motion.p 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-muted-foreground flex items-center justify-center gap-2"
      >
        <Sparkles className="w-4 h-4 text-temple-gold" />
        <span className="text-sm md:text-base">
          Discover timeless wisdom from Thirukkural & Aathichudi
        </span>
        <Sparkles className="w-4 h-4 text-temple-gold" />
      </motion.p>

      {/* Decorative bottom */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex items-center gap-2">
        <div className="w-12 md:w-24 h-px bg-gradient-to-r from-transparent to-temple-gold/50" />
        <span className="text-temple-gold text-sm">❖</span>
        <div className="w-12 md:w-24 h-px bg-gradient-to-l from-transparent to-temple-gold/50" />
      </div>
    </motion.header>
  );
}
