import { useMemo, useState } from 'react';
import { ArrowUpRight, CalendarDays } from 'lucide-react';
import { formatDate } from '../lib/blog';
import { useBlog } from '../lib/blogStore';
import {
  buildActivityHeatmap,
  buildCategoryWordStats,
  getCategoryTheme,
  type HeatmapCell,
} from '../lib/enhancements';
import { SpotlightCard } from './SpotlightCard';

interface ArchivesViewProps {
  dark: boolean;
  onOpenPost: (slug: string) => void;
}

const HEATMAP_LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-slate-200/80 dark:bg-[#11192E]',
  1: 'bg-[#007C91]/35 dark:bg-[#00F0FF]/30',
  2: 'bg-[#007C91]/65 dark:bg-[#00F0FF]/55',
  3: 'bg-[#007C91] dark:bg-[#00F0FF]',
  4: 'bg-[#C91865] dark:bg-[#FCEE0A]',
};

const MONTH_LABELS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

export function ArchivesView({ dark, onOpenPost }: ArchivesViewProps) {
  const { posts, archiveGroups, totalWordCount } = useBlog();
  const [selectedYear, setSelectedYear] = useState<number | undefined>(undefined);
  const [selectedCell, setSelectedCell] = useState<HeatmapCell | null>(null);

  const heatmap = useMemo(
    () => buildActivityHeatmap(posts, selectedYear),
    [posts, selectedYear],
  );

  const categoryStats = useMemo(() => buildCategoryWordStats(posts), [posts]);

  return (
    <div className="space-y-12">
      <header className="space-y-3 border-b border-slate-300/80 pb-8 dark:border-[#1B2742]">
        <p className="font-mono text-sm font-medium text-[#007C91] dark:text-[#00F0FF]">
          时间轴归档与创作洞察
        </p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-50">
          全部 {posts.length} 篇文章
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          按时间轴沉淀的全部技术记录与学习笔记，累计 {(totalWordCount / 1000).toFixed(1)}k 字。
        </p>
      </header>

      {/* Annual Writing Heatmap + Category Word Share */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <SpotlightCard className="p-5 sm:p-6 lg:col-span-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-[#007C91] dark:text-[#00F0FF]" />
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-slate-50">
                  {heatmap.year} 年度创作热力图
                </h2>
              </div>
              <p className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                全年共发布 {heatmap.totalPostsInYear} 篇 · 活跃 {heatmap.activeDays} 天
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="选择年份">
              {heatmap.availableYears.map((yr) => {
                const active = yr === heatmap.year;
                return (
                  <button
                    key={yr}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setSelectedYear(yr);
                      setSelectedCell(null);
                    }}
                    className={`h-8 px-3 font-mono text-xs font-semibold tabular-nums transition-colors ${
                      active
                        ? 'cyber-chamfer bg-[#090D16] text-white dark:bg-[#00F0FF] dark:text-[#05070D]'
                        : 'rounded-md border border-slate-300/80 bg-white text-slate-600 hover:border-[#007C91] hover:text-[#007C91] dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-400 dark:hover:border-[#00F0FF] dark:hover:text-[#00F0FF]'
                    }`}
                  >
                    {yr}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="cyber-code-scroll overflow-x-auto pb-2">
            <div className="min-w-[600px] space-y-1.5">
              <div className="grid grid-cols-12 text-[10px] font-mono text-slate-400 dark:text-slate-500">
                {MONTH_LABELS.map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </div>
              <div
                className="grid gap-[3px]"
                style={{
                  gridTemplateColumns: `repeat(${heatmap.weeks.length}, minmax(0, 1fr))`,
                }}
              >
                {heatmap.weeks.map((week, wIdx) => (
                  <div key={wIdx} className="grid grid-rows-7 gap-[3px]">
                    {week.map((cell, dIdx) => {
                      if (!cell) {
                        return <span key={`empty-${wIdx}-${dIdx}`} className="aspect-square w-full" />;
                      }
                      const isSelected = selectedCell?.date === cell.date;
                      return (
                        <button
                          key={cell.date}
                          type="button"
                          onClick={() => setSelectedCell(cell)}
                          title={`${cell.date}：${cell.count} 篇文章`}
                          aria-label={`${cell.date} 发布 ${cell.count} 篇文章`}
                          className={`aspect-square w-full rounded-[2px] transition-transform hover:scale-125 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#00F0FF] ${
                            HEATMAP_LEVEL_CLASSES[cell.level]
                          } ${isSelected ? 'ring-2 ring-[#C91865] dark:ring-[#FF2A85]' : ''}`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-3 text-xs dark:border-[#1B2742]">
            {selectedCell ? (
              <div className="flex flex-wrap items-center gap-2 text-slate-600 dark:text-slate-300">
                <span className="font-mono text-[#007C91] dark:text-[#00F0FF]">
                  {selectedCell.date}
                </span>
                {selectedCell.posts.length === 0 ? (
                  <span>当日无发文记录</span>
                ) : (
                  selectedCell.posts.map((p) => (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() => onOpenPost(p.slug)}
                      className="inline-flex items-center gap-1 rounded bg-[#007C91]/10 px-2 py-0.5 font-medium text-[#007C91] hover:underline dark:bg-[#00F0FF]/12 dark:text-[#00F0FF]"
                    >
                      <span>{p.title}</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  ))
                )}
              </div>
            ) : (
              <span className="text-slate-500 dark:text-slate-400">
                点击任意色块查看当日发布的文章
              </span>
            )}

            <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
              <span>少</span>
              {([0, 1, 2, 3, 4] as const).map((lvl) => (
                <span
                  key={lvl}
                  className={`inline-block h-2.5 w-2.5 rounded-[2px] ${HEATMAP_LEVEL_CLASSES[lvl]}`}
                />
              ))}
              <span>多</span>
            </div>
          </div>
        </SpotlightCard>

        {/* Category Word Share */}
        <SpotlightCard className="p-5 sm:p-6 lg:col-span-4 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-slate-950 dark:text-slate-50">
              专栏字数分布
            </h2>
            <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
              按主专栏统计知识沉淀占比
            </p>
          </div>

          <div className="space-y-3.5">
            {categoryStats.slice(0, 6).map((stat) => {
              const color = dark ? stat.theme.darkAccent : stat.theme.accent;
              return (
                <div key={stat.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200 truncate">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <span className="truncate">{stat.name}</span>
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      {(stat.wordCount / 1000).toFixed(1)}k · {stat.percentage}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-[#11192E]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(4, stat.percentage)}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </SpotlightCard>
      </section>

      {/* Chronological Timeline */}
      <div className="space-y-12">
        {archiveGroups.map((group) => (
          <section key={group.key} className="space-y-4">
            <div className="flex items-baseline justify-between border-b border-slate-300/75 pb-3 dark:border-[#1B2742]">
              <h2 className="font-display text-xl font-bold text-slate-950 dark:text-[#00F0FF]">
                {group.label}
              </h2>
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {group.posts.length} 篇
              </span>
            </div>

            <ul className="divide-y divide-slate-300/65 dark:divide-[#1B2742]/80">
              {group.posts.map((post) => {
                const theme = getCategoryTheme(post.categories[0]);
                const accent = dark ? theme.darkAccent : theme.accent;
                return (
                  <li key={post.slug}>
                    <button
                      type="button"
                      onClick={() => onOpenPost(post.slug)}
                      className="group flex w-full flex-col gap-1.5 py-4 text-left transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                    >
                      <div className="flex items-baseline gap-3 sm:gap-4 min-w-0">
                        <span className="font-mono text-xs tabular-nums text-slate-500 shrink-0 dark:text-slate-500">
                          {formatDate(post.date).slice(5)}
                        </span>
                        <span className="font-display text-sm font-semibold text-slate-900 transition-colors group-hover:text-[#007C91] line-clamp-2 sm:truncate sm:text-base dark:text-slate-100 dark:group-hover:text-[#00F0FF]">
                          {post.title}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pl-12 text-xs text-slate-500 sm:pl-0 shrink-0 dark:text-slate-400">
                        <span
                          className="inline-flex items-center gap-1.5 font-medium"
                          style={{ color: accent }}
                        >
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: accent }}
                          />
                          {post.categories[0]}
                        </span>
                        <span aria-hidden="true">/</span>
                        <span className="font-mono tabular-nums">
                          {post.wordCount} 字
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-[#C91865] dark:group-hover:text-[#FF2A85]" />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
