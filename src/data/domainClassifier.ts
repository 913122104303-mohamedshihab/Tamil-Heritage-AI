// Domain Classifier for Tamil Wisdom Engine
// Classifies input into அறம் (Virtue), பொருள் (Statecraft), காமம் (Love)

import { stemTamilLight } from './intentDetector';
import { normalizeTamilSpoken } from '@/lib/tamilNormalizer';

export type Domain = "ARAM" | "PORUL" | "KAMAM" | "UNKNOWN";

export interface NormalizedText {
  original: string;
  normalized: string;
  words: string[];
  wordCount: number;
  hasTamil: boolean;
  hasEnglish: boolean;
  stemmedTamil: string[];
}

// Tamil Unicode normalization
function normalizeTamilUnicode(text: string): string {
  return text
    .normalize('NFC')
    .replace(/[\u200B-\u200D\uFEFF]/g, '') // zero-width chars
    .replace(/\u0964/g, '.') // devanagari danda to period
    .replace(/\s+/g, ' ')
    .trim();
}

// Basic Tamil stemming heuristics - remove common suffixes
function stemTamilWord(word: string): string {
  const suffixes = [
    'களுக்கு', 'களால்', 'களில்', 'களை', 'கள்',
    'க்கும்', 'க்கு', 'உக்கு', 'ஆக', 'ஆன', 'ஆல்',
    'உடன்', 'இடம்', 'இல்', 'ல்', 'ன்', 'ம்', 'து', 'டு'
  ];
  for (const suffix of suffixes) {
    if (word.endsWith(suffix) && word.length > suffix.length + 2) {
      return word.slice(0, -suffix.length);
    }
  }
  return word;
}

// Collapse repeated English letters (e.g. "goood" → "good")
function collapseRepeatedLetters(text: string): string {
  return text.replace(/([a-zA-Z])\1{2,}/g, '$1$1');
}

// Tanglish (Tamil in English script) mapping — expanded
const tanglishMap: Record<string, string[]> = {
  "aram": ["அறம்"],
  "porul": ["பொருள்"],
  "kamam": ["காமம்"],
  "anbu": ["அன்பு"],
  "kadavul": ["கடவுள்"],
  "kalvi": ["கல்வி"],
  "neethi": ["நீதி"],
  "ozhukkam": ["ஒழுக்கம்"],
  "porumai": ["பொறுமை"],
  "veeram": ["வீரம்"],
  "natpu": ["நட்பு"],
  "nanri": ["நன்றி"],
  "panivu": ["பணிவு"],
  "vaaimai": ["வாய்மை"],
  "thirukkural": ["திருக்குறள்"],
  "aathichudi": ["ஆத்திசூடி"],
  "dharma": ["அறம்", "தர்மம்"],
  "kaadhal": ["காதல்"],
  "mannipu": ["மன்னிப்பு"],
  "sinam": ["சினம்"],
  "eekai": ["ஈகை"],
  "virundhu": ["விருந்து"],
  "muyarchi": ["முயற்சி"],
  "arivu": ["அறிவு"],
  // Expanded Tanglish entries
  "help": ["உதவி"],
  "pannalama": ["பண்ணலாமா"],
  "pannanum": ["பண்ணணும்"],
  "nallavan": ["நல்லவன்"],
  "nallavana": ["நல்லவனா"],
  "irukkanum": ["இருக்கணும்"],
  "irukka": ["இருக்க"],
  "irukkalaam": ["இருக்கலாம்"],
  "padikka": ["படிக்க"],
  "padikkanum": ["படிக்கணும்"],
  "friend": ["நண்பன்"],
  "kovam": ["கோபம்"],
  "kopam": ["கோபம்"],
  "kopathai": ["கோபத்தை"],
  "kattupaduthu": ["கட்டுப்படுத்து"],
  "ozhukka": ["ஒழுக்கம்"],
  "nalla": ["நல்ல"],
  "nandraga": ["நன்றாக"],
  "enna": ["என்ன"],
  "eppadi": ["எப்படி"],
  "seiyanum": ["செய்யணும்"],
  "seiya": ["செய்ய"],
  "vendaam": ["வேண்டாம்"],
  "vendum": ["வேண்டும்"],
};

