import { useMemo, useState } from 'react';
import { Check, Eye, EyeOff, Play, Plus, Search, Trash2 } from 'lucide-react';
import {
  ActiveRound,
  AnswerMode,
  CATEGORY_LABEL_MAP,
  Difficulty,
  LANGUAGE_OPTIONS,
  MovieQuoteEntry,
  QuoteLanguageMode,
  QuoteLine,
} from '../types';
import { ALL_MOVIES, TOTAL_MOVIE_COUNT, TOTAL_QUOTE_COUNT, createCustomRound } from '../data/quotes';

interface HostSearchViewProps {
  onLaunchCustomRound: (round: ActiveRound) => void;
}

export function HostSearchView({ onLaunchCustomRound }: HostSearchViewProps) {
  const [tab, setTab] = useState<'library' | 'manual'>('library');
  const [query, setQuery] = useState('');
  const [hideTitle, setHideTitle] = useState(false);
  const [selectedMovieId, setSelectedMovieId] = useState<string>(ALL_MOVIES[0].id);
  const [selectedQuoteIndices, setSelectedQuoteIndices] = useState<number[]>([0, 1, 2, 3]);
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [answerMode, setAnswerMode] = useState<AnswerMode>('input');
  const [languageMode, setLanguageMode] = useState<QuoteLanguageMode>('bilingual');

  // Manual custom quote builder state
  const [manualTitleZh, setManualTitleZh] = useState('');
  const [manualTitleEn, setManualTitleEn] = useState('');
  const [manualDirector, setManualDirector] = useState('');
  const [manualYear, setManualYear] = useState('');
  const [manualClue, setManualClue] = useState('');
  const [manualLines, setManualLines] = useState<Array<{ zh: string; en: string; speaker: string }>>([
    { zh: '', en: '', speaker: '' },
  ]);
  const [manualError, setManualError] = useState<string | null>(null);

  const filteredMovies = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_MOVIES.slice(0, 18);
    return ALL_MOVIES.filter(
      (m) =>
        m.titleZh.toLowerCase().includes(q) ||
        m.titleEn.toLowerCase().includes(q) ||
        m.director.toLowerCase().includes(q) ||
        m.aliases.some((a) => a.toLowerCase().includes(q)) ||
        m.quotes.some(
          (line) => line.zh.toLowerCase().includes(q) || line.en.toLowerCase().includes(q)
        )
    );
  }, [query]);

  const activeMovie = useMemo(
    () => ALL_MOVIES.find((m) => m.id === selectedMovieId) || ALL_MOVIES[0],
    [selectedMovieId]
  );

  const handleSelectMovie = (movie: MovieQuoteEntry) => {
    setSelectedMovieId(movie.id);
    setSelectedQuoteIndices(movie.quotes.map((_, idx) => idx));
  };

  const toggleQuoteIndex = (idx: number) => {
    setSelectedQuoteIndices((prev) => {
      if (prev.includes(idx)) {
        return prev.length > 1 ? prev.filter((i) => i !== idx) : prev;
      }
      return [...prev, idx];
    });
  };

  const handleLaunchFromLibrary = () => {
    const chosen: QuoteLine[] = selectedQuoteIndices
      .map((i) => activeMovie.quotes[i])
      .filter(Boolean);
    const round = createCustomRound({
      movie: activeMovie,
      selectedQuotes: chosen,
      difficulty,
      answerMode,
      languageMode,
    });
    onLaunchCustomRound(round);
  };

  const handleLaunchManual = (e: React.FormEvent) => {
    e.preventDefault();
    const titleZh = manualTitleZh.trim();
    const validQuotes: QuoteLine[] = manualLines
      .filter((l) => l.zh.trim() || l.en.trim())
      .map((l) => ({
        zh: l.zh.trim() || l.en.trim(),
        en: l.en.trim(),
        speaker: l.speaker.trim() || '影片角色',
        scene: '主持人自定义出题',
      }));

    if (!titleZh) {
      setManualError('请填写作为正确答案的电影片名。');
      return;
    }
    if (validQuotes.length === 0) {
      setManualError('请至少输入一条中文或英文电影台词。');
      return;
    }

    setManualError(null);
    const customMovie: MovieQuoteEntry = {
      id: `manual-${Date.now().toString(36)}`,
      titleZh,
      titleEn: manualTitleEn.trim() || titleZh,
      aliases: [titleZh, manualTitleEn.trim()].filter(Boolean),
      year: Number(manualYear) || 0,
      director: manualDirector.trim() || '自定义出题',
      country: '自定义',
      genres: ['电影'],
      category: 'classic',
      originalLang: validQuotes.every((q) => !/[\u4e00-\u9fa5]/.test(q.zh)) ? 'en' : 'zh',
      clue: manualClue.trim() || '由主持人现场录入的电影台词题目。',
      quotes: validQuotes,
    };

    const round = createCustomRound({
      movie: customMovie,
      selectedQuotes: validQuotes,
      difficulty,
      answerMode,
      languageMode: validQuotes.some((q) => q.en) ? languageMode : 'zh',
    });
    onLaunchCustomRound(round);
  };

  return (
    <main className="mx-auto max-w-[1200px] px-6 py-10 lg:py-14 space-y-9">
      <header className="flex flex-wrap items-end justify-between gap-6 pb-6 border-b border-white/10">
        <div className="max-w-2xl space-y-2.5">
          <p className="text-xs tracking-[0.16em] text-[#E5A93C] font-medium">
            Host & Audience Mode
          </p>
          <h1 className="font-display-serif text-3xl sm:text-4xl font-bold text-[#F5F2EB]">
            台词出题 · 主持人模式
          </h1>
          <p className="text-sm sm:text-[15px] leading-relaxed text-[#9B9890]">
            从内置 {TOTAL_MOVIE_COUNT} 部影片（{TOTAL_QUOTE_COUNT}{' '}
            条中英双语台词）中挑题，或手动录入任意电影台词，开启防剧透大屏互动。
          </p>
        </div>

        {/* Mode tabs */}
        <div className="inline-flex p-1 rounded-md bg-[#131317] border border-white/10 text-xs sm:text-sm">
          <button
            type="button"
            onClick={() => setTab('library')}
            className={`px-4 py-2 rounded font-medium transition-colors whitespace-nowrap ${
              tab === 'library' ? 'bg-[#F5F2EB] text-[#0B0B0D]' : 'text-[#9B9890] hover:text-[#F5F2EB]'
            }`}
          >
            台词库挑题
          </button>
          <button
            type="button"
            onClick={() => setTab('manual')}
            className={`px-4 py-2 rounded font-medium transition-colors whitespace-nowrap ${
              tab === 'manual' ? 'bg-[#F5F2EB] text-[#0B0B0D]' : 'text-[#9B9890] hover:text-[#F5F2EB]'
            }`}
          >
            手动录入台词
          </button>
        </div>
      </header>

      {tab === 'library' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Movie Search & Picker (5 cols) */}
          <section className="lg:col-span-5 space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#66635C]" />
                <input
                  type={hideTitle ? 'password' : 'text'}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="搜索片名、导演或台词关键词…"
                  maxLength={60}
                  className="w-full h-11 pl-10 pr-4 rounded-md bg-[#131317] border border-white/15 text-sm text-[#F5F2EB] placeholder:text-[#66635C] focus:border-[#E5A93C] focus:outline-none transition-colors"
                />
              </div>
              <button
                type="button"
                onClick={() => setHideTitle((v) => !v)}
                className="h-11 px-3.5 rounded-md bg-[#16161C] border border-white/12 text-xs text-[#C8C4BC] hover:text-[#F5F2EB] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                {hideTitle ? <EyeOff className="w-4 h-4 text-[#E5A93C]" /> : <Eye className="w-4 h-4" />}
                <span>{hideTitle ? '已隐藏' : '防剧透'}</span>
              </button>
            </div>

            <div className="divide-y divide-white/8 border-t border-b border-white/10 max-h-[500px] overflow-y-auto">
              {filteredMovies.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#9B9890]">
                  未找到匹配影片，试试切换到「手动录入台词」自己出一题。
                </p>
              ) : (
                filteredMovies.map((movie) => {
                  const selected = movie.id === activeMovie.id;
                  return (
                    <button
                      key={movie.id}
                      type="button"
                      onClick={() => handleSelectMovie(movie)}
                      className={`w-full px-3.5 py-3 text-left flex items-baseline justify-between gap-3 transition-colors ${
                        selected
                          ? 'bg-[#E5A93C]/14 text-[#F5F2EB]'
                          : 'hover:bg-white/4 text-[#D8D4CC]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {hideTitle ? `影片 #${movie.year}` : movie.titleZh}
                        </p>
                        <p className="text-xs text-[#9B9890] truncate mt-0.5">
                          {hideTitle
                            ? `${CATEGORY_LABEL_MAP[movie.category]} · ${movie.quotes.length} 条台词`
                            : `${movie.titleEn} · ${movie.director}`}
                        </p>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-[#66635C] shrink-0">
                        {movie.year}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
            {!query.trim() && (
              <p className="text-xs text-[#66635C]">
                当前显示前 18 部，输入关键词可检索全部 {TOTAL_MOVIE_COUNT} 部影片与台词。
              </p>
            )}
          </section>

          {/* Right: Quote Order & Round Settings (7 cols) */}
          <section className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display-serif text-2xl font-bold text-[#F5F2EB]">
                  {hideTitle ? '••••••••（片名已隐藏）' : activeMovie.titleZh}
                </h2>
                <p className="text-xs sm:text-sm text-[#9B9890]">
                  {hideTitle
                    ? '按点击顺序决定逐句解锁顺序'
                    : `${activeMovie.titleEn} · ${activeMovie.year} · ${activeMovie.director}`}
                </p>
              </div>

              <button
                type="button"
                onClick={handleLaunchFromLibrary}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#E5A93C] text-[#0B0B0D] text-sm font-semibold hover:bg-[#F0BC5A] transition-colors whitespace-nowrap min-h-[42px]"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>开始猜谜（已选 {selectedQuoteIndices.length} 句）</span>
              </button>
            </div>

            {/* Settings Row */}
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div className="inline-flex p-1 rounded-md bg-[#131317] border border-white/10">
                {LANGUAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLanguageMode(opt.id)}
                    className={`px-2.5 py-1.5 rounded transition-colors whitespace-nowrap ${
                      languageMode === opt.id ? 'bg-[#25252E] text-[#F5F2EB]' : 'text-[#9B9890]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="inline-flex p-1 rounded-md bg-[#131317] border border-white/10">
                <button
                  type="button"
                  onClick={() => setAnswerMode('input')}
                  className={`px-2.5 py-1.5 rounded transition-colors whitespace-nowrap ${
                    answerMode === 'input' ? 'bg-[#25252E] text-[#F5F2EB]' : 'text-[#9B9890]'
                  }`}
                >
                  自由输入
                </button>
                <button
                  type="button"
                  onClick={() => setAnswerMode('choice')}
                  className={`px-2.5 py-1.5 rounded transition-colors whitespace-nowrap ${
                    answerMode === 'choice' ? 'bg-[#25252E] text-[#F5F2EB]' : 'text-[#9B9890]'
                  }`}
                >
                  四选一
                </button>
              </div>
              <div className="inline-flex p-1 rounded-md bg-[#131317] border border-white/10">
                <button
                  type="button"
                  onClick={() => setDifficulty('normal')}
                  className={`px-2.5 py-1.5 rounded transition-colors whitespace-nowrap ${
                    difficulty === 'normal' ? 'bg-[#25252E] text-[#F5F2EB]' : 'text-[#9B9890]'
                  }`}
                >
                  完整
                </button>
                <button
                  type="button"
                  onClick={() => setDifficulty('hard')}
                  className={`px-2.5 py-1.5 rounded transition-colors whitespace-nowrap ${
                    difficulty === 'hard' ? 'bg-[#25252E] text-[#F5F2EB]' : 'text-[#9B9890]'
                  }`}
                >
                  遮字解密
                </button>
              </div>
            </div>

            {/* Selectable Quotes */}
            <div className="space-y-3">
              {activeMovie.quotes.map((q, idx) => {
                const order = selectedQuoteIndices.indexOf(idx);
                const active = order !== -1;
                return (
                  <button
                    key={`${activeMovie.id}-q-${idx}`}
                    type="button"
                    onClick={() => toggleQuoteIndex(idx)}
                    className={`w-full p-4 rounded-lg border text-left space-y-2 transition-colors ${
                      active
                        ? 'bg-[#15151B] border-[#E5A93C]/70'
                        : 'bg-[#101014] border-white/10 opacity-65 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#9B9890]">
                        {hideTitle ? '角色与场景已隐藏' : `${q.speaker} · ${q.scene}`}
                      </span>
                      {active ? (
                        <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#E5A93C] tabular-nums whitespace-nowrap">
                          <Check className="w-3.5 h-3.5" />
                          第 {order + 1} 句出场
                        </span>
                      ) : (
                        <span className="text-[#66635C] whitespace-nowrap">点击选用</span>
                      )}
                    </div>
                    <p className="font-display-serif text-base text-[#F5F2EB] leading-relaxed">
                      “{q.zh}”
                    </p>
                    {q.en && <p className="text-xs text-[#C8C4BC]/80 italic">{q.en}</p>}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      ) : (
        <form onSubmit={handleLaunchManual} className="max-w-3xl space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="m-title-zh" className="block text-xs text-[#9B9890]">
                电影中文片名（必填答案）
              </label>
              <input
                id="m-title-zh"
                type={hideTitle ? 'password' : 'text'}
                value={manualTitleZh}
                onChange={(e) => setManualTitleZh(e.target.value)}
                placeholder="例如：奥本海默"
                maxLength={60}
                className="w-full h-11 px-3.5 rounded-md bg-[#131317] border border-white/15 text-sm text-[#F5F2EB] placeholder:text-[#66635C] focus:border-[#E5A93C] focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="m-title-en" className="block text-xs text-[#9B9890]">
                英文原名 / 别名（选填）
              </label>
              <input
                id="m-title-en"
                type={hideTitle ? 'password' : 'text'}
                value={manualTitleEn}
                onChange={(e) => setManualTitleEn(e.target.value)}
                placeholder="例如：Oppenheimer"
                maxLength={80}
                className="w-full h-11 px-3.5 rounded-md bg-[#131317] border border-white/15 text-sm text-[#F5F2EB] placeholder:text-[#66635C] focus:border-[#E5A93C] focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="m-director" className="block text-xs text-[#9B9890]">
                导演（选填，用于提示）
              </label>
              <input
                id="m-director"
                type="text"
                value={manualDirector}
                onChange={(e) => setManualDirector(e.target.value)}
                placeholder="例如：克里斯托弗·诺兰"
                maxLength={40}
                className="w-full h-11 px-3.5 rounded-md bg-[#131317] border border-white/15 text-sm text-[#F5F2EB] placeholder:text-[#66635C] focus:border-[#E5A93C] focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="m-year" className="block text-xs text-[#9B9890]">
                上映年份（选填，用于提示）
              </label>
              <input
                id="m-year"
                type="number"
                min={1900}
                max={2035}
                value={manualYear}
                onChange={(e) => setManualYear(e.target.value)}
                placeholder="例如：2023"
                className="w-full h-11 px-3.5 rounded-md bg-[#131317] border border-white/15 text-sm text-[#F5F2EB] placeholder:text-[#66635C] focus:border-[#E5A93C] focus:outline-none font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="m-clue" className="block text-xs text-[#9B9890]">
              剧情线索（选填）
            </label>
            <input
              id="m-clue"
              type="text"
              value={manualClue}
              onChange={(e) => setManualClue(e.target.value)}
              placeholder="一句不含片名的简短提示…"
              maxLength={100}
              className="w-full h-11 px-3.5 rounded-md bg-[#131317] border border-white/15 text-sm text-[#F5F2EB] placeholder:text-[#66635C] focus:border-[#E5A93C] focus:outline-none"
            />
          </div>

          <div className="space-y-3 pt-2 border-t border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#F5F2EB]">
                台词列表（最多 4 句，按顺序逐句解锁）
              </span>
              {manualLines.length < 4 && (
                <button
                  type="button"
                  onClick={() =>
                    setManualLines((prev) => [...prev, { zh: '', en: '', speaker: '' }])
                  }
                  className="inline-flex items-center gap-1 text-xs text-[#E5A93C] hover:text-[#F0BC5A]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>添加一句</span>
                </button>
              )}
            </div>

            {manualLines.map((line, idx) => (
              <div
                key={`ml-${idx}`}
                className="p-4 rounded-lg bg-[#131317] border border-white/10 space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs text-[#9B9890]">
                  <span className="font-mono tabular-nums">第 {idx + 1} 句</span>
                  {manualLines.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setManualLines((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-[#9B9890] hover:text-red-300 inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>删除</span>
                    </button>
                  )}
                </div>
                <textarea
                  rows={2}
                  value={line.zh}
                  onChange={(e) => {
                    const val = e.target.value;
                    setManualLines((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, zh: val } : item))
                    );
                  }}
                  placeholder="中文台词（若只考英文可留空）"
                  maxLength={200}
                  className="w-full px-3 py-2 rounded-md bg-[#0E0E12] border border-white/10 text-sm text-[#F5F2EB] placeholder:text-[#66635C] focus:border-[#E5A93C] focus:outline-none resize-none"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={line.en}
                    onChange={(e) => {
                      const val = e.target.value;
                      setManualLines((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, en: val } : item))
                      );
                    }}
                    placeholder="英文台词（选填）"
                    maxLength={220}
                    className="sm:col-span-2 h-10 px-3 rounded-md bg-[#0E0E12] border border-white/10 text-xs sm:text-sm text-[#F5F2EB] placeholder:text-[#66635C] focus:border-[#E5A93C] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={line.speaker}
                    onChange={(e) => {
                      const val = e.target.value;
                      setManualLines((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, speaker: val } : item))
                      );
                    }}
                    placeholder="说话角色（选填）"
                    maxLength={30}
                    className="h-10 px-3 rounded-md bg-[#0E0E12] border border-white/10 text-xs sm:text-sm text-[#F5F2EB] placeholder:text-[#66635C] focus:border-[#E5A93C] focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>

          {manualError && (
            <p role="alert" className="text-sm text-red-300">
              {manualError}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#E5A93C] text-[#0B0B0D] text-sm font-semibold hover:bg-[#F0BC5A] transition-colors whitespace-nowrap min-h-[44px]"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>生成题目并开始猜谜</span>
            </button>
            <button
              type="button"
              onClick={() => setHideTitle((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs text-[#9B9890] hover:text-[#F5F2EB] py-2"
            >
              {hideTitle ? <EyeOff className="w-4 h-4 text-[#E5A93C]" /> : <Eye className="w-4 h-4" />}
              <span>{hideTitle ? '片名输入已隐藏' : '隐藏片名输入'}</span>
            </button>
          </div>
        </form>
      )}
    </main>
  );
}
