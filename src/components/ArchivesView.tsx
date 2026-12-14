import { ArrowUpRight } from 'lucide-react';
import { formatDate } from '../lib/blog';
import { useBlog } from '../lib/blogStore';

interface ArchivesViewProps {
  onOpenPost: (slug: string) => void;
}

export function ArchivesView({ onOpenPost }: ArchivesViewProps) {
  const { posts, archiveGroups } = useBlog();

  return (
    <div className="space-y-12">
      <header className="space-y-3 border-b border-slate-300/80 pb-8 dark:border-[#1B2742]">
        <p className="font-mono text-sm font-medium text-[#007C91] dark:text-[#00F0FF]">
          时间轴归档
        </p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-50">
          全部 {posts.length} 篇文章
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          按发布时间倒序整理的全部技术记录与学习笔记，包含本地恢复源码与云端新发布的文章。
        </p>
      </header>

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
              {group.posts.map((post) => (
                <li key={post.slug}>
                  <button
                    type="button"
                    onClick={() => onOpenPost(post.slug)}
                    className="group flex w-full flex-col gap-1.5 py-4 text-left transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                  >
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span className="font-mono text-xs tabular-nums text-slate-500 shrink-0 dark:text-slate-500">
                        {formatDate(post.date).slice(5)}
                      </span>
                      <span className="font-display text-base font-semibold text-slate-900 transition-colors group-hover:text-[#007C91] truncate dark:text-slate-100 dark:group-hover:text-[#00F0FF]">
                        {post.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 pl-14 text-xs text-slate-500 sm:pl-0 shrink-0 dark:text-slate-400">
                      <span>{post.categories[0]}</span>
                      <span aria-hidden="true">/</span>
                      <span className="font-mono tabular-nums">
                        {post.wordCount} 字
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-[#C91865] dark:group-hover:text-[#FF2A85]" />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
