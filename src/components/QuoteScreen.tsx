import { useEffect, useState } from 'react';
import { Maximize2, Minimize2, Square, Volume2 } from 'lucide-react';
import {
  Difficulty,
  QuoteLanguageMode,
  QuoteLine,
  getBackdropForCategory,
} from '../types';
import { maskChineseLine, maskEnglishLine } from '../data/quotes';

interface QuoteScreenProps {
  quote: QuoteLine;
  quoteIndex: number;
  totalQuotes: number;
  category: string;
  originalLang: 'zh' | 'en' | 'ja' | 'ko' | 'it' | 'fr';
  languageMode: QuoteLanguageMode;
  difficulty: Difficulty;
  attemptsUsed: number;
  finished: boolean;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
}

export function QuoteScreen({
  quote,
  quoteIndex,
  totalQuotes,
  category,
  originalLang,
  languageMode,
  difficulty,
  attemptsUsed,
  finished,
  fullscreen,
  onToggleFullscreen,
}: QuoteScreenProps) {
  const [speaking, setSpeaking] = useState(false);

  // Stop speech synthesis on quote change or unmount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [quote.zh, quote.en]);

  // Progressive reveal ratio in Hard mode (55% -> 70% -> 84% -> 94% -> 100%)
  const revealRatio =
    finished || difficulty === 'normal'
      ? 1
      : [0.58, 0.72, 0.85, 0.94, 1][Math.min(4, attemptsUsed)] ?? 1;

  const showZh =
    languageMode === 'bilingual' ||
    languageMode === 'zh' ||
    (languageMode === 'original' && originalLang !== 'en');

  const showEn =
    Boolean(quote.en.trim()) &&
    (languageMode === 'bilingual' ||
      languageMode === 'en' ||
      (languageMode === 'original' && originalLang === 'en'));

  const displayZh = maskChineseLine(quote.zh, revealRatio);
  const displayEn = maskEnglishLine(quote.en, revealRatio);

  const backdropSrc = getBackdropForCategory(category);
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const handleToggleSpeak = () => {
    if (!canSpeak) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const speakEnglish =
      showEn && (!showZh || (languageMode === 'original' && originalLang === 'en'));
    const textToRead = speakEnglish ? quote.en : quote.zh;
    const utter = new SpeechSynthesisUtterance(textToRead);
    utter.lang = speakEnglish ? 'en-US' : 'zh-CN';
    utter.rate = speakEnglish ? 0.92 : 0.95;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  // Scale font size naturally for longer quotes so they always breathe inside the 16:9 screen
  const zhLen = quote.zh.length;
  const zhSizeClass = fullscreen
    ? zhLen > 45
      ? 'text-xl sm:text-3xl leading-relaxed'
      : 'text-2xl sm:text-4xl lg:text-[2.75rem] leading-[1.45]'
    : zhLen > 48
    ? 'text-lg sm:text-[1.4rem] leading-relaxed'
    : zhLen > 26
    ? 'text-xl sm:text-[1.65rem] leading-[1.5]'
    : 'text-2xl sm:text-[2rem] leading-[1.42]';

  const enSizeClass = !showZh
    ? fullscreen
      ? 'text-2xl sm:text-4xl leading-[1.45] font-display-serif text-[#F5F2EB]'
      : 'text-xl sm:text-[1.7rem] leading-[1.48] font-display-serif text-[#F5F2EB]'
    : fullscreen
    ? 'text-sm sm:text-lg leading-relaxed text-[#E5A93C]/90 italic'
    : 'text-xs sm:text-[15px] leading-relaxed text-[#E5A93C]/85 italic';

  const screenBox = (
    <div
      className={`relative w-full overflow-hidden bg-[#070709] border border-white/12 flex flex-col justify-between ${
        fullscreen
          ? 'max-w-[92vw] min-h-[58vh] max-h-[82vh] aspect-video rounded-md'
          : 'min-h-[300px] sm:aspect-video rounded-lg'
      }`}
    >
      {/* Dimmed atmospheric cinema still behind letterbox subtitles */}
      <img
        src={backdropSrc}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-22 scale-[1.02]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070709]/85 via-[#09090C]/78 to-[#070709]/92" />
      <div className="pointer-events-none absolute inset-0 cinema-vignette" />

      {/* Subtle top cinema letterbox bar */}
      <div className="relative z-10 flex items-center justify-between px-5 sm:px-8 pt-4 sm:pt-5 text-xs font-mono text-[#9B9890] tabular-nums">
        <span>
          REEL 0{quoteIndex + 1} / 0{totalQuotes}
        </span>
        <span>
          {finished
            ? `${quote.speaker} · ${quote.scene}`
            : difficulty === 'hard' && revealRatio < 1
            ? `遮字解密 · 已显示 ${Math.round(revealRatio * 100)}%`
            : '台词定格 · 角色已隐藏'}
        </span>
      </div>

      {/* Center focal quote typography */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 sm:px-12 lg:px-16 py-8 text-center">
        <span
          aria-hidden="true"
          className="font-display-serif text-4xl sm:text-5xl leading-none text-[#E5A93C]/45 select-none mb-2"
        >
          “
        </span>

        <blockquote className="max-w-3xl space-y-3.5">
          {showZh && (
            <p className={`font-display-serif font-semibold text-[#F5F2EB] tracking-wide ${zhSizeClass}`}>
              {displayZh}
            </p>
          )}
          {showEn && <p className={enSizeClass}>{displayEn}</p>}
        </blockquote>

        {/* Subtle divider line under quote */}
        <div className="mt-6 flex items-center gap-3 text-xs text-[#9B9890]">
          <span className="h-px w-6 bg-white/20" aria-hidden="true" />
          <span>{finished ? quote.speaker : '出自哪部电影？'}</span>
          <span className="h-px w-6 bg-white/20" aria-hidden="true" />
        </div>
      </div>

      {/* Bottom control strip */}
      <div className="relative z-10 flex items-center justify-between px-5 sm:px-8 pb-4 sm:pb-5">
        <span className="text-[11px] font-mono text-[#66635C] tabular-nums">
          {originalLang === 'zh'
            ? '原声：汉语'
            : originalLang === 'en'
            ? '原声：英语'
            : originalLang === 'ja'
            ? '原声：日语'
            : originalLang === 'ko'
            ? '原声：韩语'
            : '原声：外语'}
        </span>

        <div className="flex items-center gap-2">
          {canSpeak && (
            <button
              type="button"
              onClick={handleToggleSpeak}
              disabled={difficulty === 'hard' && !finished && revealRatio < 1}
              title={
                difficulty === 'hard' && !finished && revealRatio < 1
                  ? '硬核遮字模式下暂不提供朗读'
                  : speaking
                  ? '停止朗读'
                  : '朗读台词'
              }
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md bg-black/55 text-[#F5F2EB]/90 border border-white/15 hover:bg-black/80 hover:border-[#E5A93C]/60 text-xs transition-colors whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {speaking ? (
                <>
                  <Square className="w-3 h-3 fill-current text-[#E5A93C]" />
                  <span>停止</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>朗读</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={fullscreen ? '退出全屏投影' : '全屏投影字幕'}
            title={fullscreen ? '退出全屏 (Esc)' : '全屏投影'}
            className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-black/55 text-[#F5F2EB] border border-white/15 hover:bg-black/80 hover:border-[#E5A93C]/60 transition-colors"
          >
            {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );

  if (fullscreen) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="影院全屏台词投影"
        className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4 sm:p-8"
        onClick={(e) => {
          if (e.target === e.currentTarget) onToggleFullscreen();
        }}
      >
        {screenBox}
        <p className="mt-4 text-xs text-[#9B9890]">按 Esc 或点击空白处退出投影</p>
      </div>
    );
  }

  return screenBox;
}
