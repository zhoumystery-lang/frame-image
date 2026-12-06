import { useState } from 'react';
import { CheckCircle2, Eye, Trash2 } from 'lucide-react';
import { CATEGORY_LABEL_MAP, HistoryRecord, PlayerStats } from '../types';

interface HistoryViewProps {
  records: HistoryRecord[];
  stats: PlayerStats;
  onClearHistory: () => void;
  onStartRandom: () => void;
}

export function HistoryView({
  records,
  stats,
  onClearHistory,
  onStartRandom,
}: HistoryViewProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const accuracy =
    stats.gamesPlayed > 0 ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100) : 0;

  return (
    <main className="mx-auto max-w-[1200px] px-6 py-10 lg:py-14 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div className="space-y-2">
          <p className="text-xs tracking-[0.16em] text-[#E5A93C] font-medium">
            Screening Log
          </p>
          <h1 className="font-display-serif text-3xl sm:text-4xl font-bold text-[#F5F2EB]">
            历史记录与战绩
          </h1>
        </div>

        {records.length > 0 && (
          <div className="flex items-center gap-3">
            {confirmClear ? (
              <>
                <span className="text-xs text-[#9B9890]">确认清空所有记录与战绩？</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="px-3.5 py-1.5 rounded-md bg-red-500/90 text-white text-xs font-medium hover:bg-red-500 transition-colors whitespace-nowrap"
                >
                  确认清空
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-1.5 text-xs text-[#9B9890] hover:text-[#F5F2EB] whitespace-nowrap"
                >
                  取消
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 text-xs text-[#9B9890] hover:text-red-300 transition-colors whitespace-nowrap py-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>清空记录</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* 4-Column Stats Summary */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <p className="text-xs text-[#9B9890]">累计得分</p>
          <p className="mt-1.5 text-3xl font-mono font-semibold text-[#E5A93C] tabular-nums">
            {stats.totalScore}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#9B9890]">总场次 / 猜对</p>
          <p className="mt-1.5 text-3xl font-mono font-semibold text-[#F5F2EB] tabular-nums">
            {stats.gamesPlayed} / {stats.gamesWon}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#9B9890]">命中率</p>
          <p className="mt-1.5 text-3xl font-mono font-semibold text-[#F5F2EB] tabular-nums">
            {accuracy}%
          </p>
        </div>
        <div>
          <p className="text-xs text-[#9B9890]">最佳连胜</p>
          <p className="mt-1.5 text-3xl font-mono font-semibold text-[#F5F2EB] tabular-nums">
            {stats.bestStreak}
          </p>
        </div>
      </section>

      {/* Record List */}
      {records.length === 0 ? (
        <section className="py-16 border-t border-white/10 text-center space-y-4">
          <p className="text-base text-[#C8C4BC]">还没有猜谜记录</p>
          <p className="text-sm text-[#9B9890]">
            完成一局台词猜谜后，影片信息、经典台词与得分会自动保存在本地浏览器中。
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onStartRandom}
              className="px-6 py-2.5 rounded-md bg-[#E5A93C] text-[#0B0B0D] text-sm font-semibold hover:bg-[#F0BC5A] transition-colors whitespace-nowrap"
            >
              立即开始第一局
            </button>
          </div>
        </section>
      ) : (
        <section className="border-t border-white/10 divide-y divide-white/8">
          {records.map((rec) => {
            const dateText = new Date(rec.playedAt).toLocaleString('zh-CN', {
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
            });
            return (
              <article
                key={rec.id}
                className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={rec.thumb}
                    alt={`${rec.titleZh}分类缩略图`}
                    className="w-24 aspect-video rounded object-cover bg-[#131317] border border-white/10 shrink-0"
                  />
                  <div className="min-w-0 space-y-1">
                    <h2 className="text-base font-semibold text-[#F5F2EB] truncate">
                      <span>{rec.titleZh}</span>
                      <span className="text-xs font-normal text-[#9B9890] ml-2">
                        {rec.titleEn}
                      </span>
                    </h2>
                    {rec.sampleQuoteZh && (
                      <p className="text-xs text-[#C8C4BC] font-display-serif truncate max-w-xl">
                        “{rec.sampleQuoteZh}”
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#9B9890]">
                      {rec.year > 0 && <span className="font-mono tabular-nums">{rec.year}</span>}
                      {rec.year > 0 && <span aria-hidden="true">·</span>}
                      <span>{rec.director}</span>
                      <span aria-hidden="true">·</span>
                      <span>{CATEGORY_LABEL_MAP[rec.category] || '精选'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{rec.difficulty === 'hard' ? '遮字解密' : '完整台词'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{dateText}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center sm:justify-end gap-5 text-xs sm:text-sm shrink-0">
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    {rec.won ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-400">第 {rec.attemptsUsed} 次猜中</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4 text-[#9B9890]" />
                        <span className="text-[#9B9890]">已揭晓</span>
                      </>
                    )}
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-[#E5A93C] w-16 text-right">
                    +{rec.scoreEarned}
                  </span>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
