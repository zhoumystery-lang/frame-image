import heroImg from './assets/images/cinema_hero_projector_1796564236084.jpg';
import rainImg from './assets/images/frame_fallback_rain_1796564237849.jpg';
import spaceImg from './assets/images/frame_fallback_space_1796564239740.jpg';
import trainImg from './assets/images/frame_fallback_train_1796564240740.jpg';
import hotelImg from './assets/images/frame_fallback_hotel_1796564242380.jpg';

export type MovieCategory = 'all' | 'classic' | 'scifi' | 'chinese' | 'animation';
export type QuoteLanguageMode = 'bilingual' | 'zh' | 'en' | 'original';
export type Difficulty = 'normal' | 'hard';
export type AnswerMode = 'input' | 'choice';
export type GameView = 'TITLE_MENU' | 'PLAYING' | 'HOST_SEARCH' | 'HISTORY' | 'RULES';

export const CATEGORY_OPTIONS: Array<{ id: MovieCategory; label: string; desc: string }> = [
  { id: 'all', label: '全部影库', desc: '横跨各国影史代表作' },
  { id: 'classic', label: '影史经典', desc: '高分口碑与大师名作' },
  { id: 'scifi', label: '科幻悬疑', desc: '烧脑叙事与思想实验' },
  { id: 'chinese', label: '华语佳片', desc: '两岸三地经典对白' },
  { id: 'animation', label: '动画奇幻', desc: '手绘梦境与奇幻史诗' },
];

export const LANGUAGE_OPTIONS: Array<{ id: QuoteLanguageMode; label: string }> = [
  { id: 'bilingual', label: '中英双语' },
  { id: 'zh', label: '仅中文' },
  { id: 'en', label: '仅英文' },
  { id: 'original', label: '原声混合' },
];

export const CATEGORY_LABEL_MAP: Record<string, string> = {
  all: '全部影库',
  classic: '影史经典',
  scifi: '科幻悬疑',
  chinese: '华语佳片',
  animation: '动画奇幻',
};

export const LOCAL_ASSETS = {
  hero: heroImg,
  rain: rainImg,
  space: spaceImg,
  train: trainImg,
  hotel: hotelImg,
} as const;

export interface QuoteLine {
  zh: string;
  en: string;
  speaker: string;
  scene: string;
}

export interface MovieQuoteEntry {
  id: string;
  titleZh: string;
  titleEn: string;
  aliases: string[];
  year: number;
  director: string;
  country: string;
  genres: string[];
  category: Exclude<MovieCategory, 'all'>;
  originalLang: 'zh' | 'en' | 'ja' | 'ko' | 'it' | 'fr';
  clue: string;
  quotes: QuoteLine[];
}

export interface ActiveRound {
  roundId: string;
  movie: MovieQuoteEntry;
  quotes: QuoteLine[]; // 1..4 quotes for this round
  difficulty: Difficulty;
  answerMode: AnswerMode;
  languageMode: QuoteLanguageMode;
  maxAttempts: number;
  attempts: Array<{ guess: string; correct: boolean }>;
  hintsUsed: number[];
  options: string[];
  isCustomHost: boolean;
  finished: boolean;
  won: boolean;
  scoreEarned: number;
}

export interface HintItem {
  level: 1 | 2 | 3 | 4;
  label: string;
  text: string;
  penalty: number;
}

export interface HistoryRecord {
  id: string;
  roundId: string;
  movieId: string;
  titleZh: string;
  titleEn: string;
  year: number;
  director: string;
  category: string;
  sampleQuoteZh: string;
  won: boolean;
  attemptsUsed: number;
  maxAttempts: number;
  scoreEarned: number;
  difficulty: Difficulty;
  answerMode: AnswerMode;
  playedAt: number;
  thumb: string;
}

export interface PlayerStats {
  totalScore: number;
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  bestStreak: number;
}

export function getBackdropForCategory(category: string): string {
  switch (category) {
    case 'chinese':
      return LOCAL_ASSETS.rain;
    case 'scifi':
      return LOCAL_ASSETS.space;
    case 'animation':
      return LOCAL_ASSETS.train;
    default:
      return LOCAL_ASSETS.hotel;
  }
}
