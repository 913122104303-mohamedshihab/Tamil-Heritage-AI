// Theme mapping for Ancient Tamil Wisdom Chatbot
// Hybrid semantic classifier with domain gating, Tamil awareness, and confidence scoring

import { type Domain, normalizeInput, classifyDomain, type NormalizedText, type DomainResult } from './domainClassifier';
import { themeSynonyms } from './tamilSynonyms';
import { detectIntent, type IntentResult, rerankThemesWithEmbeddings, stemTamilLight } from './intentDetector';
import themeHierarchy from './themeHierarchy.json';

// ─── Types ──────────────────────────────────────────────────────────────────

export interface ThemeMapping {
  keywords: string[];
  keywordPhrases: string[];
  thirukkuralChapters: number[];
  aathicudiNumbers: number[];
  moralTitle: {
    tamil: string;
    english: string;
  };
  domain: Domain;
}

export interface ThemeSemanticProfile {
  description: string;
  tamilSignals: string[];
  englishSignals: string[];
  exampleQueries: string[];
}

export interface ThemeDebugLog {
  inputNormalized: string;
  detectedDomain: DomainResult;
  detectedIntent: IntentResult;
  themeScores: { theme: string; score: number; rawScore: number; domainPenalized: boolean }[];
  rejectedThemes: string[];
  selectedTheme: string | null;
  confidence: number;
  ambiguityResolved: boolean;
  semantic: {
    rerankApplied: boolean;
    candidateCount: number;
  };
}

// ─── Constants ──────────────────────────────────────────────────────────────

const HIGH_CONFIDENCE = 0.65;
const DOMAIN_PENALTY = 0.3;
const SHORT_INPUT_THRESHOLD = 5;
const LOW_CONFIDENCE_LOG_THRESHOLD = 0.55;
const AMBIGUITY_THRESHOLD = 0.15; // if top two scores differ by less than this ratio, apply tiebreak

// Scoring weights
const WEIGHT_PHRASE = 5;
const WEIGHT_KEYWORD = 2;
const WEIGHT_TAMIL_SYNONYM = 4;
const WEIGHT_DOMAIN_BONUS = 5;
// Layer E placeholder weight (for future semantic similarity)
// const WEIGHT_SEMANTIC = 6;

// ─── UNKNOWN Domain Rate Monitoring ─────────────────────────────────────────

let _unknownDomainCount = 0;
let _totalClassificationCount = 0;

/** Get the rate of UNKNOWN domain classifications. Useful for guiding synonym expansion. */
export function getUnknownDomainRate(): { unknown: number; total: number; rate: number } {
  return {
    unknown: _unknownDomainCount,
    total: _totalClassificationCount,
    rate: _totalClassificationCount > 0 ? _unknownDomainCount / _totalClassificationCount : 0,
  };
}

/** Reset monitoring counters (for testing) */
export function resetMonitoringCounters(): void {
  _unknownDomainCount = 0;
  _totalClassificationCount = 0;
}

// ─── Theme Semantic Profiles (Phase 3) ─────────────────────────────────────

// ─── Theme Strength Heatmap (internal reference) ────────────────────────────
// STRONG: patience, kindness, learning, friendship (high synonym + phrase density)
// MODERATE: leadership, honesty, discipline, courage, hardwork, anger, respect
// WEAK: gratitude, humility, forgiveness, perseverance, sharing, jealousy, responsibility
// NEW/BUILDING: love (களவியல்), devotion (கற்பியல்)
// ─────────────────────────────────────────────────────────────────────────────

