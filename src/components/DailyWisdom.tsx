import { motion } from 'framer-motion';
import { Sunrise, RefreshCw } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getRandomWisdom, type Kural, type Aathichudi } from '@/lib/wisdomService';

export function DailyWisdom() {
  const [wisdom, setWisdom] = useState<{ kural: Kural; aathichudi: Aathichudi } | null>(null);

  const refreshWisdom = () => {
    setWisdom(getRandomWisdom());
  };

  useEffect(() => {
    refreshWisdom();
  }, []);

  if (!wisdom) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      className="w-full max-w-2xl mx-auto mb-8"
    >
      <div className="relative p-6 rounded-2xl bg-gradient-to-br from-temple-gold/5 to-copper/5 
                      border border-temple-gold/20 backdrop-blur-sm">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sunrise className="w-5 h-5 text-temple-gold" />
            <span className="text-sm font-medium text-temple-gold">Daily Wisdom</span>
            <span className="tamil-text text-sm text-muted-foreground">• தினசரி ஞானம்</span>
          </div>
          <motion.button
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.3 }}
            onClick={refreshWisdom}
            className="p-2 rounded-lg hover:bg-temple-gold/10 transition-colors"
          >
            <RefreshCw className="w-4 h-4 text-temple-gold" />
          </motion.button>
        </div>

        {/* Aathichudi highlight */}
        <motion.div
          key={wisdom.aathichudi.number}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-4 p-4 rounded-xl bg-parchment/50"
        >
          <p className="tamil-text text-2xl font-semibold text-foreground mb-2">
            {wisdom.aathichudi.poem}
          </p>
          <p className="text-sm text-muted-foreground italic">
            "{wisdom.aathichudi.translation}"
          </p>
        </motion.div>

        {/* Kural preview */}
        <motion.div
          key={wisdom.kural.Number}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="p-4 rounded-lg border border-border/50 bg-card/50"
        >
          <p className="text-xs text-muted-foreground mb-2">
            திருக்குறள் #{wisdom.kural.Number}
          </p>
          <p className="tamil-text text-sm text-foreground/80 mb-1">
            {wisdom.kural.Line1} {wisdom.kural.Line2}
          </p>
          <p className="text-xs text-muted-foreground italic">
            {wisdom.kural.Translation}
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
