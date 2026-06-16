import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

const loadingSteps = [
  { english: 'Reading your heart...', tamil: 'உங்கள் மனதைப் படிக்கிறது...' },
  { english: 'Searching the 1330 verses...', tamil: '1330 குறள்களைத் தேடுகிறது...' },
  { english: 'Weaving ancient wisdom...', tamil: 'பண்டைய ஞானத்தை பின்னுகிறது...' },
];

// Incense smoke animation variants
const smokeVariants = {
  enter: {
    opacity: 0,
    y: 20,
    filter: 'blur(8px)',
  },
  center: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
  },
  exit: {
    opacity: 0,
    y: -30,
    filter: 'blur(6px)',
  },
};

export function LoadingWisdom() {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((prev) => Math.min(prev + 1, loadingSteps.length - 1));
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const step = loadingSteps[stepIndex];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center min-h-[50vh]"
    >
      {/* Animated temple lamp — glowing in the dark */}
      <motion.div
        animate={{ 
          scale: [1, 1.15, 1],
          opacity: [0.6, 1, 0.6],
        }}
        transition={{ 
          duration: 2, 
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="text-7xl mb-8 drop-shadow-[0_0_30px_hsl(38,55%,52%)]"
      >
        🪔
      </motion.div>

      {/* Incense-smoke fading text */}
      <div className="h-20 flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={stepIndex}
            variants={smokeVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="text-center"
          >
            <p className="font-display text-xl md:text-2xl text-temple-gold tracking-wide">
              {step.english}
            </p>
            <p className="tamil-text text-base text-muted-foreground mt-2 opacity-70">
              {step.tamil}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Subtle progress dots */}
      <div className="flex gap-3 mt-8">
        {loadingSteps.map((_, i) => (
          <motion.div
            key={i}
            animate={{
              scale: i === stepIndex ? 1.4 : 1,
              backgroundColor: i <= stepIndex 
                ? 'hsl(38 55% 52%)' 
                : 'hsl(38 20% 25%)',
              boxShadow: i === stepIndex
                ? '0 0 12px hsl(38 55% 52% / 0.6)'
                : '0 0 0px transparent',
            }}
            transition={{ duration: 0.4 }}
            className="w-2 h-2 rounded-full"
          />
        ))}
      </div>
    </motion.div>
  );
}