export const themeProfiles: Record<string, ThemeSemanticProfile> = {
  leadership: {
    description: "Guiding others, governance, statecraft, being a role model in administration",
    tamilSignals: ["தலைமை", "வழிநடத்து", "ஆளுமை", "ஆட்சி", "நிர்வாகம்", "முடிவெடுப்பு", "அரசியல்"],
    englishSignals: ["leader", "guide", "captain", "responsibility", "govern", "administer"],
    exampleQueries: ["How to be a good leader?", "தலைமை தாங்குவது எப்படி?", "how to lead a team effectively"]
  },
  patience: {
    description: "Enduring difficulties calmly, controlling anger, waiting with grace",
    tamilSignals: ["பொறுமை", "அமைதி", "சாந்தம்", "கோபம்", "சினம்", "வெகுளி", "தன்னடக்கம்", "மன அமைதி"],
    englishSignals: ["patience", "calm", "wait", "endure", "tolerance", "composure"],
    exampleQueries: ["How to be patient?", "பொறுமையாக எப்படி இருக்கலாம்?", "கோபத்தை எப்படி கட்டுப்படுத்துவது?"]
  },
  honesty: {
    description: "Speaking truth, avoiding deception, maintaining moral integrity and transparency",
    tamilSignals: ["உண்மை", "வாய்மை", "நேர்மை", "சத்தியம்", "பொய்யாமை", "மெய்"],
    englishSignals: ["honest", "truth", "integrity", "sincere", "transparent", "trustworthy"],
    exampleQueries: ["Why should we be honest?", "உண்மை பேசுவது ஏன் முக்கியம்?", "why should we speak truth"]
  },
  kindness: {
    description: "Being compassionate, helping others, showing love and generosity",
    tamilSignals: ["அன்பு", "உதவி", "இரக்கம்", "கருணை", "பகிர்வு", "தயவு"],
    englishSignals: ["kind", "help", "compassion", "generous", "mercy", "caring"],
    exampleQueries: ["How to help others?", "நண்பருக்கு உதவுவது நல்லதா?", "how to be more compassionate"]
  },
  discipline: {
    description: "Self-control, adherence to moral conduct, maintaining order and virtue in life",
    tamilSignals: ["ஒழுக்கம்", "கட்டுப்பாடு", "அடக்கம்", "நெறி", "சுயகட்டுப்பாடு", "நெறிமுறை"],
    englishSignals: ["discipline", "self-control", "obey", "routine", "orderly", "systematic"],
    exampleQueries: ["How to be disciplined?", "ஒழுக்கமாக எப்படி இருக்கலாம்?", "what are qualities of a disciplined person"]
  },
  learning: {
    description: "Gaining knowledge through education, studying, intellectual growth",
    tamilSignals: ["கல்வி", "படிப்பு", "அறிவு", "ஞானம்", "ஆசிரியர்", "மாணவன்"],
    englishSignals: ["study", "learn", "knowledge", "education", "academic", "wisdom"],
    exampleQueries: ["How to study well?", "நன்றாக படிக்க என்ன செய்ய வேண்டும்?", "why is education important"]
  },
  gratitude: {
    description: "Being thankful, recognizing help received, repaying kindness and favors",
    tamilSignals: ["நன்றி", "நன்றியுணர்வு", "நன்றியறிதல்", "செய்நன்றி", "உபகாரம்", "கைம்மாறு"],
    englishSignals: ["grateful", "thankful", "appreciate", "acknowledgment", "blessing", "indebted"],
    exampleQueries: ["Why is gratitude important?", "நன்றி சொல்வது ஏன் நல்லது?", "how to show gratitude"]
  },
  respect: {
    description: "Honoring elders, parents, teachers, showing courtesy and reverence",
    tamilSignals: ["மரியாதை", "மதிப்பு", "வணக்கம்", "பணிவு", "வணங்கு", "மதித்தல்"],
    englishSignals: ["respect", "honor", "polite", "courtesy", "reverence", "esteem"],
    exampleQueries: ["How to respect elders?", "பெரியவர்களை மதிப்பது எப்படி?", "why should we respect teachers"]
  },
  courage: {
    description: "Facing fears boldly, being brave in battle and life, overcoming challenges",
    tamilSignals: ["வீரம்", "துணிவு", "தைரியம்", "அஞ்சாமை", "பயமின்மை", "உறுதி"],
    englishSignals: ["brave", "courage", "fearless", "bold", "valor", "gallantry"],
    exampleQueries: ["How to be brave?", "தைரியமாக எப்படி இருக்கலாம்?", "how to overcome fear"]
  },
  humility: {
    description: "Being modest, avoiding arrogance and ego, staying grounded",
    tamilSignals: ["பணிவு", "அடக்கம்", "எளிமை", "தாழ்மை", "ஆணவம்", "கர்வம்"],
    englishSignals: ["humble", "modest", "simple", "meek", "unassuming", "down-to-earth"],
    exampleQueries: ["Why should we be humble?", "பணிவாக எப்படி இருக்கலாம்?", "how to avoid arrogance"]
  },
  hardwork: {
    description: "Putting in effort, being diligent and industrious, avoiding laziness",
    tamilSignals: ["முயற்சி", "உழைப்பு", "ஊக்கம்", "கடின உழைப்பு", "விடாமுயற்சி", "பாடுபடு"],
    englishSignals: ["work", "effort", "diligent", "toil", "hustle", "labor"],
    exampleQueries: ["How to work hard?", "கடினமாக உழைப்பது எப்படி?", "why is hard work important"]
  },
  friendship: {
    description: "Building true friendships, trust and loyalty between friends",
    tamilSignals: ["நட்பு", "நண்பன்", "தோழன்", "உறவு", "நேசம்", "தோழி"],
    englishSignals: ["friend", "buddy", "companion", "fellowship", "bond", "loyalty"],
    exampleQueries: ["How to be a good friend?", "நல்ல நண்பனாக எப்படி இருக்கலாம்?", "what makes a true friend"]
  },
  anger: {
    description: "Managing anger, controlling temper, avoiding violent outbursts",
    tamilSignals: ["கோபம்", "சினம்", "வெகுளி", "ஆத்திரம்", "எரிச்சல்", "கொந்தளிப்பு"],
    englishSignals: ["anger", "mad", "rage", "temper", "fury", "wrath"],
    exampleQueries: ["How to control anger?", "கோபத்தை எப்படி கட்டுப்படுத்துவது?", "why is anger harmful"]
  },
  forgiveness: {
    description: "Letting go of resentment, making peace, reconciliation and mercy",
    tamilSignals: ["மன்னிப்பு", "மன்னிக்க", "சமாதானம்", "சமரசம்", "பிழை", "தவறு"],
    englishSignals: ["forgive", "sorry", "pardon", "reconcile", "mercy", "amnesty"],
    exampleQueries: ["Should I forgive?", "மன்னிப்பது நல்லதா?", "how to forgive someone who hurt you"]
  },
  perseverance: {
    description: "Not giving up despite adversity, continuing with determination and grit",
    tamilSignals: ["விடாமுயற்சி", "உறுதி", "மன உறுதி", "தொடர்ச்சி", "போராட்டம்", "பிடிவாதம்"],
    englishSignals: ["persist", "never give up", "determination", "grit", "tenacity", "resolve"],
    exampleQueries: ["How to never give up?", "விடாமுயற்சி எப்படி?", "how to stay determined"]
  },
  sharing: {
    description: "Giving to others generously, distributing resources, charity and donation",
    tamilSignals: ["பகிர்தல்", "ஈதல்", "கொடை", "தானம்", "வழங்கு", "பகிர்வு"],
    englishSignals: ["share", "give", "donate", "distribute", "charity", "offering"],
    exampleQueries: ["Why should we share?", "பகிர்வது ஏன் நல்லது?", "importance of giving to others"]
  },
  jealousy: {
    description: "Overcoming envy and spite, avoiding resentment, finding contentment",
    tamilSignals: ["பொறாமை", "அழுக்காறு", "குரோதம்", "வெறுப்பு", "இகழ்ச்சி", "குறைசொல்"],
    englishSignals: ["jealous", "envy", "grudge", "resentment", "bitter", "covetous"],
    exampleQueries: ["How to stop being jealous?", "பொறாமையை எப்படி தவிர்ப்பது?", "how to overcome envy"]
  },
  responsibility: {
    description: "Taking ownership of duties, being accountable, reliable, and trustworthy",
    tamilSignals: ["பொறுப்பு", "கடமை", "நம்பகம்", "தகுதி", "கடமையுணர்வு", "பொறுப்பாளர்"],
    englishSignals: ["responsible", "duty", "accountable", "reliable", "dependable", "obligation"],
    exampleQueries: ["How to be responsible?", "பொறுப்பான மனிதனாக எப்படி இருப்பது?", "importance of responsibility"]
  },
  // ── KAMAM Domain Themes ──
  love: {
    description: "Romantic love, secret love (களவு), attraction, infatuation, and union",
    tamilSignals: ["காதல்", "களவு", "ஆசை", "மோகம்", "கூடல்", "நாணம்", "அழகு"],
    englishSignals: ["love", "romance", "attraction", "desire", "infatuation", "passion"],
    exampleQueries: ["What is true love?", "காதல் என்றால் என்ன?", "how does love begin"]
  },
  separation: {
    description: "Pain of separation from beloved, longing, yearning, and reunion hope",
    tamilSignals: ["பிரிவு", "ஏக்கம்", "நினைவு", "மனவேதனை", "கலங்கல்", "துன்பம்"],
    englishSignals: ["separation", "longing", "yearning", "missing", "reunion", "heartbreak"],
    exampleQueries: ["How to handle separation?", "பிரிவு வலி எப்படி தாங்குவது?", "poems about longing"]
  }
};

