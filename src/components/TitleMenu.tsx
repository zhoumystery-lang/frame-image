import { ArrowRight, BookOpen } from 'lucide-react';
import {
  AnswerMode,
  CATEGORY_OPTIONS,
  Difficulty,
  LANGUAGE_OPTIONS,
  LOCAL_ASSETS,
  MovieCategory,
  PlayerStats,
  QuoteLanguageMode,
} from '../types';
import { TOTAL_MOVIE_COUNT, TOTAL_QUOTE_COUNT } from '../data/quotes';

interface TitleMenuProps {
  category: MovieCategory;
  onCategoryChange: (c: MovieCategory) => void;
  languageMode: QuoteLanguageMode;
  onLanguageModeChange: (l: QuoteLanguageMode) => void;
  difficulty: Difficulty;
  onDifficultyChange: (d: Difficulty) => void;
  answerMode: AnswerMode;
  onAnswerModeChange: (m: AnswerMode) => void;
  stats: PlayerStats;
  onStartRandom: () => void;
  onOpenHostSearch: () => void;
}

const SHOWCASE_CARDS = [
  {
    src: LOCAL_ASSETS.rain,
    label: '华语佳片',
    sample: '“如果，我多一张船票……”',
    category: 'chinese' as MovieCategory,
  },
  {
    src: LOCAL_ASSETS.space,
    label: '科幻悬疑',
    sample: '“Do not go gentle into that good night.”',
    category: 'scifi' as MovieCategory,
  },
  {
    src: LOCAL_ASSETS.train,
    label: '动画奇幻',
    sample: '“一定要记住自己的名字。”',
    category: 'animation' as MovieCategory,
  },
  {
    src: LOCAL_ASSETS.hotel,
    label: '影史经典',
    sample: '“Hope is a good thing…”',
    category: 'classic' as MovieCategory,
  },
];

