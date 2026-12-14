import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowUpRight,
  Bookmark,
  Clock,
  Link2,
  Moon,
  Search,
  Shuffle,
  Sparkles,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { formatDate, searchPosts } from '../lib/blog';
import { useBlog } from '../lib/blogStore';
import { splitHighlightSegments } from '../lib/enhancements';
import { useToast } from './ToastProvider';

interface SearchModalProps {
  open: boolean;
  dark: boolean;
  quietMode: boolean;
  onClose: () => void;
  onToggleTheme: () => void;
  onToggleQuietMode: () => void;
  onNavigate: (path: string) => void;
  onSelectPost: (slug: string) => void;
  onSelectCategory: (category: string) => void;
}

interface QuickCommand {
  id: string;
  label: string;
  keywords: string;
  hint: string;
  run: () => void;
  icon: 'theme' | 'quiet' | 'random' | 'archives' | 'studio' | 'copy';
}

const RECENT_SEARCH_KEY = 'laowangopc-recent-searches-v1';

function readRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_SEARCH_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 6).map(String) : [];
  } catch {
    return [];
  }
}

function writeRecentSearches(items: string[]) {
  try {
    localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(items.slice(0, 6)));
  } catch {
    // ignore storage errors
  }
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  const segments = splitHighlightSegments(text, query);
  return (
    <>
      {segments.map((seg, i) =>
        seg.highlighted ? (
          <mark key={`${i}-${seg.text}`} className="cyber-mark">
            {seg.text}
          </mark>
        ) : (
          <span key={`${i}-${seg.text}`}>{seg.text}</span>
        ),
      )}
    </>
  );
}

