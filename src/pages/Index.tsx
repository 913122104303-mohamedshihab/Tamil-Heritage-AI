// @ts-nocheck
import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WisdomHeader } from '@/components/WisdomHeader';
import { useTempleAudio } from '@/hooks/useTempleAudio';
import { ConfessionalInput } from '@/components/ConfessionalInput';
import { WisdomResponse } from '@/components/WisdomResponse';
import { LoadingWisdom } from '@/components/LoadingWisdom';
import { DailyWisdom } from '@/components/DailyWisdom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { TamilWisdomResponse } from '@/lib/wisdomService';

type AppPhase = 'outer-temple' | 'crossing' | 'inner-sanctum';

interface ChatMessage {
  id: string;
  question: string;
  response: TamilWisdomResponse;
  isGenerating: boolean;
}

const Index = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [phase, setPhase] = useState<AppPhase>('outer-temple');
  const [inputFocused, setInputFocused] = useState(false);
  const responseEndRef = useRef<HTMLDivElement>(null);
  const templeAudio = useTempleAudio();

  // Apply/remove sanctum class on <html> for CSS variable transition
  useEffect(() => {
    const html = document.documentElement;
    if (phase === 'crossing' || phase === 'inner-sanctum') {
      html.classList.add('sanctum');
    } else {
      html.classList.remove('sanctum');
    }
    return () => html.classList.remove('sanctum');
  }, [phase]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0 && !isLoading) {
      responseEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  const handleSubmit = useCallback(async (question: string) => {
    templeAudio.onSubmit();
    setIsLoading(true);
    setPhase('crossing'); // Begin the dark transition
    const msgId = Date.now().toString();

    setMessages(prev => [...prev, {
      id: msgId,
      question,
      response: {
        adhikarams: [],
        story_english: '',
        story_tamil: '',
        moral_english: '',
        moral_tamil: '',
      },
      isGenerating: true,
    }]);

    try {
      const { data, error } = await supabase.functions.invoke('tamil-wisdom', {
        body: { question },
      });

      if (error) {
        console.error('Tamil wisdom error:', error);
        toast.error('Failed to get wisdom. Please try again.');
        setMessages(prev => prev.filter(m => m.id !== msgId));
        setIsLoading(false);
        setPhase('outer-temple');
        return;
      }

      if (data?.error) {
        toast.error(data.error);
        setMessages(prev => prev.filter(m => m.id !== msgId));
        setIsLoading(false);
        setPhase('outer-temple');
        return;
      }

      console.log('[TamilWisdom]', {
        adhikarams: data.adhikarams,
        reasoning: data.reasoning,
      });

      setPhase('inner-sanctum'); // Story is ready

      setMessages(prev => prev.map(m => m.id === msgId ? {
        ...m,
        response: data as TamilWisdomResponse,
        isGenerating: false,
      } : m));
    } catch (err) {
      console.error('Wisdom error:', err);
      toast.error('Something went wrong. Please try again.');
      setMessages(prev => prev.filter(m => m.id !== msgId));
      setPhase('outer-temple');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleNewQuestion = useCallback(() => {
    // Allow asking another question without leaving sanctum
  }, []);

  const isInSanctum = phase === 'crossing' || phase === 'inner-sanctum';

  return (
    <div className="min-h-screen relative overflow-hidden transition-colors duration-[1500ms]">
      {/* Main content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        <WisdomHeader compact={isInSanctum} isAudioEnabled={templeAudio.isAudioEnabled} onToggleAudio={templeAudio.toggleAudio} />

        <main className="flex-1 container max-w-4xl mx-auto px-4 py-6">
          <AnimatePresence mode="wait">
            {phase === 'outer-temple' && messages.length === 0 ? (
              <motion.div
                key="welcome"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30, filter: 'blur(8px)' }}
                transition={{ duration: 0.6 }}
                className="flex flex-col items-center justify-center min-h-[60vh]"
              >
                {/* 1. Lamp Icon */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: inputFocused ? 0.2 : 1, scale: 1 }}
                  transition={{ delay: 0.1, duration: 0.5 }}
                  className="transition-opacity duration-500"
                >
                  <div className="inline-flex items-center justify-center w-16 h-16 mb-3 rounded-full 
                                  bg-gradient-to-br from-temple-gold/20 to-copper/10">
                    <span className="text-3xl">🪔</span>
                  </div>
                </motion.div>

                {/* 2. Welcome Text */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: inputFocused ? 0.2 : 1, scale: 1 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                  className="text-center mb-8 max-w-2xl transition-opacity duration-500"
                >
                  <h2 className="font-display text-xl md:text-2xl text-foreground mb-1">
                    Welcome, Seeker of Truth
                  </h2>
                  <p className="tamil-text text-base text-muted-foreground">
                    வணக்கம், உண்மையை நாடுபவரே
                  </p>
                </motion.div>

                {/* 3. The Parchment Altar (Input) + 4. Safety Microcopy + 5. Whisper Chips */}
                <ConfessionalInput onSubmit={handleSubmit} isLoading={isLoading} onFocusChange={(focused) => {
                  setInputFocused(focused);
                  if (focused) templeAudio.onFocus();
                  else templeAudio.onBlur();
                }} />

                {/* Daily Wisdom below — dims on focus */}
                <motion.div
                  animate={{ opacity: inputFocused ? 0.2 : 1 }}
                  transition={{ duration: 0.5 }}
                  className="mt-10 w-full"
                >
                  <DailyWisdom />
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                key="sanctum"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="space-y-8 pb-32"
              >
                {messages.map((msg) => (
                  <div key={msg.id}>
                    {msg.isGenerating ? (
                      <LoadingWisdom />
                    ) : (
                      <WisdomResponse
                        question={msg.question}
                        response={msg.response}
                        isGenerating={msg.isGenerating}
                      />
                    )}
                  </div>
                ))}

                <div ref={responseEndRef} />

                {/* Bottom input for follow-up questions */}
                {phase === 'inner-sanctum' && !isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="sticky bottom-4 z-20"
                  >
                    <ConfessionalInput 
                      onSubmit={handleSubmit} 
                      isLoading={isLoading} 
                      compact 
                    />
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="py-6 text-center border-t border-border/30 transition-colors duration-[1500ms]"
        >
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <span className="text-temple-gold">✦</span>
            <span>Preserving Tamil Heritage</span>
            <span className="text-temple-gold">•</span>
            <span className="tamil-text">தமிழ் பாரம்பரியத்தைப் பாதுகாத்தல்</span>
            <span className="text-temple-gold">✦</span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground/70">
            Powered by Thirukkural (திருக்குறள்)
          </p>
        </motion.footer>
      </div>
    </div>
  );
};

export default Index;