// ─── Theme Definitions ─────────────────────────────────────────────────────

export const themeMap: Record<string, ThemeMapping> = {
  leadership: {
    keywords: ["leader", "guide", "responsibility", "head", "manage", "captain", "monitor", "team", "charge", "chief", "boss", "direct", "organize", "lead", "heading", "president", "chairperson", "coordinator"],
    keywordPhrases: ["class leader", "team leader", "in charge", "take charge", "lead a group", "become leader", "appointed leader", "group head", "project lead", "how to become a leader", "how to lead"],
    thirukkuralChapters: [39, 55, 57, 38, 63, 64, 65, 66, 67],
    aathicudiNumbers: [10, 17, 19, 56, 60, 70, 75, 80],
    moralTitle: { tamil: "தலைமைப் பண்பு", english: "The Art of Leadership" },
    domain: "PORUL"
  },
  patience: {
    keywords: ["patience", "wait", "calm", "peace", "slow", "steady", "endure", "tolerate", "forbear", "composed", "serene", "tranquil", "relaxed", "patient", "anger", "temper"],
    keywordPhrases: ["take time", "be patient", "wait patiently", "stay calm", "keep cool", "dont rush", "no hurry", "take it slow", "how to be patient", "how to stay calm", "how to be more patient", "what should i do to be calm", "control anger", "how to control anger", "manage anger", "anger problem", "reduce anger", "anger issue", "கோபத்தை எப்படி அடக்க", "கோபம் வந்தால் என்ன செய்ய", "கோபத்தை கட்டுப்படுத்த", "சினம் அடக்க என்ன செய்ய", "என் கோபத்தை அடக்க", "கோபத்தை அடக்க முடியவில்லை", "கோபம் குறைக்க என்ன செய்ய", "கோபத்தை அடக்க", "கோபம் அடக்க", "கோபத்தை கட்டுப்படுத்து", "கோபம் குறைக்க", "சினம் அடக்க", "கோபம் வந்தால்"],
    thirukkuralChapters: [16, 31, 12, 13],
    aathicudiNumbers: [2, 14, 30, 42, 50, 58, 66],
    moralTitle: { tamil: "பொறுமை", english: "The Power of Patience" },
    domain: "ARAM"
  },
  honesty: {
    keywords: ["honest", "truth", "lie", "cheat", "sincere", "truthful", "real", "genuine", "trust", "lying", "lied", "cheating", "deceive", "fake", "pretend", "authentic", "transparent", "integrity"],
    keywordPhrases: ["tell the truth", "be honest", "speak truth", "dont lie", "no cheating", "being truthful", "honest person", "how to be honest", "is it good to lie"],
    thirukkuralChapters: [29, 30, 28, 27],
    aathicudiNumbers: [41, 42, 55, 63, 72, 85],
    moralTitle: { tamil: "வாய்மை", english: "The Virtue of Truthfulness" },
    domain: "ARAM"
  },
  kindness: {
    keywords: ["kind", "help", "share", "care", "love", "friend", "support", "assist", "give", "generous", "compassion", "empathy", "gentle", "tender", "warm", "helpful", "charity", "donate", "benevolent"],
    keywordPhrases: ["help others", "be kind", "show love", "care for", "share with", "give to others", "support friends", "helping hand", "how to be kind", "is it good to help", "how to become good", "how to be a good person", "what should i do to be good"],
    thirukkuralChapters: [8, 9, 22, 23, 24, 25, 26, 75],
    aathicudiNumbers: [1, 3, 4, 9, 15, 22, 28, 35, 40, 48, 55],
    moralTitle: { tamil: "அன்பும் இரக்கமும்", english: "Kindness and Compassion" },
    domain: "ARAM"
  },
  discipline: {
    keywords: ["discipline", "rule", "obey", "follow", "order", "routine", "schedule", "control", "self", "regulate", "organized", "punctual", "systematic", "orderly", "strict", "habit"],
    keywordPhrases: ["self control", "follow rules", "be disciplined", "good habits", "daily routine", "time management", "self discipline", "how to be disciplined", "how to become disciplined", "what should i do to be disciplined"],
    thirukkuralChapters: [13, 14, 15, 16, 17],
    aathicudiNumbers: [6, 11, 70, 78, 84, 90, 95],
    moralTitle: { tamil: "ஒழுக்கம்", english: "Self-Discipline" },
    domain: "ARAM"
  },
  learning: {
    keywords: ["study", "learn", "school", "book", "read", "education", "knowledge", "teacher", "exam", "homework", "class", "student", "academic", "wisdom", "understand", "intellect", "smart", "clever", "bright"],
    keywordPhrases: ["go to school", "do homework", "study hard", "love learning", "gain knowledge", "become wise", "education is important", "how to study well", "what should i study", "how to become smart", "how to be a good student"],
    thirukkuralChapters: [40, 41, 42, 43, 44, 45, 46, 47, 48, 49],
    aathicudiNumbers: [7, 11, 56, 62, 68, 73, 79, 86, 92, 98],
    moralTitle: { tamil: "கல்வியின் சிறப்பு", english: "The Glory of Learning" },
    domain: "PORUL"
  },
  gratitude: {
    keywords: ["thank", "grateful", "appreciate", "blessing", "fortune", "gift", "thankful", "gratitude", "acknowledge", "recognition", "indebted"],
    keywordPhrases: ["help received", "say thanks", "be grateful", "show gratitude", "appreciate what", "thank you", "feel blessed"],
    thirukkuralChapters: [11, 10],
    aathicudiNumbers: [9, 29, 36, 44, 52, 60],
    moralTitle: { tamil: "நன்றியுணர்வு", english: "Gratitude" },
    domain: "ARAM"
  },
  respect: {
    keywords: ["respect", "elder", "parent", "teacher", "bow", "honor", "obey", "listen", "reverence", "admire", "venerate", "esteem", "regard", "polite", "courteous", "manner", "etiquette"],
    keywordPhrases: ["respect elders", "listen to parents", "honor teachers", "show respect", "be polite", "good manners"],
    thirukkuralChapters: [3, 4, 5, 6, 7],
    aathicudiNumbers: [17, 19, 24, 31, 38, 45, 53, 61, 69],
    moralTitle: { tamil: "மரியாதை", english: "Respect for Others" },
    domain: "ARAM"
  },
  courage: {
    keywords: ["brave", "courage", "fear", "scared", "strong", "bold", "face", "overcome", "try", "fearless", "heroic", "valiant", "daring", "confident", "adventurous", "risk"],
    keywordPhrases: ["be brave", "face fear", "overcome fear", "have courage", "stay strong", "be bold", "not afraid", "stand up"],
    thirukkuralChapters: [50, 77, 78, 79, 80],
    aathicudiNumbers: [6, 32, 39, 47, 54, 62, 70, 77],
    moralTitle: { tamil: "வீரம்", english: "Courage and Bravery" },
    domain: "PORUL"
  },
  humility: {
    keywords: ["humble", "proud", "boast", "modest", "simple", "ego", "arrogant", "prideful", "vain", "conceited", "meek", "unassuming", "lowly"],
    keywordPhrases: ["show off", "be humble", "stay modest", "dont boast", "too proud", "being humble", "no ego"],
    thirukkuralChapters: [13, 44, 97, 98, 99],
    aathicudiNumbers: [5, 35, 43, 51, 59, 67, 75, 83],
    moralTitle: { tamil: "பணிவு", english: "Humility" },
    domain: "ARAM"
  },
  hardwork: {
    keywords: ["work", "effort", "try", "lazy", "active", "diligent", "practice", "persevere", "strive", "toil", "labor", "industrious", "dedicated", "committed", "persistent"],
    keywordPhrases: ["work hard", "keep trying", "never give up", "put effort", "be diligent", "practice daily", "dont be lazy"],
    thirukkuralChapters: [62, 61, 60, 59, 58],
    aathicudiNumbers: [6, 11, 47, 54, 61, 68, 76, 84, 91],
    moralTitle: { tamil: "முயற்சி", english: "Hard Work and Perseverance" },
    domain: "PORUL"
  },
  friendship: {
    keywords: ["friend", "buddy", "companion", "together", "play", "share", "trust", "loyal", "bestie", "pal", "mate", "fellowship", "companionship", "bond", "close"],
    keywordPhrases: ["best friend", "true friend", "good friend", "make friends", "play together", "trust friends", "friendship is", "how to be a good friend", "is it good to help friends", "how to become a good friend"],
    thirukkuralChapters: [79, 80, 81, 82, 83, 84, 85],
    aathicudiNumbers: [10, 45, 52, 60, 68, 76, 84, 92],
    moralTitle: { tamil: "நட்பு", english: "True Friendship" },
    domain: "PORUL"
  },
  anger: {
    keywords: ["angry", "mad", "rage", "fight", "shout", "temper", "furious", "upset", "irritated", "annoyed", "frustrated", "hostile", "aggressive", "violent", "yell", "scream"],
    keywordPhrases: ["control anger", "getting angry", "calm down", "dont fight", "stop shouting", "angry at", "so mad", "how to control anger", "what should i do when angry"],
    thirukkuralChapters: [31, 30, 29],
    aathicudiNumbers: [2, 14, 21, 28, 35, 42, 50, 58, 66],
    moralTitle: { tamil: "சினம் தவிர்த்தல்", english: "Controlling Anger" },
    domain: "ARAM"
  },
  forgiveness: {
    keywords: ["forgive", "sorry", "mistake", "pardon", "apology", "peace", "reconcile", "mercy", "amnesty", "excuse", "absolve", "overlook"],
    keywordPhrases: ["let go", "forgive me", "say sorry", "ask forgiveness", "make peace", "I forgive", "should forgive", "apologize to"],
    thirukkuralChapters: [16, 15, 31],
    aathicudiNumbers: [2, 14, 30, 37, 44, 51, 58, 65],
    moralTitle: { tamil: "மன்னிப்பு", english: "The Art of Forgiveness" },
    domain: "ARAM"
  },
  perseverance: {
    keywords: ["give", "up", "quit", "stop", "continue", "persist", "determination", "resolve", "tenacity", "grit", "steadfast", "endurance"],
    keywordPhrases: ["never give up", "dont quit", "keep going", "stay determined", "dont stop", "keep trying", "persist through"],
    thirukkuralChapters: [62, 61, 60, 59],
    aathicudiNumbers: [6, 47, 54, 61, 76, 84],
    moralTitle: { tamil: "விடாமுயற்சி", english: "Never Give Up" },
    domain: "PORUL"
  },
  sharing: {
    keywords: ["share", "give", "donate", "distribute", "offer", "contribute", "divide", "portion"],
    keywordPhrases: ["share with", "give to", "share food", "share toys", "sharing is caring"],
    thirukkuralChapters: [22, 23, 8, 9],
    aathicudiNumbers: [1, 9, 22, 35, 48],
    moralTitle: { tamil: "பகிர்தல்", english: "The Joy of Sharing" },
    domain: "ARAM"
  },
  jealousy: {
    keywords: ["jealous", "envy", "envious", "covet", "grudge", "resentful", "bitter"],
    keywordPhrases: ["feel jealous", "dont envy", "no jealousy", "being envious"],
    thirukkuralChapters: [17, 18, 19],
    aathicudiNumbers: [5, 21, 35, 43, 59],
    moralTitle: { tamil: "பொறாமை நீக்கம்", english: "Overcoming Jealousy" },
    domain: "ARAM"
  },
  responsibility: {
    keywords: ["responsible", "duty", "obligation", "accountable", "reliable", "dependable", "trustworthy"],
    keywordPhrases: ["take responsibility", "be responsible", "my duty", "own up", "be accountable", "fulfill duty"],
    thirukkuralChapters: [39, 55, 62, 63],
    aathicudiNumbers: [10, 17, 56, 70, 84],
    moralTitle: { tamil: "பொறுப்பு", english: "Being Responsible" },
    domain: "PORUL"
  },
  // ── KAMAM Domain Themes ──────────────────────────────────────────────────
  love: {
    keywords: ["love", "romance", "attraction", "desire", "passion", "infatuation", "crush", "dating", "sweetheart", "beloved", "beauty", "glance", "embrace"],
    keywordPhrases: ["fall in love", "love at first sight", "in love with", "true love", "secret love", "காதல் என்றால்", "காதல் என்ன"],
    thirukkuralChapters: [109, 110, 111, 112, 113, 114, 115, 116, 117, 118],
    aathicudiNumbers: [],
    moralTitle: { tamil: "காதல்", english: "The Nature of Love" },
    domain: "KAMAM"
  },
  separation: {
    keywords: ["separation", "longing", "yearning", "missing", "apart", "heartbreak", "reunion", "wait", "grief", "sorrow", "pain", "tears"],
    keywordPhrases: ["miss you", "broken heart", "waiting for", "come back", "far away", "பிரிவு வலி", "பிரிவு துன்பம்"],
    thirukkuralChapters: [116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133],
    aathicudiNumbers: [],
    moralTitle: { tamil: "பிரிவாற்றாமை", english: "The Pain of Separation" },
    domain: "KAMAM"
  }
};

