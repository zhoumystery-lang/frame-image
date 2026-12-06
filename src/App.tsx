import { useCallback, useEffect, useState } from 'react';
import {
  ActiveRound,
  AnswerMode,
  Difficulty,
  GameView,
  HintItem,
  HistoryRecord,
  MovieCategory,
  PlayerStats,
  QuoteLanguageMode,
  getBackdropForCategory,
} from './types';
import {
  calculateScore,
  createRandomRound,
  getHintForLevel,
  isGuessCorrect,
} from './data/quotes';
import { TitleMenu } from './components/TitleMenu';
import { GameBoard } from './components/GameBoard';
import { HostSearchView } from './components/HostSearchView';
import { HistoryView } from './components/HistoryView';
import { RulesView } from './components/RulesView';
import {
  playCorrectSound,
  playHintSound,
  playRevealSound,
  playShutterClick,
  playWrongSound,
} from './utils/sound';

const STATS_STORAGE_KEY = 'quote_quiz_stats_v1';
const HISTORY_STORAGE_KEY = 'quote_quiz_history_v1';
const SOUND_STORAGE_KEY = 'quote_quiz_sound_v1';

const DEFAULT_STATS: PlayerStats = {
  totalScore: 0,
  gamesPlayed: 0,
  gamesWon: 0,
  currentStreak: 0,
  bestStreak: 0,
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [view, setView] = useState<GameView>('TITLE_MENU');
  const [category, setCategory] = useState<MovieCategory>('all');
  const [languageMode, setLanguageMode] = useState<QuoteLanguageMode>('bilingual');
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [answerMode, setAnswerMode] = useState<AnswerMode>('input');

  const [round, setRound] = useState<ActiveRound | null>(null);
  const [hints, setHints] = useState<HintItem[]>([]);
  const [seenMovieIds, setSeenMovieIds] = useState<string[]>([]);

  const [stats, setStats] = useState<PlayerStats>(() =>
    loadJson<PlayerStats>(STATS_STORAGE_KEY, DEFAULT_STATS)
  );
  const [history, setHistory] = useState<HistoryRecord[]>(() =>
    loadJson<HistoryRecord[]>(HISTORY_STORAGE_KEY, [])
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    loadJson<boolean>(SOUND_STORAGE_KEY, true)
  );

  useEffect(() => {
    try {
      localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // ignore storage quota errors
    }
  }, [stats]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, JSON.stringify(soundEnabled));
    } catch {
      // ignore
    }
  }, [soundEnabled]);

  const recordFinishedRound = useCallback((finishedRound: ActiveRound) => {
    const m = finishedRound.movie;
    setSeenMovieIds((prev) => (prev.includes(m.id) ? prev : [...prev.slice(-55), m.id]));

    setHistory((prev) => {
      if (prev.some((r) => r.roundId === finishedRound.roundId)) return prev;
      const sample = finishedRound.quotes[finishedRound.quotes.length - 1] || finishedRound.quotes[0];
      const entry: HistoryRecord = {
        id: `${finishedRound.roundId}_${Date.now()}`,
        roundId: finishedRound.roundId,
        movieId: m.id,
        titleZh: m.titleZh,
        titleEn: m.titleEn,
        year: m.year,
        director: m.director,
        category: m.category,
        sampleQuoteZh: sample?.zh || '',
        won: finishedRound.won,
        attemptsUsed: finishedRound.attempts.length,
        maxAttempts: finishedRound.maxAttempts,
        scoreEarned: finishedRound.scoreEarned,
        difficulty: finishedRound.difficulty,
        answerMode: finishedRound.answerMode,
        playedAt: Date.now(),
        thumb: getBackdropForCategory(m.category),
      };
      return [entry, ...prev].slice(0, 80);
    });

    setStats((prev) => {
      const nextStreak = finishedRound.won ? prev.currentStreak + 1 : 0;
      return {
        totalScore: prev.totalScore + finishedRound.scoreEarned,
        gamesPlayed: prev.gamesPlayed + 1,
        gamesWon: prev.gamesWon + (finishedRound.won ? 1 : 0),
        currentStreak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
      };
    });
  }, []);

  const startRandomRound = useCallback(() => {
    const next = createRandomRound({
      category,
      difficulty,
      answerMode,
      languageMode,
      excludeIds: seenMovieIds,
    });
    setRound(next);
    setHints([]);
    setView('PLAYING');
    playShutterClick(soundEnabled);
  }, [category, difficulty, answerMode, languageMode, seenMovieIds, soundEnabled]);

  const handleSubmitGuess = useCallback(
    (guess: string) => {
      if (!round || round.finished) return;
      const clean = guess.trim();
      if (!clean) return;

      const correct = isGuessCorrect(clean, round.movie);
      const nextAttempts = [...round.attempts, { guess: clean, correct }];
      const finished = correct || nextAttempts.length >= round.maxAttempts;
      const updated: ActiveRound = {
        ...round,
        attempts: nextAttempts,
        finished,
        won: correct,
        scoreEarned: 0,
      };
      updated.scoreEarned = calculateScore(updated);
      setRound(updated);

      if (correct) {
        playCorrectSound(soundEnabled);
        recordFinishedRound(updated);
      } else if (finished) {
        playRevealSound(soundEnabled);
        recordFinishedRound(updated);
      } else {
        playWrongSound(soundEnabled);
      }
    },
    [round, soundEnabled, recordFinishedRound]
  );

  const handleUnlockHint = useCallback(
    (level: 1 | 2 | 3 | 4) => {
      if (!round) return;
      const hint = getHintForLevel(round.movie, level);
      setHints((prev) => (prev.some((h) => h.level === level) ? prev : [...prev, hint]));
      if (!round.finished && !round.hintsUsed.includes(level)) {
        setRound((prev) =>
          prev ? { ...prev, hintsUsed: [...prev.hintsUsed, level] } : prev
        );
      }
      playHintSound(soundEnabled);
    },
    [round, soundEnabled]
  );

  const handleReveal = useCallback(() => {
    if (!round || round.finished) return;
    const updated: ActiveRound = {
      ...round,
      finished: true,
      won: false,
      scoreEarned: 0,
    };
    setRound(updated);
    playRevealSound(soundEnabled);
    recordFinishedRound(updated);
  }, [round, soundEnabled, recordFinishedRound]);

  const handleChangeRoundLanguage = useCallback((mode: QuoteLanguageMode) => {
    setLanguageMode(mode);
    setRound((prev) => (prev ? { ...prev, languageMode: mode } : prev));
  }, []);

  const handleLaunchCustomRound = useCallback(
    (customRound: ActiveRound) => {
      setHints([]);
      setRound(customRound);
      setView('PLAYING');
      playShutterClick(soundEnabled);
    },
    [soundEnabled]
  );

  const handleClearHistory = useCallback(() => {
    setHistory([]);
    setStats(DEFAULT_STATS);
    setSeenMovieIds([]);
  }, []);

  const navItems: Array<{ id: GameView; label: string }> = [
    { id: 'TITLE_MENU', label: '开始猜词' },
    { id: 'HOST_SEARCH', label: '台词出题' },
    { id: 'HISTORY', label: '历史记录' },
    { id: 'RULES', label: '玩法说明' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0B0D] text-[#F5F2EB]">
      {/* Strict 1-row, 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-16 bg-[#0B0B0D]/92 backdrop-blur-md border-b border-white/10">
        <div className="mx-auto max-w-[1200px] h-full px-6 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setView('TITLE_MENU')}
            className="font-display-serif text-xl font-bold tracking-wider text-[#F5F2EB] hover:text-[#E5A93C] transition-colors whitespace-nowrap shrink-0"
          >
            帧影
          </button>

          <nav
            aria-label="主导航"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active =
                view === item.id || (view === 'PLAYING' && item.id === 'TITLE_MENU');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 underline-offset-8 ${
                    active
                      ? 'text-[#F5F2EB] underline decoration-[#E5A93C] decoration-2'
                      : 'text-[#9B9890] hover:text-[#F5F2EB] hover:underline hover:decoration-white/30'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={startRandomRound}
              className="px-4 py-2 rounded-md bg-[#E5A93C] text-[#0B0B0D] text-xs sm:text-sm font-semibold hover:bg-[#F0BC5A] transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
            >
              <span>随机开局</span>
            </button>
          </div>
        </div>
      </header>

      {/* Compact inline mobile nav (non-sticky) */}
      <nav
        aria-label="移动端导航"
        className="md:hidden border-b border-white/8 px-6 py-2.5 flex items-center gap-5 overflow-x-auto text-xs font-medium"
      >
        {navItems.map((item) => {
          const active =
            view === item.id || (view === 'PLAYING' && item.id === 'TITLE_MENU');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`whitespace-nowrap shrink-0 py-1 ${
                active ? 'text-[#E5A93C]' : 'text-[#9B9890]'
              }`}
            >
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Active View */}
      <div className="flex-1">
        {view === 'TITLE_MENU' && (
          <TitleMenu
            category={category}
            onCategoryChange={setCategory}
            languageMode={languageMode}
            onLanguageModeChange={setLanguageMode}
            difficulty={difficulty}
            onDifficultyChange={setDifficulty}
            answerMode={answerMode}
            onAnswerModeChange={setAnswerMode}
            stats={stats}
            onStartRandom={startRandomRound}
            onOpenHostSearch={() => setView('HOST_SEARCH')}
          />
        )}

        {view === 'PLAYING' && round && (
          <GameBoard
            round={round}
            hints={hints}
            stats={stats}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled((v) => !v)}
            onChangeLanguageMode={handleChangeRoundLanguage}
            onSubmitGuess={handleSubmitGuess}
            onUnlockHint={handleUnlockHint}
            onReveal={handleReveal}
            onNextRound={startRandomRound}
            onBackToMenu={() => setView('TITLE_MENU')}
            onQuoteSwitchSound={() => playShutterClick(soundEnabled)}
          />
        )}

        {view === 'HOST_SEARCH' && (
          <HostSearchView onLaunchCustomRound={handleLaunchCustomRound} />
        )}

        {view === 'HISTORY' && (
          <HistoryView
            records={history}
            stats={stats}
            onClearHistory={handleClearHistory}
            onStartRandom={startRandomRound}
          />
        )}

        {view === 'RULES' && (
          <RulesView
            onStartRandom={startRandomRound}
            onOpenHostSearch={() => setView('HOST_SEARCH')}
          />
        )}
      </div>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-white/8 mt-auto">
        <div className="mx-auto max-w-[1200px] px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#66635C]">
          <span>帧影 · 电影台词猜谜</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setView('HOST_SEARCH')}
              className="hover:text-[#C8C4BC] transition-colors whitespace-nowrap"
            >
              台词出题
            </button>
            <button
              type="button"
              onClick={() => setView('RULES')}
              className="hover:text-[#C8C4BC] transition-colors whitespace-nowrap"
            >
              玩法说明
            </button>
            <span>纯静态运行 · 台词版权归原影片所有</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
