import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import cyberCoreImg from '../assets/images/cyber_server_core_1797183697767.jpg';
import { formatDate } from '../lib/blog';
import { useBlog } from '../lib/blogStore';
import { SpotlightCard } from './SpotlightCard';

interface CategoriesViewProps {
  initialCategory?: string;
  onOpenPost: (slug: string) => void;
}

export function CategoriesView({
  initialCategory,
  onOpenPost,
}: CategoriesViewProps) {
  const { categories } = useBlog();
  const defaultCat =
    initialCategory && categories.some((c) => c.name === initialCategory)
      ? initialCategory
      : categories[0]?.name || '';
  const [selected, setSelected] = useState(defaultCat);

  const activeGroup =
    categories.find((c) => c.name === selected) || categories[0];

  return (
    <div className="space-y-12">
      <header className="grid grid-cols-1 items-stretch gap-8 border-b border-slate-300/80 pb-10 lg:grid-cols-12 dark:border-[#1B2742]">
        <div className="flex flex-col justify-center space-y-3 lg:col-span-7">
          <p className="font-mono text-sm font-medium text-[#007C91] dark:text-[#00F0FF]">
            专栏分类
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-50">
            {categories.length} 个主题知识专栏
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            涵盖阿里云 ECS、前端工程、Java、计算机网络、微信公众号开发与市场营销等专题目录。
          </p>
        </div>
        <div className="lg:col-span-5">
          <div className="cyber-chamfer-lg h-full max-h-48 bg-gradient-to-br from-[#007C91]/60 via-slate-300 to-[#C91865]/45 p-[1px] dark:from-[#00F0FF]/65 dark:via-[#1B2742] dark:to-[#FF2A85]/55">
            <div className="cyber-media-frame cyber-chamfer-lg relative h-full w-full overflow-hidden bg-[#070B14]">
              <img
                src={cyberCoreImg}
                alt="量子数据核心专栏视觉"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        <div
          role="tablist"
          aria-label="选择专栏"
          className="flex items-center gap-2 overflow-x-auto pb-1 lg:col-span-3 lg:flex-col lg:items-stretch lg:overflow-visible lg:pb-0"
        >
          {categories.map((cat) => {
            const isActive = cat.name === activeGroup?.name;
            return (
              <button
                key={cat.name}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelected(cat.name)}
                className={`flex shrink-0 items-center justify-between gap-2.5 px-3.5 py-2.5 text-left transition-all whitespace-nowrap lg:w-full lg:px-4 lg:py-3.5 ${
                  isActive
                    ? 'cyber-chamfer bg-[#090D16] text-white dark:bg-[#00F0FF] dark:text-[#05070D]'
                    : 'rounded-lg border border-slate-300/85 bg-white/85 text-slate-700 hover:border-[#007C91]/60 hover:text-[#007C91] dark:border-[#1B2742] dark:bg-[#0B101E]/80 dark:text-slate-300 dark:hover:border-[#00F0FF]/60 dark:hover:text-[#00F0FF]'
                }`}
              >
                <span className="font-display text-sm font-bold">
                  {cat.name}
                </span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isActive
                      ? 'text-slate-300 dark:text-[#05070D]/80'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {cat.count} 篇
                </span>
              </button>
            );
          })}
        </div>

        <div className="space-y-4 lg:col-span-9">
          {activeGroup && (
            <>
              <div className="flex items-baseline justify-between pb-1">
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-slate-50">
                  {activeGroup.name}
                </h2>
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  共 {activeGroup.count} 篇
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {activeGroup.posts.map((post) => (
                  <SpotlightCard
                    key={post.slug}
                    onClick={() => onOpenPost(post.slug)}
                    className="group flex cursor-pointer flex-col justify-between p-4 sm:p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono tabular-nums">
                            {formatDate(post.date)}
                          </span>
                          <span aria-hidden="true">/</span>
                          <span className="font-mono tabular-nums">
                            约 {post.readingMinutes} 分钟阅读
                          </span>
                        </div>
                        <h3 className="font-display text-base font-bold text-slate-950 transition-colors group-hover:text-[#007C91] sm:text-lg dark:text-slate-50 dark:group-hover:text-[#00F0FF]">
                          {post.title}
                        </h3>
                        <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                          {post.excerpt}
                        </p>
                      </div>
                      <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-slate-400 group-hover:text-[#C91865] dark:group-hover:text-[#FF2A85]" />
                    </div>
                  </SpotlightCard>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
