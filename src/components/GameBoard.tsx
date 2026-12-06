import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Lightbulb,
  Lock,
  Shuffle,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import {
  ActiveRound,
  CATEGORY_LABEL_MAP,
  HintItem,
  LANGUAGE_OPTIONS,
  PlayerStats,
  QuoteLanguageMode,
} from '../types';
import { ALL_MOVIES } from '../data/quotes';
import { QuoteScreen } from './QuoteScreen';

interface GameBoardProps {
  round: ActiveRound;
  hints: HintItem[];
  stats: PlayerStats;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onChangeLanguageMode: (mode: QuoteLanguageMode) => void;
  onSubmitGuess: (guess: string) => void;
  onUnlockHint: (level: 1 | 2 | 3 | 4) => void;
  onReveal: () => void;
  onNextRound: () => void;
  onBackToMenu: () => void;
  onQuoteSwitchSound: () => void;
}

const HINT_TIERS: Array<{ level: 1 | 2 | 3 | 4; label: string; penalty: number }> = [
  { level: 1, label: '年份与地区', penalty: 10 },
  { level: 2, label: '类型与字数', penalty: 15 },
  { level: 3, label: '导演信息', penalty: 20 },
  { level: 4, label: '剧情线索', penalty: 25 },
];

export function GameBoard({
  round,
  hints,
  stats,
  soundEnabled,
  onToggleSound,
  onChangeLanguageMode,
  onSubmitGuess,
  onUnlockHint,
  onReveal,
  onNextRound,
  onBackToMenu,
  onQuoteSwitchSound,
}: GameBoardProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const [fullscreen, setFullscreen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const unlockedCount = round.finished
    ? round.quotes.length
    : Math.min(round.quotes.length, round.attempts.length + 1);

  // Reset UI state when starting a new round
  useEffect(() => {
    setSelectedIdx(0);
    setInputValue('');
    setShowSuggestions(false);
    setHighlightIdx(-1);
  }, [round.roundId]);

  // Automatically jump to the newest unlocked quote after a wrong guess
  useEffect(() => {
    if (round.finished) return;
    if (round.attempts.length > 0) {
      const newest = Math.min(round.quotes.length - 1, unlockedCount - 1);
      setSelectedIdx(newest);
    }
  }, [round.attempts.length, round.finished, round.quotes.length, unlockedCount]);

  // Keyboard shortcuts: Esc exits fullscreen; 1-4 picks multiple-choice option
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && fullscreen) {
        setFullscreen(false);
        return;
      }
      if (round.finished || fullscreen) return;
      if (round.answerMode === 'choice') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        const num = Number(e.key);
        if (num >= 1 && num <= round.options.length) {
          const opt = round.options[num - 1];
          const alreadyTried = round.attempts.some((a) => a.guess === opt);
          if (!alreadyTried) onSubmitGuess(opt);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fullscreen, round, onSubmitGuess]);

  const suggestions = useMemo(() => {
    const q = inputValue.trim().toLowerCase();
    if (!q) return [];
    const tried = new Set(round.attempts.map((a) => a.guess.toLowerCase()));
    return ALL_MOVIES.filter(
      (m) =>
        !tried.has(m.titleZh.toLowerCase()) &&
        (m.titleZh.toLowerCase().includes(q) ||
          m.titleEn.toLowerCase().includes(q) ||
          m.aliases.some((a) => a.toLowerCase().includes(q)))
    ).slice(0, 6);
  }, [inputValue, round.attempts]);

  const activeQuote = round.quotes[selectedIdx] || round.quotes[0];
  const remainingAttempts = Math.max(0, round.maxAttempts - round.attempts.length);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (round.finished) return;
    if (showSuggestions && highlightIdx >= 0 && suggestions[highlightIdx]) {
      const picked = suggestions[highlightIdx].titleZh;
      setInputValue('');
      setShowSuggestions(false);
      onSubmitGuess(picked);
      return;
    }
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setInputValue('');
    setShowSuggestions(false);
    onSubmitGuess(trimmed);
  };

  const handleSelectQuote = (idx: number) => {
    if (!round.finished && idx >= unlockedCount) return;
    if (idx !== selectedIdx) {
      setSelectedIdx(idx);
      onQuoteSwitchSound();
    }
  };

  return (
    <main className="mx-auto max-w-[1200px] px-6 py-6 lg:py-8">
      {/* Unobtrusive Top HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#9B9890]">
          <button
            type="button"
            onClick={onBackToMenu}
            className="inline-flex items-center gap-1.5 text-[#C8C4BC] hover:text-[#F5F2EB] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回大厅</span>
          </button>
          <span aria-hidden="true" className="text-white/20">
            /
          </span>
          <span className="text-[#F5F2EB] font-medium whitespace-nowrap">
            {round.isCustomHost
              ? '主持人出题'
              : CATEGORY_LABEL_MAP[round.movie.category] || '影史精选'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="whitespace-nowrap">
            {round.difficulty === 'hard' ? '遮字解密' : '完整台词'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums whitespace-nowrap">
            <span>剩余机会 </span>
            <strong className="text-[#F5F2EB]">{remainingAttempts}</strong>
            <span>/{round.maxAttempts}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums whitespace-nowrap">
            <span>总分 </span>
            <strong className="text-[#E5A93C]">{stats.totalScore}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums whitespace-nowrap">
            <span>连胜 </span>
            <strong className="text-[#F5F2EB]">{stats.currentStreak}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Quick inline language switcher */}
          <div
            role="group"
            aria-label="切换字幕语言"
            className="inline-flex p-0.5 rounded-md bg-[#131317] border border-white/10 text-xs"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeLanguageMode(opt.id)}
                className={`px-2.5 py-1 rounded transition-colors whitespace-nowrap ${
                  round.languageMode === opt.id
                    ? 'bg-[#25252E] text-[#F5F2EB]'
                    : 'text-[#9B9890] hover:text-[#F5F2EB]'
                }`}
              >
                {opt.label === '中英双语'
                  ? '双语'
                  : opt.label === '仅中文'
                  ? '中文'
                  : opt.label === '仅英文'
                  ? '英文'
                  : '原声'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onNextRound}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#16161C] border border-white/10 text-xs text-[#C8C4BC] hover:text-[#F5F2EB] hover:border-white/25 transition-colors whitespace-nowrap min-h-[34px]"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>换一题</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? '关闭音效' : '开启音效'}
            title={soundEnabled ? '关闭音效' : '开启音效'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-[#16161C] border border-white/10 text-[#C8C4BC] hover:text-[#F5F2EB] hover:border-white/25 transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Widescreen Subtitle Screen + Quote Tabs + Answer Zone (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          <QuoteScreen
            quote={activeQuote}
            quoteIndex={selectedIdx}
            totalQuotes={round.quotes.length}
            category={round.movie.category}
            originalLang={round.movie.originalLang}
            languageMode={round.languageMode}
            difficulty={round.difficulty}
            attemptsUsed={round.attempts.length}
            finished={round.finished}
            fullscreen={fullscreen}
            onToggleFullscreen={() => setFullscreen((v) => !v)}
          />

          {/* Progressive Quote Selector Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="台词线索切换">
              {round.quotes.map((_, idx) => {
                const unlocked = round.finished || idx < unlockedCount;
                const active = idx === selectedIdx;
                return (
                  <button
                    key={`qtab-${idx}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    disabled={!unlocked}
                    onClick={() => handleSelectQuote(idx)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono tabular-nums transition-colors whitespace-nowrap min-h-[36px] ${
                      active
                        ? 'bg-[#E5A93C] text-[#0B0B0D] font-semibold'
                        : unlocked
                        ? 'bg-[#16161C] text-[#F5F2EB] hover:bg-[#22222B]'
                        : 'bg-[#111115] text-[#55524C] cursor-not-allowed'
                    }`}
                  >
                    {!unlocked && <Lock className="w-3 h-3" />}
                    <span>第 {idx + 1} 句</span>
                  </button>
                );
              })}
            </div>

            <div className="text-xs text-[#9B9890]">
              {!round.finished && round.quotes.length > unlockedCount
                ? '每次猜错自动解锁更经典的一句台词'
                : round.finished
                ? '已解锁全部台词，可点击切换回顾'
                : '本片全部台词已解锁'}
            </div>
          </div>

          {/* Active Answer Input OR Revealed Round Summary */}
          {!round.finished ? (
            <section aria-label="提交猜测" className="pt-2 space-y-4">
              {round.answerMode === 'input' ? (
                <form onSubmit={handleFormSubmit} className="relative">
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <input
                        ref={inputRef}
                        type="text"
                        value={inputValue}
                        onChange={(e) => {
                          setInputValue(e.target.value);
                          setShowSuggestions(true);
                          setHighlightIdx(-1);
                        }}
                        onFocus={() => setShowSuggestions(true)}
                        onBlur={() => setTimeout(() => setShowSuggestions(false), 160)}
                        onKeyDown={(e) => {
                          if (!showSuggestions || suggestions.length === 0) return;
                          if (e.key === 'ArrowDown') {
                            e.preventDefault();
                            setHighlightIdx((i) => (i + 1) % suggestions.length);
                          } else if (e.key === 'ArrowUp') {
                            e.preventDefault();
                            setHighlightIdx((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
                          } else if (e.key === 'Escape') {
                            setShowSuggestions(false);
                          }
                        }}
                        placeholder="输入电影中文名、英文原名或常见译名（例如：肖申克的救赎 / Interstellar）"
                        autoComplete="off"
                        maxLength={80}
                        className="w-full h-12 px-4 rounded-md bg-[#131317] border border-white/15 text-sm sm:text-base text-[#F5F2EB] placeholder:text-[#66635C] focus:border-[#E5A93C] focus:outline-none transition-colors"
                      />

                      {showSuggestions && suggestions.length > 0 && (
                        <ul
                          role="listbox"
                          className="absolute z-30 left-0 right-0 mt-1.5 py-1 rounded-md bg-[#191920] border border-white/15 shadow-2xl max-h-60 overflow-y-auto"
                        >
                          {suggestions.map((item, idx) => (
                            <li key={item.id}>
                              <button
                                type="button"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  setInputValue('');
                                  setShowSuggestions(false);
                                  onSubmitGuess(item.titleZh);
                                }}
                                className={`w-full px-4 py-2.5 text-left flex items-baseline justify-between gap-3 text-sm transition-colors ${
                                  idx === highlightIdx
                                    ? 'bg-[#E5A93C]/20 text-[#F5F2EB]'
                                    : 'text-[#E0DCD4] hover:bg-white/6'
                                }`}
                              >
                                <span className="font-medium truncate">{item.titleZh}</span>
                                <span className="text-xs text-[#9B9890] font-mono tabular-nums shrink-0">
                                  {item.titleEn} · {item.year}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={!inputValue.trim()}
                      className="h-12 px-6 rounded-md bg-[#E5A93C] text-[#0B0B0D] text-sm font-semibold hover:bg-[#F0BC5A] transition-colors whitespace-nowrap shrink-0 disabled:opacity-45"
                    >
                      <span>提交答案</span>
                    </button>

                    <button
                      type="button"
                      onClick={onReveal}
                      className="h-12 px-4 rounded-md bg-[#16161C] border border-white/10 text-xs sm:text-sm text-[#C8C4BC] hover:text-[#F5F2EB] hover:border-white/25 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>直接揭晓</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {round.options.map((opt, idx) => {
                      const triedWrong = round.attempts.some((a) => a.guess === opt && !a.correct);
                      return (
                        <button
                          key={`${opt}-${idx}`}
                          type="button"
                          disabled={triedWrong}
                          onClick={() => onSubmitGuess(opt)}
                          className={`min-h-[52px] px-4 py-3 rounded-md border text-left flex items-center justify-between gap-3 transition-colors ${
                            triedWrong
                              ? 'bg-[#1D1214] border-red-400/30 text-red-300/70 line-through cursor-not-allowed'
                              : 'bg-[#131317] border-white/12 text-[#F5F2EB] hover:border-[#E5A93C] hover:bg-[#1A1A21]'
                          }`}
                        >
                          <span className="text-sm font-medium">{opt}</span>
                          <span className="text-xs font-mono text-[#66635C] tabular-nums shrink-0">
                            {triedWrong ? '已排除' : `按 ${idx + 1}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={onReveal}
                      className="text-xs text-[#9B9890] hover:text-[#E5A93C] transition-colors py-1"
                    >
                      放弃本题并揭晓答案
                    </button>
                  </div>
                </div>
              )}
            </section>
          ) : (
            <section
              aria-label="本题揭晓结果"
              className="p-6 rounded-lg bg-[#131317] border border-white/12 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    {round.won ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-400">
                          答对了 · 第 {round.attempts.length} 次命中
                        </span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4 text-[#E5A93C]" />
                        <span className="text-[#E5A93C]">答案已揭晓</span>
                      </>
                    )}
                    <span aria-hidden="true" className="text-white/25">
                      ·
                    </span>
                    <span className="font-mono tabular-nums text-[#F5F2EB]">
                      本局 +{round.scoreEarned} 分
                    </span>
                  </div>
                  <h2 className="font-display-serif text-2xl sm:text-3xl font-bold text-[#F5F2EB]">
                    {round.movie.titleZh}
                  </h2>
                  <p className="text-sm text-[#9B9890]">
                    <span>{round.movie.titleEn}</span>
                    {round.movie.year > 0 && (
                      <>
                        <span aria-hidden="true" className="mx-2">
                          ·
                        </span>
                        <span className="font-mono tabular-nums">{round.movie.year}</span>
                      </>
                    )}
                    <span aria-hidden="true" className="mx-2">
                      ·
                    </span>
                    <span>{round.movie.country}</span>
                    <span aria-hidden="true" className="mx-2">
                      ·
                    </span>
                    <span>导演：{round.movie.director}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onNextRound}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#E5A93C] text-[#0B0B0D] text-sm font-semibold hover:bg-[#F0BC5A] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                >
                  <span>下一题</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm leading-relaxed text-[#D8D4CC] pt-4 border-t border-white/8">
                {round.movie.clue}
              </p>

              {/* Full Bilingual Quote Review for this film */}
              <div className="pt-4 border-t border-white/8 space-y-3">
                <p className="text-xs text-[#9B9890]">本片收录台词一览</p>
                <div className="divide-y divide-white/6">
                  {round.quotes.map((q, idx) => (
                    <div key={`rev-${idx}`} className="py-2.5 space-y-1">
                      <p className="text-sm text-[#F5F2EB]">
                        <span className="font-mono text-xs text-[#E5A93C] mr-2 tabular-nums">
                          0{idx + 1}
                        </span>
                        {q.zh}
                      </p>
                      {q.en && (
                        <p className="text-xs text-[#9B9890] italic pl-6">{q.en}</p>
                      )}
                      <p className="text-[11px] text-[#66635C] pl-6">
                        {q.speaker} · {q.scene}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Right Column: Attempt Log & 4-Tier Hints (4 cols) */}
        <aside className="lg:col-span-4 space-y-8">
          <section aria-label="猜测记录" className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-semibold text-[#F5F2EB]">猜测记录</h3>
              <span className="text-xs font-mono text-[#9B9890] tabular-nums">
                {round.attempts.length} / {round.maxAttempts}
              </span>
            </div>
            <ol className="space-y-2">
              {Array.from({ length: round.maxAttempts }).map((_, i) => {
                const attempt = round.attempts[i];
                if (!attempt) {
                  return (
                    <li
                      key={`empty-${i}`}
                      className="h-10 px-3.5 rounded-md border border-white/8 bg-[#101014] flex items-center justify-between text-xs text-[#5A5750]"
                    >
                      <span className="font-mono tabular-nums">0{i + 1}</span>
                      <span>待作答</span>
                    </li>
                  );
                }
                return (
                  <li
                    key={`try-${i}`}
                    className={`min-h-[40px] px-3.5 py-2 rounded-md border flex items-center justify-between gap-2 text-xs sm:text-sm ${
                      attempt.correct
                        ? 'bg-emerald-950/35 border-emerald-400/35 text-emerald-200'
                        : 'bg-red-950/25 border-red-400/25 text-red-200'
                    }`}
                  >
                    <span className="truncate font-medium">{attempt.guess}</span>
                    <span className="inline-flex items-center gap-1 text-xs shrink-0 whitespace-nowrap">
                      {attempt.correct ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>答对了</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5 text-red-400" />
                          <span>未命中</span>
                        </>
                      )}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>

          <section aria-label="渐进线索" className="space-y-3 pt-6 border-t border-white/10">
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-semibold text-[#F5F2EB]">无剧透线索</h3>
              <span className="text-xs text-[#9B9890]">按需解锁</span>
            </div>
            <div className="space-y-2.5">
              {HINT_TIERS.map((tier) => {
                const unlocked = hints.find((h) => h.level === tier.level);
                if (unlocked) {
                  return (
                    <div
                      key={`hint-open-${tier.level}`}
                      className="p-3.5 rounded-md bg-[#15151B] border border-[#E5A93C]/30 space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs text-[#E5A93C]">
                        <span>
                          {tier.level}. {tier.label}
                        </span>
                        <span className="font-mono tabular-nums">已解锁</span>
                      </div>
                      <p className="text-sm text-[#F5F2EB] leading-relaxed">{unlocked.text}</p>
                    </div>
                  );
                }
                return (
                  <button
                    key={`hint-btn-${tier.level}`}
                    type="button"
                    onClick={() => onUnlockHint(tier.level)}
                    className="w-full px-3.5 py-2.5 rounded-md bg-[#121216] border border-white/10 hover:border-[#E5A93C]/50 text-left flex items-center justify-between gap-2 transition-colors min-h-[42px]"
                  >
                    <span className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#D8D4CC]">
                      <Lightbulb className="w-3.5 h-3.5 text-[#E5A93C]" />
                      <span>查看{tier.label}</span>
                    </span>
                    <span className="text-xs font-mono text-[#9B9890] tabular-nums shrink-0">
                      -{tier.penalty} 分
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
