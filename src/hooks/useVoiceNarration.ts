// Voice Narration Hook using Web Speech API
import { useState, useCallback, useRef, useEffect } from 'react';

interface VoiceNarrationState {
  isPlaying: boolean;
  isPaused: boolean;
  currentLanguage: 'tamil' | 'english' | null;
  error: string | null;
}

interface VoiceNarrationReturn {
  state: VoiceNarrationState;
  speak: (text: string, language: 'tamil' | 'english') => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  isSupported: boolean;
  availableVoices: SpeechSynthesisVoice[];
}

export function useVoiceNarration(): VoiceNarrationReturn {
  const [state, setState] = useState<VoiceNarrationState>({
    isPlaying: false,
    isPaused: false,
    currentLanguage: null,
    error: null
  });
  
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  
  // Audio queue refs to bypass Chrome's 15-second SpeechSynthesis timeout bug
  const queueRef = useRef<string[]>([]);
  const currentChunkIndexRef = useRef<number>(0);
  const languageRef = useRef<'tamil' | 'english'>('english');
  const isSpeakingRef = useRef<boolean>(false);
  
  // Check if speech synthesis is supported
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  
  // Load available voices
  useEffect(() => {
    if (!isSupported) return;
    
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      console.log("[VoiceNarration] Available system voices:", voices.map(v => `${v.name} (${v.lang})`));
      setAvailableVoices(voices);
    };
    
    loadVoices();
    
    // Voices might load asynchronously
    window.speechSynthesis.onvoiceschanged = loadVoices;
    
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [isSupported]);
  
  // Get the best voice for a language
  const getVoiceForLanguage = useCallback((language: 'tamil' | 'english'): SpeechSynthesisVoice | null => {
    if (availableVoices.length === 0) return null;
    
    if (language === 'tamil') {
      // Look for Tamil voices with exact match first
      const tamilVoice = availableVoices.find(v => 
        v.lang === 'ta-IN' || v.lang === 'ta'
      );
      if (tamilVoice) return tamilVoice;
      
      // Broader Tamil voice search
      const tamilBroad = availableVoices.find(v => 
        v.lang.startsWith('ta') || 
        v.name.toLowerCase().includes('tamil')
      );
      if (tamilBroad) return tamilBroad;
      
      // If no Tamil voice found, return null so we set lang tag without a mismatched voice
      return null;
    }
    
    // For English, prefer natural-sounding voices
    const englishVoices = availableVoices.filter(v => v.lang.startsWith('en'));
    
    // Prefer Indian English for cultural context
    const indianEnglish = englishVoices.find(v => v.lang === 'en-IN');
    if (indianEnglish) return indianEnglish;
    
    // Then prefer US or UK English
    const preferredEnglish = englishVoices.find(v => 
      v.lang === 'en-US' || v.lang === 'en-GB'
    );
    if (preferredEnglish) return preferredEnglish;
    
    return englishVoices[0] || availableVoices[0] || null;
  }, [availableVoices]);

  // Recursively speak the next chunk in the queue
  const speakNextChunk = useCallback(() => {
    if (!isSupported) return;
    
    const index = currentChunkIndexRef.current;
    const queue = queueRef.current;
    
    if (index >= queue.length) {
      // Finished all chunks!
      setState({
        isPlaying: false,
        isPaused: false,
        currentLanguage: null,
        error: null
      });
      isSpeakingRef.current = false;
      return;
    }
    
    const chunkText = queue[index].trim();
    if (!chunkText) {
      // Skip empty chunks
      currentChunkIndexRef.current++;
      speakNextChunk();
      return;
    }
    
    const utterance = new SpeechSynthesisUtterance(chunkText);
    utteranceRef.current = utterance;
    console.log("[VoiceNarration] Speaking chunk " + (index + 1) + " of " + queue.length + ":", chunkText);
    
    // Set voice
    const voice = getVoiceForLanguage(languageRef.current);
    if (voice) {
      utterance.voice = voice;
    } else {
      console.log("[VoiceNarration] No explicit voice found for " + languageRef.current + ", falling back to browser language tag.");
    }
    
    // Adjust settings for better narration
    utterance.rate = languageRef.current === 'tamil' ? 0.85 : 0.9; // Slightly slower for clarity
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    
    // Set language tag
    utterance.lang = languageRef.current === 'tamil' ? 'ta-IN' : 'en-IN';
    
    // Event handlers
    utterance.onstart = () => {
      setState({
        isPlaying: true,
        isPaused: false,
        currentLanguage: languageRef.current,
        error: null
      });
    };
    
    utterance.onend = () => {
      currentChunkIndexRef.current++;
      speakNextChunk();
    };
    
    utterance.onerror = (event) => {
      // Don't treat 'interrupted' or 'canceled' as errors
      if (event.error === 'interrupted' || event.error === 'canceled') {
        return;
      }
      
      console.error("[VoiceNarration] Speech error:", event);
      
      // Stop the queue
      queueRef.current = [];
      isSpeakingRef.current = false;
      
      // Determine if error is due to a missing voice pack
      let friendlyError = `Speech error: ${event.error}`;
      if (event.error === 'language-unavailable' || event.error === 'voice-unavailable') {
        friendlyError = "Tamil voice pack is missing on your device. Please install it in system settings.";
      }
      
      setState({
        isPlaying: false,
        isPaused: false,
        currentLanguage: null,
        error: friendlyError
      });
    };
    
    utterance.onpause = () => {
      setState(prev => ({ ...prev, isPaused: true }));
    };
    
    utterance.onresume = () => {
      setState(prev => ({ ...prev, isPaused: false }));
    };
    
    window.speechSynthesis.speak(utterance);
  }, [isSupported, getVoiceForLanguage]);
  
  const speak = useCallback((text: string, language: 'tamil' | 'english') => {
    if (!isSupported) {
      setState(prev => ({ ...prev, error: 'Speech synthesis not supported in this browser.' }));
      return;
    }
    
    // Stop any ongoing speech
    window.speechSynthesis.cancel();
    
    // Split text into chunks (sentences) by period, question mark, and exclamation mark, preserving delimiters
    const chunks = text
      .split(/([.!?])/g)
      .reduce((acc: string[], cur: string, idx: number) => {
        if (idx % 2 === 0) {
          acc.push(cur);
        } else {
          if (acc.length > 0) {
            acc[acc.length - 1] += cur; // Add the punctuation back to the end of the sentence
          }
        }
        return acc;
      }, [])
      .map(s => s.trim())
      .filter(s => s.length > 0);
      
    if (chunks.length === 0) return;
    
    queueRef.current = chunks;
    currentChunkIndexRef.current = 0;
    languageRef.current = language;
    isSpeakingRef.current = true;
    
    // Introduce a 250ms delay after cancel() before speaking to avoid the Chrome cancel-speak bug
    setTimeout(() => {
      if (isSpeakingRef.current) {
        speakNextChunk();
      }
    }, 250);
  }, [isSupported, speakNextChunk]);
  
  const pause = useCallback(() => {
    if (isSupported && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
    }
  }, [isSupported]);
  
  const resume = useCallback(() => {
    if (isSupported && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
  }, [isSupported]);
  
  const stop = useCallback(() => {
    if (isSupported) {
      window.speechSynthesis.cancel();
      queueRef.current = [];
      currentChunkIndexRef.current = 0;
      isSpeakingRef.current = false;
      setState({
        isPlaying: false,
        isPaused: false,
        currentLanguage: null,
        error: null
      });
    }
  }, [isSupported]);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);
  
  return {
    state,
    speak,
    pause,
    resume,
    stop,
    isSupported,
    availableVoices
  };
}

// Utility to prepare text for narration (clean up formatting)
export function prepareTextForNarration(text: string): string {
  let cleanText = text;
  
  // Use browser's DOMParser to decode all entities and strip HTML tags
  if (typeof document !== 'undefined') {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(text, 'text/html');
      cleanText = doc.body.textContent || '';
    } catch (e) {
      console.error('DOMParser error:', e);
      // Fallback: manual regex stripping if DOMParser fails
      cleanText = text.replace(/<[^>]*>/g, '');
    }
  } else {
    cleanText = text.replace(/<[^>]*>/g, '');
  }

  return cleanText
    // Replace ampersand symbol with a comma for a natural pause (instead of speaking 'and')
    .replace(/&/g, ', ')
    // Remove all types of quotes (double, single, smart quotes)
    .replace(/[""''“”‘’`]/g, '')
    // Replace ellipsis with pause
    .replace(/\.\.\./g, ', ')
    // Clean up extra whitespace
    .replace(/\s+/g, ' ')
    .trim();
}
