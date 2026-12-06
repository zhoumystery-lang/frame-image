import { ArrowRight } from 'lucide-react';
import { TOTAL_MOVIE_COUNT, TOTAL_QUOTE_COUNT } from '../data/quotes';

interface RulesViewProps {
  onStartRandom: () => void;
  onOpenHostSearch: () => void;
}

const CHAPTERS = [
  {
    num: '01.',
    title: '中英文双语离线台词库',
    body: `全站内置 ${TOTAL_MOVIE_COUNT} 部影史代表作、共 ${TOTAL_QUOTE_COUNT} 条经典对白，涵盖影史经典、科幻悬疑、华语佳片与动画奇幻四大分类。完全在浏览器本地运行，无需后端服务器，可直接部署在 GitHub Pages 上流畅访问。`,
  },
  {
    num: '02.',
    title: '五次机会与逐句解锁',
    body: '每部电影默认按「意境 → 对话 → 经典 → 标志名句」顺序准备 4 条台词。第 1 句立即可看；每猜错一次自动解锁下一句更易识别的台词，答题过程中也可以随时在已解锁的台词之间切换回顾，或点击「朗读」收听浏览器语音。',
  },
  {
    num: '03.',
    title: '四种字幕语言与遮字解密',
    body: '支持「中英双语」「仅中文」「仅英文」「原声混合」四种展示方式，随时可在局内一键切换。「遮字解密」难度会隐藏部分关键字符，随猜测次数逐步补全完整台词，并附带额外 +30 分奖励。',
  },
  {
    num: '04.',
    title: '主持人出题与大屏投影',
    body: '在「台词出题」页面，主持人可以按关键词检索内置台词库、开启「防剧透」隐藏片名并自选出场顺序，也可以手动录入任意电影台词现场出题。搭配「全屏投影」非常适合朋友聚会、课堂或直播互动。',
  },
];

export function RulesView({ onStartRandom, onOpenHostSearch }: RulesViewProps) {
  return (
    <main className="mx-auto max-w-[960px] px-6 py-10 lg:py-14 space-y-12">
      <header className="space-y-3 pb-8 border-b border-white/10">
        <p className="text-xs tracking-[0.16em] text-[#E5A93C] font-medium">
          How to Play
        </p>
        <h1 className="font-display-serif text-3xl sm:text-4xl font-bold text-[#F5F2EB]">
          玩法与计分说明
        </h1>
        <p className="text-sm sm:text-[15px] text-[#9B9890] leading-relaxed max-w-2xl">
          支持简体中文常用片名、英文原名及常见港台译名模糊匹配（忽略大小写与标点，英文长片名允许 1 个字母拼写误差）。
        </p>
      </header>

      <section className="divide-y divide-white/10">
        {CHAPTERS.map((ch) => (
          <div
            key={ch.num}
            className="py-7 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline"
          >
            <h2 className="md:col-span-5 text-base sm:text-lg font-semibold text-[#F5F2EB]">
              <span className="font-mono text-[#E5A93C] mr-2.5 tabular-nums">{ch.num}</span>
              <span>{ch.title}</span>
            </h2>
            <p className="md:col-span-7 text-sm sm:text-[15px] leading-relaxed text-[#9B9890]">
              {ch.body}
            </p>
          </div>
        ))}
      </section>

      <section className="space-y-4 pt-2">
        <h2 className="text-base font-semibold text-[#F5F2EB]">基础得分规则</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 border-t border-white/10 pt-5">
          {[
            { label: '第 1 次命中', pts: '120' },
            { label: '第 2 次命中', pts: '100' },
            { label: '第 3 次命中', pts: '80' },
            { label: '第 4 次命中', pts: '60' },
            { label: '第 5 次命中', pts: '45' },
          ].map((row) => (
            <div key={row.label} className="space-y-1">
              <p className="text-xs text-[#9B9890]">{row.label}</p>
              <p className="text-xl font-mono font-semibold text-[#F5F2EB] tabular-nums">
                {row.pts} <span className="text-xs font-normal text-[#9B9890]">分</span>
              </p>
            </div>
          ))}
        </div>
        <p className="text-xs text-[#9B9890]">
          「遮字解密」难度额外 +30 分；「四选一」模式按 80% 计分；每级提示扣除 10–25 分，猜中保底 15 分。
        </p>
      </section>

      <div className="flex flex-wrap items-center gap-5 pt-4">
        <button
          type="button"
          onClick={onStartRandom}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#E5A93C] text-[#0B0B0D] text-sm font-semibold hover:bg-[#F0BC5A] transition-colors whitespace-nowrap"
        >
          <span>开始随机猜词</span>
          <ArrowRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onOpenHostSearch}
          className="text-sm text-[#C8C4BC] hover:text-[#E5A93C] transition-colors whitespace-nowrap py-2"
        >
          前往主持人台词出题
        </button>
      </div>
    </main>
  );
}
