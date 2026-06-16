import { motion } from 'framer-motion';
import { BookOpen, ScrollText } from 'lucide-react';
import type { Kural, Aathichudi } from '@/lib/wisdomService';
import { getChapterInfo } from '@/lib/wisdomService';
import { VoiceNarrationCompact } from './VoiceNarration';

interface KuralCardProps {
  kural: Kural;
  index: number;
}

export function KuralCard({ kural, index }: KuralCardProps) {
  const chapterInfo = getChapterInfo(kural.Number);
  
  // Prepare text for narration
  const tamilText = `${kural.Line1} ${kural.Line2}`;
  const englishText = kural.Translation || '';
  
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className="verse-card group"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-temple-gold/10">
            <BookOpen className="w-5 h-5 text-temple-gold" />
          </div>
          <div>
            <h4 className="font-display text-sm font-semibold text-foreground">
              திருக்குறள் {kural.Number}
            </h4>
            {chapterInfo && (
              <p className="text-xs text-muted-foreground">
                {chapterInfo.chapter} • {chapterInfo.chapterEnglish}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <VoiceNarrationCompact text={tamilText} language="tamil" />
          <span className="wisdom-badge text-xs">Thirukkural</span>
        </div>
      </div>

      {/* Tamil verse */}
      <div className="mb-4 p-4 bg-parchment-dark/30 rounded-lg border border-temple-gold/10">
        <p className="tamil-text text-lg text-foreground leading-relaxed">
          {kural.Line1}
        </p>
        <p className="tamil-text text-lg text-foreground leading-relaxed">
          {kural.Line2}
        </p>
      </div>

      {/* English translation */}
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm text-foreground/90 italic flex-1">
            "{kural.Translation}"
          </p>
          <VoiceNarrationCompact text={englishText} language="english" />
        </div>
        
        {kural.mv && (
          <details className="group/details">
            <summary className="text-xs text-temple-gold cursor-pointer hover:text-temple-gold-dark transition-colors">
              பொருள் விளக்கம் (Meaning)
            </summary>
            <p className="mt-2 tamil-text text-sm text-muted-foreground pl-3 border-l-2 border-temple-gold/30">
              {kural.mv}
            </p>
          </details>
        )}

        {kural.explanation && (
          <p className="text-xs text-muted-foreground">
            {kural.explanation}
          </p>
        )}
      </div>
    </motion.div>
  );
}

interface AathichudiCardProps {
  aathichudi: Aathichudi;
  index: number;
}

export function AathichudiCard({ aathichudi, index }: AathichudiCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 + 0.2 }}
      className="verse-card group"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-palm-green/10">
            <ScrollText className="w-5 h-5 text-palm-green" />
          </div>
          <div>
            <h4 className="font-display text-sm font-semibold text-foreground">
              ஆத்திசூடி {aathichudi.number}
            </h4>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <VoiceNarrationCompact text={aathichudi.poem} language="tamil" />
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium
                          bg-palm-green/10 text-palm-green border border-palm-green/20">
            Aathichudi
          </span>
        </div>
      </div>

      {/* Tamil poem */}
      <div className="mb-4 p-4 bg-palm-green/5 rounded-lg border border-palm-green/10">
        <p className="tamil-text text-xl text-foreground font-semibold text-center">
          {aathichudi.poem}
        </p>
      </div>

      {/* Meaning and translation */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <p className="text-xs font-medium text-palm-green mb-1">English</p>
            <p className="text-sm text-foreground">
              {aathichudi.translation}
            </p>
          </div>
          <VoiceNarrationCompact text={aathichudi.translation} language="english" />
        </div>
        
        <div>
          <p className="text-xs font-medium text-palm-green mb-1">பொருள்</p>
          <p className="tamil-text text-sm text-muted-foreground">
            {aathichudi.paraphrase}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
