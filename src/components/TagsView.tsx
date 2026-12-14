import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { formatDate } from '../lib/blog';
import { useBlog } from '../lib/blogStore';
import { SpotlightCard } from './SpotlightCard';

interface TagsViewProps {
  initialTag?: string;
  onOpenPost: (slug: string) => void;
}

export function TagsView({ initialTag, onOpenPost }: TagsViewProps) {
  const { tags } = useBlog();
  const defaultTag =
    initialTag && tags.some((t) => t.name === initialTag)
      ? initialTag
      : tags[0]?.name || '';
  const [selected, setSelected] = useState(defaultTag);

  const activeTag = tags.find((t) => t.name === selected) || tags[0];

  return (
    <div className="space-y-12">
      <header className="space-y-3 border-b border-slate-300/80 pb-8 dark:border-[#1B2742]">
        <p className="font-mono text-sm font-medium text-[#007C91] dark:text-[#00F0FF]">
          标签索引
        </p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-50">
          {tags.length} 个主题关键词
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          点击任意关键词快速检索关联文章。
        </p>
      </header>

      {/* Clean Typographic Tag Index (Zero Pill Soup) */}
      <section aria-label="全部标签" className="flex flex-wrap items-baseline gap-x-6 gap-y-4">
        {tags.map((tag) => {
          const isActive = tag.name === activeTag?.name;
          const weightClass =
            tag.count >= 5
              ? 'text-xl font-bold'
              : tag.count >= 3
                ? 'text-lg font-semibold'
                : 'text-base font-medium';
          return (
            <button
              key={tag.name}
              type="button"
              onClick={() => setSelected(tag.name)}
              className={`group inline-flex items-baseline gap-1.5 border-b-2 pb-1 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] ${weightClass} ${
                isActive
                  ? 'border-[#007C91] text-[#007C91] dark:border-[#00F0FF] dark:text-[#00F0FF]'
                  : 'border-transparent text-slate-700 hover:border-[#C91865]/60 hover:text-slate-950 dark:text-slate-300 dark:hover:border-[#FF2A85]/70 dark:hover:text-white'
              }`}
            >
              <span className="font-display">{tag.name}</span>
              <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
                {tag.count}
              </span>
            </button>
          );
        })}
      </section>

      {activeTag && (
        <section className="space-y-5 border-t border-slate-300/80 pt-8 dark:border-[#1B2742]">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-slate-50">
              标签：{activeTag.name}
            </h2>
            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {activeTag.count} 篇相关文章
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
            {activeTag.posts.map((post) => (
              <SpotlightCard
                key={post.slug}
                onClick={() => onOpenPost(post.slug)}
                className="group cursor-pointer p-4 sm:p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="text-[#007C91] dark:text-[#00F0FF]">
                        {post.categories[0]}
                      </span>
                      <span aria-hidden="true">/</span>
                      <span className="font-mono tabular-nums">
                        {formatDate(post.date)}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-950 group-hover:text-[#007C91] dark:text-slate-50 dark:group-hover:text-[#00F0FF]">
                      {post.title}
                    </h3>
                    <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                      {post.excerpt}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-[#C91865] dark:group-hover:text-[#FF2A85]" />
                </div>
              </SpotlightCard>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