// ─── Hierarchy Index (built from themeHierarchy.json) ───────────────────────

interface HierarchyEntry {
  domain: Domain;
  domainTamil: string;
  group: string;
  chapterTamil: string;
  kuralNumbers: number[];
  aathicudiMatches: number[];
}

const hierarchyIndex: HierarchyEntry[] = [];

const domainKeyMap: Record<string, Domain> = {
  "அறத்துப்பால்": "ARAM",
  "பொருட்பால்": "PORUL",
  "காமத்துப்பால்": "KAMAM"
};

// Build flat index from hierarchy
(function buildIndex() {
  const hierarchy = themeHierarchy as Record<string, Record<string, Record<string, { kural_numbers: number[]; athichudi_matches: number[] }>>>;
  for (const [domainTamil, groups] of Object.entries(hierarchy)) {
    const domain = domainKeyMap[domainTamil] || "UNKNOWN";
    for (const [groupName, chapters] of Object.entries(groups)) {
      for (const [chapterTamil, data] of Object.entries(chapters)) {
        hierarchyIndex.push({
          domain: domain as Domain,
          domainTamil,
          group: groupName,
          chapterTamil,
          kuralNumbers: data.kural_numbers,
          aathicudiMatches: data.athichudi_matches
        });
      }
    }
  }
})();

