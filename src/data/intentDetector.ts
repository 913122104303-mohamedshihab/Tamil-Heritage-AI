// Intent Shape Detector for Tamil Wisdom Engine
// Lightweight intent classification using pattern heuristics

export type Intent = "HOW_TO" | "IS_GOOD" | "WHAT_IS" | "FEELING" | "GENERAL";

export interface IntentResult {
  intent: Intent;
  confidence: number;
}

// Tamil morphology heuristic stemmer for high-frequency endings
const tamilVerbSuffixes = [
  'உகிறது', 'கிறது', 'கிறேன்', 'கிறான்', 'கிறாள்',
  'உவது', 'ப்பது', 'த்தல்', 'த்து', 'ுவது',
  'க்க', 'ப்பு', 'த்தை', 'த்தால்', 'த்தில்',
  'ணும்', 'லாம்', 'வேண்டும்',
];

/**
 * Light Tamil morphology stem normalizer.
 * Reduces high-frequency Tamil verb/noun forms to approximate root.
 * Heuristic, fast, and safe — not full morphological parsing.
 */
export function stemTamilLight(word: string): string {
  // Sort by length descending so longest suffix matches first
  const sorted = [...tamilVerbSuffixes].sort((a, b) => b.length - a.length);
  for (const suffix of sorted) {
    if (word.endsWith(suffix) && word.length > suffix.length + 1) {
      return word.slice(0, -suffix.length);
    }
  }
  return word;
}

// Pattern tables for intent detection
const howToPatterns = {
  english: [
    /\bhow\s+to\b/i, /\bhow\s+can\b/i, /\bhow\s+do\b/i, /\bhow\s+should\b/i,
    /\bwhat\s+should\s+i\s+do\b/i, /\btips\s+for\b/i, /\bways\s+to\b/i,
    /\bbecome\b/i, /\bimprove\b/i,
  ],
  tamil: [
    /எப்படி/, /என்ன\s*செய்ய/, /என்ன\s*செய்யணும்/, /என்ன\s*செய்ய\s*வேண்டும்/,
    /எப்படி.*இருக்கலாம்/, /எப்படி.*இருக்கணும்/, /எவ்வாறு/,
  ],
};

const isGoodPatterns = {
  english: [
    /\bis\s+it\s+good\b/i, /\bis\s+it\s+ok\b/i, /\bshould\s+i\b/i,
    /\bis\s+it\s+right\b/i, /\bis\s+it\s+wrong\b/i, /\bis\s+it\s+important\b/i,
  ],
  tamil: [
    /நல்லதா/, /சரியா/, /தவறா/, /முக்கியமா/, /நல்லது\s*தானா/,
  ],
};

const whatIsPatterns = {
  english: [
    /\bwhat\s+is\b/i, /\bwhat\s+are\b/i, /\bdefine\b/i, /\bmeaning\s+of\b/i,
    /\bexplain\b/i, /\btell\s+me\s+about\b/i,
  ],
  tamil: [
    /என்ன/, /என்றால்\s*என்ன/, /பற்றி\s*சொல்/, /என்பது\s*என்ன/,
  ],
};

const feelingPatterns = {
  english: [
    /\bi\s+feel\b/i, /\bi\s+am\s+(sad|angry|happy|scared|worried)\b/i,
    /\bfeeling\b/i, /\bfrustrated\b/i,
  ],
  tamil: [
    /எனக்கு.*தோணுது/, /கோபமா\s*இருக்கு/, /வருத்தமா/, /பயமா/,
    /நான்.*இருக்கேன்/, /நான்.*இருக்கணும்/,
  ],
};

function testPatterns(text: string, patterns: { english: RegExp[]; tamil: RegExp[] }): number {
  let hits = 0;
  for (const p of patterns.english) { if (p.test(text)) hits++; }
  for (const p of patterns.tamil) { if (p.test(text)) hits++; }
  return hits;
}

/**
 * Detect the intent shape of a user query.
 * Returns intent type and confidence. Used as a soft signal for theme ranking.
 */
export function detectIntent(text: string): IntentResult {
  const howTo = testPatterns(text, howToPatterns);
  const isGood = testPatterns(text, isGoodPatterns);
  const whatIs = testPatterns(text, whatIsPatterns);
  const feeling = testPatterns(text, feelingPatterns);

  const max = Math.max(howTo, isGood, whatIs, feeling);

  if (max === 0) return { intent: "GENERAL", confidence: 0.3 };

  const total = howTo + isGood + whatIs + feeling;
  const conf = max / (total + 0.001);

  if (howTo === max) return { intent: "HOW_TO", confidence: conf };
  if (isGood === max) return { intent: "IS_GOOD", confidence: conf };
  if (whatIs === max) return { intent: "WHAT_IS", confidence: conf };
  if (feeling === max) return { intent: "FEELING", confidence: conf };

  return { intent: "GENERAL", confidence: 0.3 };
}

/**
 * Stub for future embedding-based reranking.
 * Currently returns candidates in original order.
 * Structure allows embeddings to be plugged in without refactor.
 */
export function rerankThemesWithEmbeddings(
  _query: string,
  candidateThemes: string[]
): string[] {
  // STUB: In future, compute embedding similarity and reorder
  return [...candidateThemes];
}