export function SearchModal({
  open,
  dark,
  quietMode,
  onClose,
  onToggleTheme,
  onToggleQuietMode,
  onNavigate,
  onSelectPost,
  onSelectCategory,
}: SearchModalProps) {
  const { posts, categories } = useBlog();
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    readRecentSearches(),
  );
  const inputRef = useRef<HTMLInputElement | null>(null);

  const commands = useMemo<QuickCommand[]>(
    () => [
      {
        id: 'cmd-theme',
        label: dark ? '切换到银翼白昼主题' : '切换到赛博暗夜主题',
        keywords: 'theme dark light 主题 亮色 暗色 夜间 白昼',
        hint: '主题',
        icon: 'theme',
        run: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: 'cmd-quiet',
        label: quietMode ? '恢复 3D 赛博空间背景' : '开启静谧模式（关闭 3D 节能）',
        keywords: 'quiet 3d webgl 静谧 省电 背景 性能',
        hint: '性能',
        icon: 'quiet',
        run: () => {
          onToggleQuietMode();
          onClose();
        },
      },
      {
        id: 'cmd-random',
        label: '随机漫游一篇文章',
        keywords: 'random shuffle 随机 漫游 推荐',
        hint: '探索',
        icon: 'random',
        run: () => {
          if (posts.length > 0) {
            const pick = posts[Math.floor(Math.random() * posts.length)];
            onSelectPost(pick.slug);
          }
          onClose();
        },
      },
      {
        id: 'cmd-archives',
        label: '前往时间轴归档与创作热力图',
        keywords: 'archives timeline heatmap 归档 时间轴 热力图',
        hint: '导航',
        icon: 'archives',
        run: () => {
          onNavigate('/archives');
          onClose();
        },
      },
      {
        id: 'cmd-studio',
        label: '打开在线创作台与阅读书签',
        keywords: 'studio editor bookmark 创作台 写文章 书签',
        hint: '工作台',
        icon: 'studio',
        run: () => {
          onNavigate('/studio');
          onClose();
        },
      },
      {
        id: 'cmd-copy-link',
        label: '复制当前页面链接',
        keywords: 'copy link share url 复制 链接 分享',
        hint: '分享',
        icon: 'copy',
        run: () => {
          void navigator.clipboard?.writeText(window.location.href);
          showToast('已复制当前页面链接', 'success');
          onClose();
        },
      },
    ],
    [
      dark,
      quietMode,
      posts,
      onToggleTheme,
      onToggleQuietMode,
      onNavigate,
      onSelectPost,
      onClose,
      showToast,
    ],
  );

  const trimmed = query.trim();

  const matchedCommands = useMemo(() => {
    if (!trimmed) return commands;
    const lower = trimmed.toLowerCase();
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(lower) ||
        cmd.keywords.toLowerCase().includes(lower),
    );
  }, [commands, trimmed]);

  const results = useMemo(
    () => (trimmed ? searchPosts(posts, trimmed) : []),
    [posts, trimmed],
  );

  const recordSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((item) => item !== clean)].slice(0, 6);
      writeRecentSearches(next);
      return next;
    });
  };

  const clearRecent = () => {
    setRecentSearches([]);
    writeRecentSearches([]);
  };

  // Flat list of selectable items when searching: posts first, then matched commands
  const flatActionCount = trimmed ? results.length + matchedCommands.length : matchedCommands.length;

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
      } else if (e.key === 'ArrowDown' && flatActionCount > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % flatActionCount);
      } else if (e.key === 'ArrowUp' && flatActionCount > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + flatActionCount) % flatActionCount);
      } else if (e.key === 'Enter' && flatActionCount > 0) {
        e.preventDefault();
        if (trimmed) {
          if (activeIndex < results.length) {
            recordSearch(trimmed);
            onSelectPost(results[activeIndex].post.slug);
            onClose();
          } else {
            const cmd = matchedCommands[activeIndex - results.length];
            cmd?.run();
          }
        } else {
          matchedCommands[activeIndex]?.run();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    open,
    flatActionCount,
    trimmed,
    results,
    matchedCommands,
    activeIndex,
    onClose,
    onSelectPost,
  ]);

  if (!open) return null;

  const renderCommandIcon = (icon: QuickCommand['icon']) => {
    switch (icon) {
      case 'theme':
        return dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />;
      case 'quiet':
        return <Sparkles className="h-4 w-4" />;
      case 'random':
        return <Shuffle className="h-4 w-4" />;
      case 'archives':
        return <Archive className="h-4 w-4" />;
      case 'studio':
        return <Bookmark className="h-4 w-4" />;
      case 'copy':
        return <Link2 className="h-4 w-4" />;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="全站搜索与命令面板"
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#03050A]/84 px-2.5 pt-3 sm:px-4 sm:pt-20"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-300/90 bg-white shadow-2xl dark:border-[#00F0FF]/40 dark:bg-[#080D19] dark:shadow-[0_0_50px_-14px_rgba(0,240,255,0.32)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-slate-200/90 px-3.5 py-3 sm:gap-3 sm:px-5 sm:py-4 dark:border-[#1B2742]">
          <Search className="h-5 w-5 shrink-0 text-[#007C91] dark:text-[#00F0FF]" />
          <input
            ref={inputRef}
            type="text"
            role="searchbox"
            aria-label="搜索文章或执行快捷命令"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`搜索 ${posts.length} 篇文章或输入快捷命令…`}
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="清空输入"
              className="inline-flex h-8 shrink-0 items-center rounded-md border border-slate-200 px-2.5 font-mono text-[11px] text-slate-500 transition-colors hover:border-[#007C91]/60 hover:text-[#007C91] dark:border-[#1F3254] dark:text-slate-400 dark:hover:border-[#00F0FF]/60 dark:hover:text-[#00F0FF]"
            >
              清空
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭命令面板"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-[#131D34] dark:hover:text-[#00F0FF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[72vh] overflow-y-auto p-3.5 sm:max-h-[62vh] sm:p-4 space-y-5">
          {!trimmed ? (
            <>
              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <div className="space-y-2.5 px-1">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <Clock className="h-3.5 w-3.5" />
                      <span>最近搜索</span>
                    </span>
                    <button
                      type="button"
                      onClick={clearRecent}
                      className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-[#C91865] dark:hover:text-[#FF2A85]"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>清空</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="rounded-md border border-slate-200/90 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-[#007C91]/60 hover:text-[#007C91] dark:border-[#1B2742] dark:bg-[#0C1324] dark:text-slate-300 dark:hover:border-[#00F0FF]/60 dark:hover:text-[#00F0FF]"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Commands */}
              <div className="space-y-2 px-1">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  快捷命令
                </p>
                <ul className="space-y-1">
                  {matchedCommands.map((cmd, idx) => {
                    const selected = idx === activeIndex;
                    return (
                      <li key={cmd.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={cmd.run}
                          className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${
                            selected
                              ? 'border-[#007C91]/40 bg-[#007C91]/10 text-slate-950 dark:border-[#00F0FF]/45 dark:bg-[#00F0FF]/10 dark:text-slate-50'
                              : 'border-transparent text-slate-700 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:bg-[#111A30]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2.5 min-w-0">
                            <span className="text-[#007C91] dark:text-[#00F0FF]">
                              {renderCommandIcon(cmd.icon)}
                            </span>
                            <span className="truncate font-medium">{cmd.label}</span>
                          </span>
                          <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500 shrink-0">
                            {cmd.hint}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Quick Categories */}
              <div className="space-y-2.5 px-1">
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
            </>
          ) : results.length === 0 && matchedCommands.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              未找到与「{query}」相关的文章或命令，试试搜索 ECS、前端、Java 或输入「主题」
            </div>
          ) : (
            <div className="space-y-4">
              {results.length > 0 && (
                <div className="space-y-1.5">
                  <p className="px-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    匹配文章（{results.length}）
                  </p>
                  <ul className="space-y-1.5">
                    {results.map((hit, idx) => {
                      const selected = idx === activeIndex;
                      return (
                        <li key={hit.post.slug}>
                          <button
                            type="button"
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={() => {
                              recordSearch(trimmed);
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
                                <HighlightedText text={hit.post.title} query={trimmed} />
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
                              <HighlightedText text={hit.snippet} query={trimmed} />
                            </p>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {matchedCommands.length > 0 && (
                <div className="space-y-1.5">
                  <p className="px-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    匹配命令
                  </p>
                  <ul className="space-y-1">
                    {matchedCommands.map((cmd, cmdIdx) => {
                      const flatIdx = results.length + cmdIdx;
                      const selected = flatIdx === activeIndex;
                      return (
                        <li key={cmd.id}>
                          <button
                            type="button"
                            onMouseEnter={() => setActiveIndex(flatIdx)}
                            onClick={cmd.run}
                            className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${
                              selected
                                ? 'border-[#007C91]/40 bg-[#007C91]/10 text-slate-950 dark:border-[#00F0FF]/45 dark:bg-[#00F0FF]/10 dark:text-slate-50'
                                : 'border-transparent text-slate-700 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:bg-[#111A30]'
                            }`}
                          >
                            <span className="inline-flex items-center gap-2.5 min-w-0">
                              <span className="text-[#007C91] dark:text-[#00F0FF]">
                                {renderCommandIcon(cmd.icon)}
                              </span>
                              <span className="truncate font-medium">{cmd.label}</span>
                            </span>
                            <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500 shrink-0">
                              {cmd.hint}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200/90 px-5 py-2.5 text-xs text-slate-500 dark:border-[#1B2742] dark:text-slate-400">
          <span>↑↓ 选择 · Enter 执行 / 打开 · Esc 关闭</span>
          <span className="font-mono tabular-nums">
            {trimmed
              ? `${results.length} 篇文章 · ${matchedCommands.length} 条命令`
              : `${posts.length} 篇索引`}
          </span>
        </div>
      </div>
    </div>
  );
}
