import { motion } from 'framer-motion';
import { BookOpen, Lightbulb } from 'lucide-react';
import { StoryCard } from './StoryCard';
import { KuralCard } from './VerseCard';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './ui/accordion';
import type { TamilWisdomResponse } from '@/lib/wisdomService';
import { getChapterInfo } from '@/lib/wisdomService';

interface WisdomResponseProps {
  response: TamilWisdomResponse;
  question: string;
  isGenerating?: boolean;
}

export function WisdomResponse({ response, question, isGenerating }: WisdomResponseProps) {
  const adhikaramTitle = response.adhikarams.length > 0
    ? {
        tamil: response.adhikarams.map(a => a.name).join(' & '),
        english: response.adhikarams.map(a => a.english).join(' & '),
      }
    : { tamil: 'ஞானம்', english: 'Wisdom' };

  const hasKurals = response.kurals && response.kurals.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      {/* User question echo */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex justify-end"
      >
        <div className="max-w-[85%] md:max-w-[70%] py-3 px-5 rounded-2xl rounded-br-sm
                        bg-temple-gold/15 border border-temple-gold/20 text-foreground">
          <p className="text-sm md:text-base">{question}</p>
        </div>
      </motion.div>

      {/* Wisdom intro */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="flex items-start gap-3"
      >
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-temple-gold/15 
                        border border-temple-gold/20 flex items-center justify-center">
          <Lightbulb className="w-5 h-5 text-temple-gold" />
        </div>
        <div className="flex-1 py-3 px-5 rounded-2xl rounded-bl-sm bg-card/40 border border-border/30">
          <p className="text-sm text-muted-foreground mb-1">Ancient Wisdom for</p>
          <h3 className="font-display text-lg font-semibold text-foreground">
            {adhikaramTitle.english}
          </h3>
          <p className="tamil-text text-base text-temple-gold/80">
            {adhikaramTitle.tamil}
          </p>
          {response.adhikarams.length > 0 && (
            <div className="flex items-center gap-2 mt-2">
              <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                Adhikaram {response.adhikarams.map(a => `#${a.number}`).join(', ')}
              </span>
            </div>
          )}
        </div>
      </motion.div>

      {/* Story */}
      <StoryCard
        title={adhikaramTitle}
        story={{ english: response.story_english, tamil: response.story_tamil }}
        moralLesson={{ english: response.moral_english, tamil: response.moral_tamil }}
        isGenerating={isGenerating}
      />

      {/* Wisdom Sources — Collapsible Accordion */}
      {hasKurals && !isGenerating && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="text-temple-gold">🔓</span>
            <h3 className="font-display text-lg font-semibold text-foreground">
              Unlock the Original Verses
            </h3>
            <span className="tamil-text text-sm text-muted-foreground ml-1">
              • மூல பாடல்களைக் காண
            </span>
          </div>

          <Accordion type="multiple" className="space-y-3">
            {response.kurals.map((kural, index) => {
              const chapterInfo = getChapterInfo(kural.Number);
              return (
                <AccordionItem
                  key={kural.Number}
                  value={`kural-${kural.Number}`}
                  className="sanctum-accordion-item border-none"
                >
                  <AccordionTrigger className="hover:no-underline px-4 py-3">
                    <div className="flex items-center gap-3 text-left">
                      <div className="p-1.5 rounded-lg bg-temple-gold/10">
                        <BookOpen className="w-4 h-4 text-temple-gold" />
                      </div>
                      <div>
                        <span className="font-display text-sm font-semibold text-foreground">
                          திருக்குறள் {kural.Number}
                        </span>
                        {chapterInfo && (
                          <p className="text-xs text-muted-foreground">
                            {chapterInfo.chapterEnglish}
                          </p>
                        )}
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4">
                    <KuralCard kural={kural} index={index} />
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        </motion.div>
      )}
    </motion.div>
  );
}
