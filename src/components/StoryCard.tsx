import { motion, useInView } from 'framer-motion';
import { BookHeart, Languages } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { VoiceNarration } from './VoiceNarration';

interface StoryCardProps {
  title: {
    tamil: string;
    english: string;
  };
  story: {
    tamil: string;
    english: string;
  };
  moralLesson: {
    tamil: string;
    english: string;
  };
  isGenerating?: boolean;
}

/**
 * Renders HTML story content with proper typography.
 * The backend returns <p>, <i>, <blockquote> tags.
 */
function StoryHTML({ html, isTamil }: { html: string; isTamil: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [blockquoteInView, setBlockquoteInView] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const blockquotes = container.querySelectorAll('blockquote');
    if (blockquotes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setBlockquoteInView(entry.isIntersecting);
        });
      },
      { threshold: 0.6, rootMargin: '-10% 0px -10% 0px' }
    );

    blockquotes.forEach((bq) => observer.observe(bq));
    return () => observer.disconnect();
  }, [html]);

  return (
    <div
      ref={containerRef}
      className={`story-content ${isTamil ? 'tamil-story' : 'english-story'} ${
        blockquoteInView ? 'epiphany-active' : ''
      }`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * Fallback: renders plain text with paragraph splitting & drop cap.
 */
function DropCapText({ text, isTamil }: { text: string; isTamil: boolean }) {
  const paragraphs = text.split(/\n\n+/).filter(p => p.trim());

  return (
    <div className="space-y-6">
      {paragraphs.map((para, i) => {
        const firstChar = para.charAt(0);
        const rest = para.slice(1);

        return (
          <p
            key={i}
            className={`story-paragraph ${isTamil ? 'tamil-text text-lg' : 'text-base md:text-lg'} 
                         leading-relaxed text-foreground/90 whitespace-pre-wrap`}
          >
            {i === 0 ? (
              <>
                <span className="float-left text-5xl md:text-6xl font-display font-bold 
                                 text-temple-gold leading-none mr-3 mt-1 
                                 drop-shadow-[0_0_8px_hsl(38,55%,52%,0.3)]">
                  {firstChar}
                </span>
                {rest}
              </>
            ) : (
              para
            )}
          </p>
        );
      })}
    </div>
  );
}

function isHTMLContent(text: string): boolean {
  return /<(p|blockquote|i|b|br)\b/i.test(text);
}

export function StoryCard({ title, story, moralLesson, isGenerating }: StoryCardProps) {
  const [showTamil, setShowTamil] = useState(false);
  const moralRef = useRef<HTMLDivElement>(null);
  const moralInView = useInView(moralRef, { once: true, margin: '-10% 0px' });

  const hasStory = story.english || story.tamil;
  const hasMoral = moralLesson.english || moralLesson.tamil;
  const currentStory = showTamil ? story.tamil : story.english;
  const useHTML = isHTMLContent(currentStory);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.6 }}
      className="sanctum-card p-6 md:p-10"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-temple-gold/10 border border-temple-gold/20">
            <BookHeart className="w-6 h-6 text-temple-gold" />
          </div>
          <div>
            <h3 className="font-display text-xl md:text-2xl font-bold text-foreground">
              {title.english}
            </h3>
            <p className="tamil-text text-lg text-temple-gold/80">
              {title.tamil}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {hasStory && (
            <VoiceNarration
              textEnglish={`${title.english}. ${story.english} ${moralLesson.english}`}
              textTamil={`${title.tamil}. ${story.tamil} ${moralLesson.tamil}`}
            />
          )}
          
          <button
            onClick={() => setShowTamil(!showTamil)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg 
                       bg-muted/30 hover:bg-muted/50 border border-border/30
                       transition-colors text-sm font-medium text-foreground/80"
          >
            <Languages className="w-4 h-4" />
            <span className="hidden sm:inline">{showTamil ? 'English' : 'தமிழ்'}</span>
          </button>
        </div>
      </div>

      {/* Moral Lesson — Epiphany Glow Box (shown first) */}
      {hasMoral && (
        <motion.div
          ref={moralRef}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={moralInView ? { 
            opacity: 1, 
            scale: 1,
          } : {}}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="mb-10 p-6 md:p-8 rounded-2xl moral-glow-box"
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="text-temple-gold text-xl">💡</span>
            <h4 className="font-display text-base font-semibold text-temple-gold">
              Moral Lesson / அறிவுரை
            </h4>
          </div>
          <p className="text-base text-foreground leading-relaxed mb-3">
            {moralLesson.english}
          </p>
          <p className="tamil-text text-base text-foreground/70 leading-relaxed">
            {moralLesson.tamil}
          </p>
        </motion.div>
      )}

      {/* Story content */}
      {hasStory && (
        <motion.div
          key={showTamil ? 'tamil' : 'english'}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="relative pl-2">
            {useHTML ? (
              <StoryHTML html={currentStory} isTamil={showTamil} />
            ) : (
              <DropCapText text={currentStory} isTamil={showTamil} />
            )}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