export function normalizeInput(text: string): NormalizedText {
  const original = text;

  // Apply spoken Tamil normalization first
  let normalized = normalizeTamilSpoken(text);
  normalized = normalized.toLowerCase();

  // Remove punctuation but keep Tamil (U+0B80–U+0BFF) and word chars
  normalized = normalized.replace(/[^\w\s\u0B80-\u0BFF\-]/g, ' ');
  normalized = normalized.replace(/\s+/g, ' ').trim();

  const words = normalized.split(' ').filter(w => w.length > 0);

  const tamilRegex = /[\u0B80-\u0BFF]/;
  const englishRegex = /[a-zA-Z]/;

  // Expand Tanglish words
  const expandedWords = [...words];
  for (const word of words) {
    // Try exact match
    const mapped = tanglishMap[word];
    if (mapped) expandedWords.push(...mapped);
    // Try with common Tanglish suffix "-ku", "-la" stripped
    const stripped = word.replace(/-(ku|la|laam|nu|nga)$/i, '');
    if (stripped !== word) {
      const mappedStripped = tanglishMap[stripped];
      if (mappedStripped) expandedWords.push(...mappedStripped);
    }
  }

  // Stem Tamil words using both stemmers
  const tamilWords = expandedWords.filter(w => tamilRegex.test(w));
  const stemmedTamil = tamilWords.map(w => {
    const s1 = stemTamilWord(w);
    const s2 = stemTamilLight(w);
    // Return shorter stem (more aggressive reduction)
    return s1.length < s2.length ? s1 : s2;
  });

  return {
    original,
    normalized: expandedWords.join(' '),
    words: expandedWords,
    wordCount: words.length, // original word count, not expanded
    hasTamil: tamilRegex.test(normalized) || expandedWords.some(w => tamilRegex.test(w)),
    hasEnglish: englishRegex.test(normalized),
    stemmedTamil,
  };
}

// Domain keyword lexicons
const domainLexicon: Record<Exclude<Domain, "UNKNOWN">, {
  english: string[];
  tamil: string[];
  phrases: string[];
}> = {
  ARAM: {
    english: [
      "virtue", "ethics", "moral", "dharma", "righteousness", "duty", "good", "evil",
      "sin", "purity", "charity", "kindness", "compassion", "truth", "honesty",
      "patience", "forgiveness", "humility", "gratitude", "hospitality", "family",
      "respect", "discipline", "anger", "jealousy", "sharing", "rain",
      "monk", "ascetic", "renunciation", "god", "prayer", "blessing", "gentle",
      "sweet", "polite", "generous", "merciful", "tolerant", "thankful", "honest",
      "humble", "modest", "simple", "caring", "loving", "helpful", "obey",
      "parent", "elder", "teacher", "kind", "sorry", "forgive", "share",
      "donate", "give", "appreciate", "grateful", "fair", "just", "vegetarian"
    ],
    tamil: [
      "அறம்", "நீதி", "ஒழுக்கம்", "தர்மம்", "புண்ணியம்", "பாவம்", "நன்மை",
      "தீமை", "அன்பு", "இரக்கம்", "கருணை", "பொறுமை", "மன்னிப்பு", "உண்மை",
      "பணிவு", "நன்றி", "விருந்து", "குடும்பம்", "கடவுள்", "வாழ்த்து",
      "துறவு", "அறன்", "ஈகை", "நல்ல", "தீய", "சினம்", "பொறாமை",
      "வாய்மை", "இல்வாழ்க்கை", "அன்புடைமை", "அடக்கம்", "ஒப்புரவு",
      "ஈதல்", "புகழ்", "தவம்", "கள்ளாமை", "வாழ்க்கை",
      "நல்லவன்", "நல்லவனா", "நல்ல மனிதர்"
    ],
    phrases: [
      "be kind", "tell truth", "show respect", "help others", "do good",
      "be honest", "be patient", "share with", "be humble", "say sorry",
      "forgive me", "be grateful", "good manners", "control anger",
      "don't lie", "don't cheat", "don't steal", "respect elders",
      "listen to parents", "honor teachers",
      "how to become good", "is it good to help", "how to be a good person"
    ]
  },
  PORUL: {
    english: [
      "king", "kingdom", "govern", "rule", "minister", "army", "fort", "spy",
      "wealth", "economy", "agriculture", "education", "knowledge", "wisdom",
      "leadership", "strategy", "diplomacy", "administration", "power", "defense",
      "enemy", "ally", "war", "courage", "strength", "friendship",
      "learning", "study", "intelligence", "perseverance", "effort", "work",
      "politics", "state", "nation", "country", "leader", "team",
      "responsibility", "manage", "organize", "brave", "bold", "fearless",
      "hard work", "diligent", "persistent", "school", "exam", "homework",
      "read", "book", "class", "student", "smart", "clever",
      "planning", "tactics", "foresight", "governance", "statecraft", "policy"
    ],
    tamil: [
      "பொருள்", "அரசு", "அரசன்", "அமைச்சு", "படை", "கோட்டை", "ஒற்று",
      "செல்வம்", "கல்வி", "அறிவு", "வலிமை", "நட்பு", "பகை", "வீரம்",
      "முயற்சி", "உழவு", "நாடு", "ஆட்சி", "தலைமை", "தொழில்",
      "கேள்வி", "கல்லாமை", "அறிவுடைமை", "வினை", "ஊக்கம்",
      "திட்டம்", "யுக்தி", "வியூகம்", "முன்னோக்கு", "பொருளாதாரம்",
      "நிர்வாகம்", "முடிவெடுப்பு", "நாட்டாட்சி", "நிர்வாக திறன்", "வளம்"
    ],
    phrases: [
      "be a leader", "work hard", "study well", "gain knowledge", "be brave",
      "make friends", "face challenges", "never give up", "team leader",
      "class leader", "take charge", "keep trying", "don't quit",
      "go to school", "do homework", "how to lead", "good governance"
    ]
  },
  KAMAM: {
    english: [
      "romance", "romantic", "lover", "beloved", "desire", "longing", "separation",
      "union", "beauty", "embrace", "kiss", "passion", "yearning",
      "eyes", "glance", "infatuation", "attraction", "dating", "crush",
      "sweetheart", "darling", "miss you", "heartbreak",
      "pining", "ache", "tears", "reunion", "apart", "grief"
    ],
    tamil: [
      "காமம்", "காதல்", "காதலி", "காதலன்", "பிரிவு", "கூடல்", "அழகு",
      "விழி", "நோக்கு", "ஆசை", "மோகம்", "களவு", "கற்பு",
      "தலைவி", "தலைவன்", "பாலை", "நெய்தல்", "குறிஞ்சி",
      "ஏக்கம்", "நினைவு", "மனவேதனை", "நாணம்", "கலங்கல்",
      "கண்ணீர்", "தனிமை", "வாடல்", "உருகுதல்", "சந்திப்பு"
    ],
    phrases: [
      "fall in love", "miss you", "love letter", "broken heart", "in love with",
      "love at first sight", "waiting for you", "come back", "pain of separation",
      "காதல் என்றால்", "பிரிவு வலி", "பிரிவு துன்பம்"
    ]
  }
};