export function TitleMenu({
  category,
  onCategoryChange,
  languageMode,
  onLanguageModeChange,
  difficulty,
  onDifficultyChange,
  answerMode,
  onAnswerModeChange,
  stats,
  onStartRandom,
  onOpenHostSearch,
}: TitleMenuProps) {
  const accuracy =
    stats.gamesPlayed > 0 ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100) : 0;

  return (
    <main className="relative">
      {/* Atmospheric 35mm cinema hero backdrop behind top fold */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[560px] overflow-hidden">
        <img
          src={LOCAL_ASSETS.hero}
          alt=""
          className="w-full h-full object-cover object-center opacity-28"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B0B0D]/55 via-[#0B0B0D]/80 to-[#0B0B0D]" />
      </div>

      <div className="relative mx-auto max-w-[1200px] px-6 pt-12 pb-16 lg:pt-16 lg:pb-24">
        {/* 2-Column Balanced Hero Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Heading + Setup Controls + Single Primary CTA */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="text-xs tracking-[0.18em] text-[#E5A93C] font-medium">
                Line by Line · 中英文电影台词猜谜
              </p>
              <h1 className="font-display-serif text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.16] font-bold text-[#F5F2EB]">
                一句台词，猜出那部电影
              </h1>
              <p className="text-[15px] leading-relaxed text-[#9B9890] max-w-xl">
                内置 {TOTAL_MOVIE_COUNT} 部影史名作与 {TOTAL_QUOTE_COUNT}{' '}
                条经典中英文双语台词，无需联网即可瞬间开局。每题逐句解锁四条对白，搭配四重无剧透线索、语音朗读与主持人自由出题模式。
              </p>
            </div>

            {/* Clean Setup Controls */}
            <div className="space-y-5 pt-2 border-t border-white/10">
              {/* Category Selector */}
              <div className="space-y-2">
                <span className="block text-xs text-[#9B9890]">题库分类</span>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORY_OPTIONS.map((opt) => {
                    const active = category === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onCategoryChange(opt.id)}
                        className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
                          active
                            ? 'bg-[#F5F2EB] text-[#0B0B0D]'
                            : 'bg-[#15151A] text-[#C8C4BC] hover:bg-[#1E1E26] hover:text-[#F5F2EB]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Language Mode Selector */}
              <div className="space-y-2">
                <span className="block text-xs text-[#9B9890]">字幕语言</span>
                <div className="grid grid-cols-4 gap-1 p-1 rounded-md bg-[#131317] border border-white/8">
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onLanguageModeChange(opt.id)}
                      className={`py-2 px-2 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                        languageMode === opt.id
                          ? 'bg-[#23232B] text-[#F5F2EB]'
                          : 'text-[#9B9890] hover:text-[#F5F2EB]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Answer Mode & Difficulty */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <span className="block text-xs text-[#9B9890]">答题方式</span>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-[#131317] border border-white/8">
                    <button
                      type="button"
                      onClick={() => onAnswerModeChange('input')}
                      className={`py-2 px-3 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                        answerMode === 'input'
                          ? 'bg-[#23232B] text-[#F5F2EB]'
                          : 'text-[#9B9890] hover:text-[#F5F2EB]'
                      }`}
                    >
                      自由输入
                    </button>
                    <button
                      type="button"
                      onClick={() => onAnswerModeChange('choice')}
                      className={`py-2 px-3 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                        answerMode === 'choice'
                          ? 'bg-[#23232B] text-[#F5F2EB]'
                          : 'text-[#9B9890] hover:text-[#F5F2EB]'
                      }`}
                    >
                      四选一快猜
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="block text-xs text-[#9B9890]">台词难度</span>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-[#131317] border border-white/8">
                    <button
                      type="button"
                      onClick={() => onDifficultyChange('normal')}
                      className={`py-2 px-3 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                        difficulty === 'normal'
                          ? 'bg-[#23232B] text-[#F5F2EB]'
                          : 'text-[#9B9890] hover:text-[#F5F2EB]'
                      }`}
                    >
                      完整台词
                    </button>
                    <button
                      type="button"
                      onClick={() => onDifficultyChange('hard')}
                      className={`py-2 px-3 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                        difficulty === 'hard'
                          ? 'bg-[#23232B] text-[#F5F2EB]'
                          : 'text-[#9B9890] hover:text-[#F5F2EB]'
                      }`}
                    >
                      遮字解密
                    </button>
                  </div>
                </div>
              </div>

              {/* Action row */}
              <div className="flex flex-wrap items-center gap-5 pt-2">
                <button
                  type="button"
                  onClick={onStartRandom}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-md bg-[#E5A93C] text-[#0B0B0D] text-sm font-semibold hover:bg-[#F0BC5A] transition-colors whitespace-nowrap shrink-0 min-h-[46px]"
                >
                  <span>开始随机猜词</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onOpenHostSearch}
                  className="inline-flex items-center gap-2 py-2 text-sm text-[#C8C4BC] hover:text-[#E5A93C] transition-colors whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>主持人台词出题</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Curated 2x2 Widescreen Screening Reel */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 h-full">
              {SHOWCASE_CARDS.map((item) => {
                const isSelected = category === item.category;
                return (
                  <button
                    key={item.category}
                    type="button"
                    onClick={() => onCategoryChange(item.category)}
                    className={`group relative overflow-hidden rounded-lg bg-[#131317] border text-left transition-colors aspect-video sm:aspect-auto sm:min-h-[190px] ${
                      isSelected
                        ? 'border-[#E5A93C]'
                        : 'border-white/10 hover:border-white/25'
                    }`}
                  >
                    <img
                      src={item.src}
                      alt={`${item.label}示例画面`}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/35 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#F5F2EB]">{item.label}</p>
                        {isSelected && (
                          <span className="text-xs font-medium text-[#E5A93C] whitespace-nowrap">
                            已选
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#D8D4CC]/90 font-display-serif line-clamp-1">
                        {item.sample}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#66635C] flex items-center justify-between gap-4">
              <span>点击任意分类画面即可切换题库</span>
              <span className="font-mono tabular-nums">
                {TOTAL_MOVIE_COUNT} 部影片 · {TOTAL_QUOTE_COUNT} 条双语台词
              </span>
            </p>
          </div>
        </section>

        {/* Full-Width 4-Column KPI Strip below hero split */}
        <section
          aria-label="玩家战绩概览"
          className="mt-14 pt-8 border-t border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-8"
        >
          <div>
            <p className="text-xs text-[#9B9890]">累计得分</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-mono font-semibold text-[#F5F2EB] tabular-nums">
              {stats.totalScore}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9B9890]">当前连胜</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-mono font-semibold text-[#E5A93C] tabular-nums">
              {stats.currentStreak}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9B9890]">最佳连胜</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-mono font-semibold text-[#F5F2EB] tabular-nums">
              {stats.bestStreak}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9B9890]">猜对场次 / 正确率</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-mono font-semibold text-[#F5F2EB] tabular-nums">
              {stats.gamesWon}
              <span className="text-sm font-normal text-[#9B9890] ml-2">
                {stats.gamesPlayed > 0 ? `${accuracy}%` : '暂无记录'}
              </span>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