// Expose for debugging / future use
export function getHierarchyIndex(): HierarchyEntry[] {
  return hierarchyIndex;
}

// ─── Ambiguity Resolver ─────────────────────────────────────────────────────

// Strong Tamil tiebreak signals: if input contains these words, favor the theme
const tamilTiebreakSignals: Record<string, string[]> = {
  kindness: ["உதவி", "அன்பு", "கருணை", "இரக்கம்"],
  learning: ["கல்வி", "படிக்க", "படிப்பு", "பள்ளி", "அறிவு"],
  anger: ["கோபம்", "கோபத்தை", "சினம்", "வெகுளி"],
  patience: ["பொறுமை", "அமைதி", "சாந்தம்", "கோபம்", "கோபத்தை", "சினம்", "வெகுளி", "கோப", "சின"],
  discipline: ["ஒழுக்கம்", "கட்டுப்பாடு", "அடக்கம்", "நெறி", "ஒழுக்க"],
  honesty: ["உண்மை", "வாய்மை", "நேர்மை", "பொய்", "சத்தியம்"],
  friendship: ["நட்பு", "நண்பன்", "நண்பர்", "தோழன்", "நண்பருக்கு"],
  forgiveness: ["மன்னிப்பு", "மன்னிக்க", "சமாதானம்"],
  respect: ["மரியாதை", "மதிப்பு", "வணக்கம்", "பெரியவர்"],
  humility: ["பணிவு", "அடக்கம்", "ஆணவம்", "கர்வம்"],
  hardwork: ["முயற்சி", "உழைப்பு", "ஊக்கம்", "சோம்பல்"],
  courage: ["வீரம்", "துணிவு", "தைரியம்", "அஞ்சாமை"],
  gratitude: ["நன்றி", "நன்றியுணர்வு"],
  sharing: ["பகிர்", "ஈதல்", "கொடை", "தானம்"],
  jealousy: ["பொறாமை", "அழுக்காறு", "குரோதம்"],
  perseverance: ["விடாமுயற்சி", "உறுதி", "போராடு"],
  responsibility: ["பொறுப்பு", "கடமை", "நம்பகம்"],
  leadership: ["தலைவர்", "ஆட்சி", "தலைமை", "நிர்வாகம்"],
  love: ["காதல்", "களவு", "மோகம்", "ஆசை", "அழகு"],
  separation: ["பிரிவு", "ஏக்கம்", "நினைவு", "மனவேதனை", "கலங்கல்"],
};