export interface DomainResult {
  domain: Domain;
  confidence: number;
  scores: Record<Domain, number>;
}

export function classifyDomain(input: NormalizedText): DomainResult {
  const scores: Record<Domain, number> = { ARAM: 0, PORUL: 0, KAMAM: 0, UNKNOWN: 0 };

  for (const domain of ["ARAM", "PORUL", "KAMAM"] as const) {
    const lex = domainLexicon[domain];

    // Phrase match (highest weight)
    for (const phrase of lex.phrases) {
      if (input.normalized.includes(phrase)) {
        scores[domain] += 5;
      }
    }

    // English keyword match with word boundary
    for (const kw of lex.english) {
      const regex = new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (regex.test(input.normalized)) {
        scores[domain] += 2;
      }
    }

    // Tamil keyword exact and substring match
    for (const kw of lex.tamil) {
      if (input.normalized.includes(kw)) {
        scores[domain] += 3;
      }
    }

    // Tamil stemmed match
    for (const stemmed of input.stemmedTamil) {
      for (const kw of lex.tamil) {
        const kwStem = stemTamilWord(kw);
        if (stemmed === kwStem && stemmed.length > 2) {
          scores[domain] += 1;
        }
      }
    }
  }

  const totalScore = scores.ARAM + scores.PORUL + scores.KAMAM;

  if (totalScore === 0) {
    return { domain: "UNKNOWN", confidence: 0, scores };
  }

  let bestDomain: Domain = "UNKNOWN";
  let bestScore = 0;
  for (const d of ["ARAM", "PORUL", "KAMAM"] as const) {
    if (scores[d] > bestScore) {
      bestScore = scores[d];
      bestDomain = d;
    }
  }

  const confidence = bestScore / totalScore;

  if (confidence < 0.4 || bestScore < 2) {
    return { domain: "UNKNOWN", confidence, scores };
  }

  return { domain: bestDomain, confidence, scores };
}

// Kural number ranges per domain (canonical Thirukkural structure)
export function getDomainByKuralNumber(kuralNumber: number): Domain {
  if (kuralNumber >= 1 && kuralNumber <= 380) return "ARAM";
  if (kuralNumber >= 381 && kuralNumber <= 1080) return "PORUL";
  if (kuralNumber >= 1081 && kuralNumber <= 1330) return "KAMAM";
  return "UNKNOWN";
}
