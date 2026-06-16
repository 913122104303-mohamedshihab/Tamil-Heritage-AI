// Wisdom Service - Lightweight utility for random daily wisdom
import aathicudiData from '@/data/aathicudi.json';
import thirukkuralData from '@/data/thirukkural.json';
import detailData from '@/data/detail.json';

export interface Kural {
  Number: number;
  Line1: string;
  Line2: string;
  Translation: string;
  mv?: string;
  sp?: string;
  mk?: string;
  explanation?: string;
  couplet?: string;
  transliteration1?: string;
  transliteration2?: string;
}

export interface Aathichudi {
  number: number;
  poem: string;
  meaning: string;
  paraphrase: string;
  translation: string;
}

export interface TamilWisdomResponse {
  adhikarams: { number: number; name: string; english: string }[];
  story_english: string;
  story_tamil: string;
  moral_english: string;
  moral_tamil: string;
  kurals?: Kural[];
  reasoning?: string;
}

// Get chapter info for a kural number
export function getChapterInfo(kuralNumber: number): { chapter: string; chapterEnglish: string; section: string } | null {
  for (const section of detailData) {
    for (const sectionDetail of (section as any).section.detail) {
      for (const chapterGroup of sectionDetail.chapterGroup.detail) {
        for (const chapter of chapterGroup.chapters.detail) {
          if (kuralNumber >= chapter.start && kuralNumber <= chapter.end) {
            return {
              chapter: chapter.name,
              chapterEnglish: chapter.translation,
              section: sectionDetail.name
            };
          }
        }
      }
    }
  }
  return null;
}

// Get random wisdom for daily inspiration
export function getRandomWisdom(): { kural: Kural; aathichudi: Aathichudi } {
  const kuralList = (thirukkuralData as { kural: Kural[] }).kural;
  const aathichudiList = (aathicudiData as { athisudi: Aathichudi[] }).athisudi;
  
  const randomKural = kuralList[Math.floor(Math.random() * kuralList.length)];
  const randomAathichudi = aathichudiList[Math.floor(Math.random() * aathichudiList.length)];
  
  return {
    kural: randomKural,
    aathichudi: randomAathichudi
  };
}
