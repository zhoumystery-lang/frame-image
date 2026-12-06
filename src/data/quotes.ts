import {
  ActiveRound,
  AnswerMode,
  Difficulty,
  HintItem,
  MovieCategory,
  MovieQuoteEntry,
  QuoteLanguageMode,
  QuoteLine,
} from '../types';
import { CLASSIC_QUOTES } from './quotesClassic';
import { SCIFI_QUOTES } from './quotesScifi';
import { CHINESE_QUOTES } from './quotesChinese';
import { ANIMATION_QUOTES } from './quotesAnimation';

export const ALL_MOVIES: MovieQuoteEntry[] = [
  ...CLASSIC_QUOTES,
  ...SCIFI_QUOTES,
  ...CHINESE_QUOTES,
  ...ANIMATION_QUOTES,
];

export const TOTAL_MOVIE_COUNT = ALL_MOVIES.length;
export const TOTAL_QUOTE_COUNT = ALL_MOVIES.reduce((sum, m) => sum + m.quotes.length, 0);

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function normalizeTitle(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[\s·•:：,，.。!！?？'’"“”\-—_()（）《》「」【】/]/g, '')
    .trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

export function isGuessCorrect(
  guess: string,
  target: Pick<MovieQuoteEntry, 'titleZh' | 'titleEn' | 'aliases'>
): boolean {
  const normGuess = normalizeTitle(guess);
  if (!normGuess) return false;

  const candidates = [target.titleZh, target.titleEn, ...target.aliases]
    .map(normalizeTitle)
    .filter(Boolean);

  for (const cand of candidates) {
    if (normGuess === cand) return true;
    const strippedCand = cand.replace(/^(the|a|an)/, '');
    const strippedGuess = normGuess.replace(/^(the|a|an)/, '');
    if (strippedCand.length >= 3 && strippedGuess === strippedCand) return true;
    if (cand.length >= 6 && normGuess.length >= 4 && cand.startsWith(normGuess)) return true;
    if (
      /^[a-z0-9]+$/.test(normGuess) &&
      /^[a-z0-9]+$/.test(cand) &&
      cand.length >= 6 &&
      Math.abs(cand.length - normGuess.length) <= 1 &&
      levenshtein(normGuess, cand) <= 1
    ) {
      return true;
    }
  }
  return false;
}

export function pickDistractorTitles(
  correct: Pick<MovieQuoteEntry, 'id' | 'titleZh' | 'category'>,
  count = 3
): string[] {
  const sameCategory = shuffleArray(
    ALL_MOVIES.filter(
      (m) => m.id !== correct.id && m.titleZh !== correct.titleZh && m.category === correct.category
    )
  );
  const others = shuffleArray(
    ALL_MOVIES.filter(
      (m) => m.id !== correct.id && m.titleZh !== correct.titleZh && m.category !== correct.category
    )
  );
  const unique = new Set<string>();
  for (const item of [...sameCategory.slice(0, 2), ...others]) {
    if (unique.size >= count) break;
    unique.add(item.titleZh);
  }
  return Array.from(unique);
}

export function createRandomRound(params: {
  category: MovieCategory;
  difficulty: Difficulty;
  answerMode: AnswerMode;
  languageMode: QuoteLanguageMode;
  excludeIds: string[];
}): ActiveRound {
  const { category, difficulty, answerMode, languageMode, excludeIds } = params;
  const pool =
    category === 'all' ? ALL_MOVIES : ALL_MOVIES.filter((m) => m.category === category);
  const unseen = pool.filter((m) => !excludeIds.includes(m.id));
  const activePool = unseen.length > 0 ? unseen : pool;
  const movie = activePool[Math.floor(Math.random() * activePool.length)];

  // In normal mode, shuffle subtly or keep progressive order (hardest -> most iconic)
  // Keeping progressive order gives a genuine Framed-style escalating reveal!
  const quotes = [...movie.quotes];
  const distractors = pickDistractorTitles(movie, 3);
  const options = shuffleArray([movie.titleZh, ...distractors]);

  return {
    roundId: `r_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    movie,
    quotes,
    difficulty,
    answerMode,
    languageMode,
    maxAttempts: 5,
    attempts: [],
    hintsUsed: [],
    options,
    isCustomHost: false,
    finished: false,
    won: false,
    scoreEarned: 0,
  };
}

export function createCustomRound(params: {
  movie: MovieQuoteEntry;
  selectedQuotes: QuoteLine[];
  difficulty: Difficulty;
  answerMode: AnswerMode;
  languageMode: QuoteLanguageMode;
}): ActiveRound {
  const { movie, selectedQuotes, difficulty, answerMode, languageMode } = params;
  const quotes = selectedQuotes.length > 0 ? selectedQuotes : movie.quotes;
  const distractors = pickDistractorTitles(movie, 3);

  return {
    roundId: `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    movie,
    quotes,
    difficulty,
    answerMode,
    languageMode,
    maxAttempts: 5,
    attempts: [],
    hintsUsed: [],
    options: shuffleArray([movie.titleZh, ...distractors]),
    isCustomHost: true,
    finished: false,
    won: false,
    scoreEarned: 0,
  };
}

export function getHintForLevel(movie: MovieQuoteEntry, level: 1 | 2 | 3 | 4): HintItem {
  const cleanZh = movie.titleZh.replace(/[\s·•:：。!！?？\-—()（）]/g, '');
  const maskHint =
    cleanZh.length > 1
      ? `${cleanZh[0]}${'○'.repeat(Math.min(cleanZh.length - 1, 8))}`
      : '○';

  switch (level) {
    case 1:
      return {
        level: 1,
        label: '年份与地区',
        text: `${movie.year > 0 ? `${movie.year} 年` : '年代未知'} · ${movie.country}`,
        penalty: 10,
      };
    case 2:
      return {
        level: 2,
        label: '类型与字数',
        text: `${movie.genres.join(' / ')} · 中文片名 ${cleanZh.length} 字（${maskHint}）`,
        penalty: 15,
      };
    case 3:
      return {
        level: 3,
        label: '导演信息',
        text: `导演：${movie.director}`,
        penalty: 20,
      };
    case 4:
      return {
        level: 4,
        label: '剧情线索',
        text: movie.clue,
        penalty: 25,
      };
  }
}

export function calculateScore(round: ActiveRound): number {
  if (!round.won) return 0;
  const baseByAttempt = [120, 100, 80, 60, 45];
  const base = baseByAttempt[Math.max(0, round.attempts.length - 1)] ?? 40;
  const difficultyBonus = round.difficulty === 'hard' ? 30 : 0;
  const modeMultiplier = round.answerMode === 'choice' ? 0.8 : 1;
  const hintPenalty = round.hintsUsed.reduce((sum, lvl) => {
    const costs: Record<number, number> = { 1: 10, 2: 15, 3: 20, 4: 25 };
    return sum + (costs[lvl] || 0);
  }, 0);
  return Math.max(15, Math.round((base + difficultyBonus) * modeMultiplier - hintPenalty));
}

// Deterministic character/word masking for Hard mode ("遮字解密")
export function maskChineseLine(text: string, revealRatio: number): string {
  if (revealRatio >= 1) return text;
  const chars = Array.from(text);
  const contentIndices: number[] = [];
  chars.forEach((ch, idx) => {
    if (/[\u4e00-\u9fa5A-Za-z0-9]/.test(ch)) {
      contentIndices.push(idx);
    }
  });
  if (contentIndices.length <= 4) return text;

  const hideCount = Math.floor(contentIndices.length * (1 - revealRatio));
  const toHide = new Set<number>();
  // Deterministic pseudo-random stride so text doesn't flicker between re-renders
  let seed = contentIndices.length * 17 + text.charCodeAt(0);
  for (let k = 0; k < contentIndices.length * 3 && toHide.size < hideCount; k++) {
    seed = (seed * 31 + 13) % 1000003;
    const pick = contentIndices[seed % contentIndices.length];
    toHide.add(pick);
  }

  return chars.map((ch, idx) => (toHide.has(idx) ? '□' : ch)).join('');
}

export function maskEnglishLine(text: string, revealRatio: number): string {
  if (revealRatio >= 1) return text;
  const tokens = text.split(/(\s+)/);
  const wordIndices: number[] = [];
  tokens.forEach((tok, idx) => {
    if (/[A-Za-z]{4,}/.test(tok)) {
      wordIndices.push(idx);
    }
  });
  if (wordIndices.length <= 2) return text;

  const hideCount = Math.floor(wordIndices.length * (1 - revealRatio));
  const toHide = new Set<number>();
  let seed = wordIndices.length * 23 + text.charCodeAt(0);
  for (let k = 0; k < wordIndices.length * 3 && toHide.size < hideCount; k++) {
    seed = (seed * 37 + 19) % 1000003;
    toHide.add(wordIndices[seed % wordIndices.length]);
  }

  return tokens
    .map((tok, idx) => {
      if (!toHide.has(idx)) return tok;
      return tok.replace(/[A-Za-z]/g, '_');
    })
    .join('');
}
