// Tamil Spoken-Form Normalizer
// Lightweight preprocessing for spoken Tamil → standard Tamil normalization

/**
 * Spoken Tamil normalization map.
 * Maps common spoken/colloquial forms to their standard equivalents.
 */
const spokenToStandard: [RegExp, string][] = [
  // Verb endings: -ணும் → -க வேண்டும்
  [/இருக்கணும்/g, "இருக்க வேண்டும்"],
  [/படிக்கணும்/g, "படிக்க வேண்டும்"],
  [/உதவணும்/g, "உதவ வேண்டும்"],
  [/செய்யணும்/g, "செய்ய வேண்டும்"],
  [/பண்ணணும்/g, "செய்ய வேண்டும்"],
  [/சொல்லணும்/g, "சொல்ல வேண்டும்"],
  [/கொடுக்கணும்/g, "கொடுக்க வேண்டும்"],
  [/வரணும்/g, "வர வேண்டும்"],
  [/போகணும்/g, "போக வேண்டும்"],

  // பண்ணலாமா → செய்யலாமா
  [/பண்ணலாமா/g, "செய்யலாமா"],
  [/பண்ணலாம்/g, "செய்யலாம்"],
  [/பண்ணு/g, "செய்"],

  // வேணும் → வேண்டும்
  [/வேணும்/g, "வேண்டும்"],
  [/வேணாம்/g, "வேண்டாம்"],

  // Spoken -ா endings
  [/நல்லவனா\b/g, "நல்லவனாக"],
  [/ஒழுக்கமா\b/g, "ஒழுக்கமாக"],
  [/பொறுமையா\b/g, "பொறுமையாக"],
  [/அமைதியா\b/g, "அமைதியாக"],
  [/நேர்மையா\b/g, "நேர்மையாக"],
  [/மரியாதையா\b/g, "மரியாதையாக"],
  [/தைரியமா\b/g, "தைரியமாக"],
  [/கடினமா\b/g, "கடினமாக"],
  [/பொறுப்பா\b/g, "பொறுப்பாக"],
];

/**
 * Normalize spoken Tamil forms to standard Tamil.
 * Lightweight, rule-based, no NLP dependencies.
 * Also removes punctuation and collapses whitespace.
 */
export function normalizeTamilSpoken(text: string): string {
  let result = text;

  // Apply spoken → standard transformations
  for (const [pattern, replacement] of spokenToStandard) {
    result = result.replace(pattern, replacement);
  }

  // Remove punctuation (keep Tamil chars, alphanumeric, spaces, hyphens)
  result = result.replace(/[^\\w\\s\\u0B80-\\u0BFF\\-]/g, ' ');

  // Collapse multiple spaces
  result = result.replace(/\s+/g, ' ').trim();

  return result;
}
