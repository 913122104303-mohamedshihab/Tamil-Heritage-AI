// Voice Narration Button Component
import { motion } from 'framer-motion';
import { Volume2, VolumeX, Pause, Play } from 'lucide-react';
import { useVoiceNarration, prepareTextForNarration } from '@/hooks/useVoiceNarration';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface VoiceNarrationProps {
  textEnglish: string;
  textTamil: string;
  className?: string;
}

export function VoiceNarration({ textEnglish, textTamil, className = '' }: VoiceNarrationProps) {
  const { state, speak, pause, resume, stop, isSupported } = useVoiceNarration();
  
  if (!isSupported) {
    return null; // Don't show button if not supported
  }
  
  const handleEnglishNarration = () => {
    if (state.isPlaying && state.currentLanguage === 'english') {
      if (state.isPaused) {
        resume();
      } else {
        pause();
      }
    } else {
      const cleanText = prepareTextForNarration(textEnglish);
      speak(cleanText, 'english');
    }
  };
  
  const handleTamilNarration = () => {
    if (state.isPlaying && state.currentLanguage === 'tamil') {
      if (state.isPaused) {
        resume();
      } else {
        pause();
      }
    } else {
      const cleanText = prepareTextForNarration(textTamil);
      speak(cleanText, 'tamil');
    }
  };
  
  const handleStop = () => {
    stop();
  };
  
  const isPlayingEnglish = state.isPlaying && state.currentLanguage === 'english';
  const isPlayingTamil = state.isPlaying && state.currentLanguage === 'tamil';
  
  return (
    <TooltipProvider>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={`flex items-center gap-2 ${className}`}
      >
        {/* English narration button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              onClick={handleEnglishNarration}
              className={`gap-2 ${isPlayingEnglish ? 'bg-temple-gold/20 border-temple-gold' : ''}`}
            >
              {isPlayingEnglish ? (
                state.isPaused ? (
                  <Play className="w-4 h-4 text-temple-gold" />
                ) : (
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                  >
                    <Volume2 className="w-4 h-4 text-temple-gold" />
                  </motion.div>
                )
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
              <span className="text-xs">English</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Listen in English</p>
          </TooltipContent>
        </Tooltip>
        
        {/* Tamil narration button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              onClick={handleTamilNarration}
              className={`gap-2 ${isPlayingTamil ? 'bg-palm-green/20 border-palm-green' : ''}`}
            >
              {isPlayingTamil ? (
                state.isPaused ? (
                  <Play className="w-4 h-4 text-palm-green" />
                ) : (
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                  >
                    <Volume2 className="w-4 h-4 text-palm-green" />
                  </motion.div>
                )
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
              <span className="tamil-text text-xs">தமிழ்</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Listen in Tamil (தமிழில் கேளுங்கள்)</p>
          </TooltipContent>
        </Tooltip>
        
        {/* Stop button - only show when playing */}
        {state.isPlaying && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleStop}
                className="text-destructive hover:text-destructive"
              >
                <VolumeX className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Stop narration</p>
            </TooltipContent>
          </Tooltip>
        )}
        
        {/* Error message */}
        {state.error && (
          <span className="text-xs text-destructive">{state.error}</span>
        )}
      </motion.div>
    </TooltipProvider>
  );
}

// Compact version for verse cards
interface VoiceNarrationCompactProps {
  text: string;
  language: 'tamil' | 'english';
  className?: string;
}

export function VoiceNarrationCompact({ text, language, className = '' }: VoiceNarrationCompactProps) {
  const { state, speak, pause, resume, stop, isSupported } = useVoiceNarration();
  
  if (!isSupported) {
    return null;
  }
  
  const isActive = state.isPlaying && state.currentLanguage === language;
  
  const handleClick = () => {
    if (isActive) {
      if (state.isPaused) {
        resume();
      } else {
        stop();
      }
    } else {
      const cleanText = prepareTextForNarration(text);
      speak(cleanText, language);
    }
  };
  
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={handleClick}
            className={`p-1.5 rounded-full transition-colors ${className}
                       ${isActive 
                         ? 'bg-temple-gold/20 text-temple-gold' 
                         : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                       }`}
          >
            {isActive && !state.isPaused ? (
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ repeat: Infinity, duration: 0.8 }}
              >
                <Volume2 className="w-4 h-4" />
              </motion.div>
            ) : isActive && state.isPaused ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{language === 'tamil' ? 'Listen in Tamil' : 'Listen'}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