function resolveAmbiguity(
  top: ScoredTheme,
  second: ScoredTheme,
  input: NormalizedText
): { resolved: boolean; winner: ScoredTheme } {
  const topSignals = tamilTiebreakSignals[top.theme] || [];
  const secondSignals = tamilTiebreakSignals[second.theme] || [];

  let topHits = 0;
  let secondHits = 0;

  for (const signal of topSignals) {
    if (input.normalized.includes(signal)) topHits++;
  }
  for (const signal of secondSignals) {
    if (input.normalized.includes(signal)) secondHits++;
  }

  if (secondHits > topHits) {
    return { resolved: true, winner: second };
  }
  return { resolved: false, winner: top };
}

// ─── Hybrid Theme Scoring ──────────────────────────────────────────────────

interface ScoredTheme {
  theme: string;
  rawScore: number;
  finalScore: number;
  domainPenalized: boolean;
}

function scoreThemes(input: NormalizedText, domainResult: DomainResult, question: string): ScoredTheme[] {
  const isShortInput = input.wordCount < SHORT_INPUT_THRESHOLD;
  const results: ScoredTheme[] = [];

  for (const [themeName, themeData] of Object.entries(themeMap)) {
    let rawScore = 0;

    // ── Layer A: Phrase match (weight 5) ──
    const phraseWeight = isShortInput ? WEIGHT_PHRASE * 1.5 : WEIGHT_PHRASE;
    for (const phrase of themeData.keywordPhrases) {
      if (input.normalized.includes(phrase.toLowerCase()) || question.includes(phrase)) {
        rawScore += phraseWeight;
      }
    }

    // ── Layer B: Keyword match (weight 2) ──
    const keywordWeight = isShortInput ? WEIGHT_KEYWORD * 0.7 : WEIGHT_KEYWORD;
    for (const keyword of themeData.keywords) {
      const regex = new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (regex.test(input.normalized)) {
        rawScore += keywordWeight;
      } else if (input.normalized.includes(keyword.toLowerCase())) {
        rawScore += keywordWeight * 0.4; // partial match
      }
    }

    // ── Layer C: Tamil synonym cluster match (weight 4) ──
    const synonyms = themeSynonyms[themeName];
    if (synonyms) {
      // Tamil word matches
      for (const tamilWord of synonyms.tamil) {
        if (input.normalized.includes(tamilWord)) {
          rawScore += WEIGHT_TAMIL_SYNONYM;
        }
        // Check stemmed matches using both stemmers
        const tamilStem = tamilWord.replace(/[ம்ன்து]$/, '');
        const tamilStemLight = stemTamilLight(tamilWord);
        for (const stemmed of input.stemmedTamil) {
          if ((stemmed === tamilStem || stemmed === tamilStemLight) && stemmed.length > 2) {
            rawScore += WEIGHT_TAMIL_SYNONYM * 0.5;
          }
        }
      }
      // Tamil phrase matches (check both normalized and original)
      for (const phrase of synonyms.tamilPhrases) {
        if (input.normalized.includes(phrase) || question.includes(phrase)) {
          rawScore += WEIGHT_TAMIL_SYNONYM * 1.5;
        }
      }
      // English synonym matches
      for (const syn of synonyms.englishSynonyms) {
        const regex = new RegExp(`\\b${syn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        if (regex.test(input.normalized)) {
          rawScore += WEIGHT_KEYWORD;
        }
      }
    }

    // ── Layer D: Domain consistency bonus (weight 5) ──
    let domainPenalized = false;
    let finalScore = rawScore;

    if (domainResult.domain !== "UNKNOWN") {
      if (themeData.domain === domainResult.domain) {
        finalScore += WEIGHT_DOMAIN_BONUS * domainResult.confidence;
      } else {
        finalScore *= DOMAIN_PENALTY;
        domainPenalized = true;
      }
    }

    // UNKNOWN domain mild penalty to prevent drift
    if (domainResult.domain === "UNKNOWN") {
      finalScore *= 0.9;
    }

    // Mild ARAM boost for short moral queries
    if (themeData.domain === "ARAM" && isShortInput) {
      finalScore += 0.8;
    }

    // Root-level anger boost for patience theme (use original question text)
    const angerRootHit =
      question.includes("கோப") ||
      question.includes("சின") ||
      question.includes("வெகுள");

    if (angerRootHit && themeName === "patience") {
      finalScore += 5;
    }

    // ── Step 6: Synonym gravity normalization ──
    // Gentle normalization using natural log to prevent large synonym clusters from dominating
    // while preserving strong signal dominance
    const synonyms2 = themeSynonyms[themeName];
    const synonymCount = synonyms2 ? (synonyms2.tamil.length + synonyms2.tamilPhrases.length) : 1;
    finalScore = finalScore / Math.log(2 + synonymCount);

    if (finalScore > 0) {
      results.push({ theme: themeName, rawScore, finalScore, domainPenalized });
    }
  }

  // Sort by final score descending
  results.sort((a, b) => b.finalScore - a.finalScore);
  return results;
}

// ─── Low-Confidence Logger ──────────────────────────────────────────────────

const _lowConfidenceLogs: Array<{
  query: string;
  domain: Domain;
  topThemes: string[];
  confidence: number;
  timestamp: number;
}> = [];

const MAX_LOW_CONF_LOGS = 100;

function logLowConfidence(query: string, domain: Domain, topThemes: string[], confidence: number): void {
  if (_lowConfidenceLogs.length >= MAX_LOW_CONF_LOGS) {
    _lowConfidenceLogs.shift();
  }
  _lowConfidenceLogs.push({
    query,
    domain,
    topThemes,
    confidence,
    timestamp: Date.now(),
  });
}

/** Get low-confidence detection logs for analysis */
export function getLowConfidenceLogs() {
  return [..._lowConfidenceLogs];
}

// ─── Public API (backward compatible) ──────────────────────────────────────

let _lastDebugLog: ThemeDebugLog | null = null;

/**
 * Enhanced theme detection with domain gating, Tamil awareness, intent detection,
 * ambiguity resolution, and confidence scoring.
 * Returns the best-matching theme(s). Returns ["kindness"] as fallback.
 */
export function detectThemes(question: string): string[] {
  const input = normalizeInput(question);
  const domainResult = classifyDomain(input);
  const intentResult = detectIntent(question);
  const scored = scoreThemes(input, domainResult, question);

  // Track UNKNOWN domain rate
  _totalClassificationCount++;
  if (domainResult.domain === "UNKNOWN") {
    _unknownDomainCount++;
  }

  // Separation-margin confidence formula
  const topScore = scored.length > 0 ? scored[0].finalScore : 0;
  const secondScore = scored.length > 1 ? scored[1].finalScore : 0;
  const confidence = topScore > 0 ? (topScore - secondScore) / (topScore + 0.0001) : 0;

  // Ambiguity resolution
  let ambiguityResolved = false;
  if (
    scored.length >= 2 &&
    topScore > 0 &&
    (topScore - secondScore) / topScore < AMBIGUITY_THRESHOLD
  ) {
    const { resolved, winner } = resolveAmbiguity(scored[0], scored[1], input);
    if (resolved) {
      ambiguityResolved = true;
      // Swap winner to top
      const winnerIdx = scored.indexOf(winner);
      if (winnerIdx > 0) {
        const tmp = scored[0];
        scored[0] = scored[winnerIdx];
        scored[winnerIdx] = tmp;
      }
    }
  }

  // Apply embedding rerank stub (no-op for now)
  const themeOrder = rerankThemesWithEmbeddings(
    question,
    scored.map(s => s.theme)
  );
  // If rerank changed order, apply it (future-ready)
  if (themeOrder.length > 0 && themeOrder[0] !== scored[0]?.theme) {
    const reranked = themeOrder
      .map(t => scored.find(s => s.theme === t))
      .filter(Boolean) as ScoredTheme[];
    if (reranked.length > 0) {
      scored.splice(0, scored.length, ...reranked);
    }
  }

  // Build debug log
  const rejectedThemes = scored
    .filter(s => s.domainPenalized || s.finalScore < 1)
    .map(s => s.theme);

  _lastDebugLog = {
    inputNormalized: input.normalized,
    detectedDomain: domainResult,
    detectedIntent: intentResult,
    themeScores: scored.map(s => ({
      theme: s.theme,
      score: s.finalScore,
      rawScore: s.rawScore,
      domainPenalized: s.domainPenalized
    })),
    rejectedThemes,
    selectedTheme: scored.length > 0 ? scored[0].theme : null,
    confidence,
    ambiguityResolved,
    semantic: {
      rerankApplied: false,
      candidateCount: Math.min(scored.length, 3),
    },
  };

  // Log low-confidence cases (not spammy — stored in memory buffer)
  if (confidence < LOW_CONFIDENCE_LOG_THRESHOLD && scored.length > 0) {
    logLowConfidence(
      question,
      domainResult.domain,
      scored.slice(0, 3).map(s => s.theme),
      confidence
    );
  }

  // If confidence is high enough, return best theme only
  if (confidence >= HIGH_CONFIDENCE && scored.length > 0) {
    return [scored[0].theme];
  }

  // If moderate confidence, return top 2
  if (scored.length > 0 && scored[0].finalScore >= 2) {
    return scored
      .filter(s => !s.domainPenalized || s.rawScore > 5)
      .slice(0, 2)
      .map(s => s.theme);
  }

  // No strong match
  return [];
}

/** Get the last debug log for tuning purposes */
export function getDetectionDebugLog(): ThemeDebugLog | null {
  return _lastDebugLog;
}

/** Get default theme if none detected */
export function getDefaultTheme(): string {
  return "kindness";
}
