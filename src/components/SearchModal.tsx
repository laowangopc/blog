import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { formatDate, searchPosts } from '../lib/blog';
import { useBlog } from '../lib/blogStore';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectPost: (slug: string) => void;
  onSelectCategory: (category: string) => void;
}

export function SearchModal({
  open,
  onClose,
  onSelectPost,
  onSelectCategory,
}: SearchModalProps) {
  const { posts, categories } = useBlog();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const results = useMemo(
    () => (query.trim() ? searchPosts(posts, query) : []),
    [posts, query],
  );

  useEffect(() => {
    if (open) {
      setActiveIndex(0);
      const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(timer);
    }
    setQuery('');
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown' && results.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % results.length);
      } else if (e.key === 'ArrowUp' && results.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        onSelectPost(results[activeIndex].post.slug);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, results, activeIndex, onClose, onSelectPost]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="全站文章搜索"
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#03050A]/84 px-4 pt-20 sm:pt-28"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-300/90 bg-white shadow-2xl dark:border-[#00F0FF]/40 dark:bg-[#080D19] dark:shadow-[0_0_50px_-14px_rgba(0,240,255,0.32)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200/90 px-5 py-4 dark:border-[#1B2742]">
          <Search className="h-5 w-5 shrink-0 text-[#007C91] dark:text-[#00F0FF]" />
          <input
            ref={inputRef}
            type="text"
            role="searchbox"
            aria-label="搜索文章关键词"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`搜索 ${posts.length} 篇文章的标题、标签或正文关键词…`}
            className="w-full bg-transparent text-base text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭搜索"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-[#131D34] dark:hover:text-[#00F0FF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4">
          {!query.trim() ? (
            <div className="space-y-4 p-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                快捷进入技术专栏
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {categories.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat.name);
                      onClose();
                    }}
                    className="flex items-center justify-between rounded-lg border border-slate-200/90 px-3.5 py-2.5 text-left text-sm text-slate-700 transition-colors hover:border-[#007C91]/60 hover:text-[#007C91] dark:border-[#1B2742] dark:bg-[#0C1324]/70 dark:text-slate-300 dark:hover:border-[#00F0FF]/60 dark:hover:text-[#00F0FF]"
                  >
                    <span className="truncate">{cat.name}</span>
                    <span className="ml-2 font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
                      {cat.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              未找到与「{query}」相关的文章，试试搜索 ECS、Hexo、Java 或 营销
            </div>
          ) : (
            <ul className="space-y-1.5">
              {results.map((hit, idx) => {
                const selected = idx === activeIndex;
                return (
                  <li key={hit.post.slug}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        onSelectPost(hit.post.slug);
                        onClose();
                      }}
                      className={`w-full rounded-lg border px-4 py-3 text-left transition-colors ${
                        selected
                          ? 'border-[#007C91]/40 bg-[#007C91]/10 dark:border-[#00F0FF]/45 dark:bg-[#00F0FF]/10'
                          : 'border-transparent hover:bg-slate-100/80 dark:hover:bg-[#111A30]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {hit.post.title}
                        </span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#007C91] dark:text-[#00F0FF]" />
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="text-[#007C91] dark:text-[#00F0FF]">
                          {hit.post.categories[0]}
                        </span>
                        <span aria-hidden="true">/</span>
                        <span className="font-mono tabular-nums">
                          {formatDate(hit.post.date)}
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {hit.snippet}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200/90 px-5 py-2.5 text-xs text-slate-500 dark:border-[#1B2742] dark:text-slate-400">
          <span>↑↓ 选择 · Enter 打开 · Esc 关闭</span>
          <span className="font-mono tabular-nums">
            {query.trim() ? `${results.length} 条结果` : `${posts.length} 篇索引`}
          </span>
        </div>
      </div>
    </div>
  );
}
