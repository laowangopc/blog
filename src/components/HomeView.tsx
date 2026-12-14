import { useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Bookmark, Moon, PenSquare, Sun } from 'lucide-react';
import heroCyberImg from '../assets/images/hero_cyber_megacity_1797183725238.jpg';
import cyberCoreImg from '../assets/images/cyber_server_core_1797183697767.jpg';
import { formatDate } from '../lib/blog';
import { useBlog } from '../lib/blogStore';
import { SITE_PROFILE } from '../lib/posts';
import { SpotlightCard } from './SpotlightCard';

interface HomeViewProps {
  dark: boolean;
  initialCategory?: string;
  onToggleTheme: () => void;
  onOpenPost: (slug: string) => void;
  onNavigate: (path: string) => void;
}

const POSTS_PER_PAGE = 9;

export function HomeView({
  dark,
  initialCategory = '全部',
  onToggleTheme,
  onOpenPost,
  onNavigate,
}: HomeViewProps) {
  const { posts, categories, tags, totalWordCount, bookmarks, isAdmin } = useBlog();
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [page, setPage] = useState(1);
  const feedRef = useRef<HTMLElement | null>(null);

  const filteredPosts = useMemo(() => {
    if (selectedCategory === '全部') return posts;
    return posts.filter((p) => p.categories.includes(selectedCategory));
  }, [posts, selectedCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pagePosts = filteredPosts.slice(
    (safePage - 1) * POSTS_PER_PAGE,
    safePage * POSTS_PER_PAGE,
  );

  const showBentoLead = safePage === 1 && pagePosts.length > 0;
  const leadPost = showBentoLead ? pagePosts[0] : null;
  const gridPosts = showBentoLead ? pagePosts.slice(1) : pagePosts;

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setPage(1);
  };

  const scrollToFeed = () => {
    feedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-16">
      {/* Split-Screen Cyberpunk Hero */}
      <section className="grid grid-cols-1 items-stretch gap-8 pt-4 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-between space-y-8 lg:col-span-6 lg:py-2">
          <div className="space-y-5">
            <p className="font-mono text-sm font-medium tracking-wide text-[#007C91] dark:text-[#00F0FF]">
              {SITE_PROFILE.tagline}
            </p>
            <h1 className="font-display text-[clamp(2.15rem,4.1vw,3.4rem)] font-extrabold leading-[1.12] tracking-tight text-slate-950 [text-wrap:balance] dark:text-slate-50">
              {SITE_PROFILE.subtitle}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
              {SITE_PROFILE.bio}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={scrollToFeed}
              className="cyber-chamfer inline-flex h-11 items-center gap-2 bg-[#090D16] px-6 text-sm font-semibold text-white transition-all hover:bg-[#007C91] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] dark:bg-[#FCEE0A] dark:text-[#05070D] dark:hover:bg-[#00F0FF] dark:hover:shadow-[0_0_24px_-4px_rgba(0,240,255,0.65)]"
            >
              <span>开始阅读</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/studio')}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300/90 bg-white/94 px-5 text-sm font-medium text-slate-800 transition-colors hover:border-[#007C91]/70 hover:text-[#007C91] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] dark:border-[#1F3254] dark:bg-[#0B101E]/94 dark:text-slate-200 dark:hover:border-[#00F0FF]/70 dark:hover:text-[#00F0FF]"
            >
              {isAdmin ? (
                <PenSquare className="h-4 w-4 text-[#007C91] dark:text-[#00F0FF]" />
              ) : (
                <Bookmark className="h-4 w-4 text-[#007C91] dark:text-[#00F0FF]" />
              )}
              <span>
                {isAdmin
                  ? '在线写作'
                  : bookmarks.length > 0
                    ? `创作台与书签 (${bookmarks.length})`
                    : '创作台与书签'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300/90 bg-white/94 px-4 text-sm font-medium text-slate-700 transition-colors hover:border-[#C91865]/60 hover:text-[#C91865] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] dark:border-[#1F3254] dark:bg-[#0B101E]/94 dark:text-slate-300 dark:hover:border-[#FF2A85]/70 dark:hover:text-[#FF2A85]"
              aria-label={dark ? '切换到银翼白昼主题' : '切换到赛博暗夜主题'}
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              <span>{dark ? '银翼白昼' : '赛博暗夜'}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="cyber-chamfer-lg h-full min-h-[260px] bg-gradient-to-br from-[#007C91]/60 via-slate-300 to-[#C91865]/45 p-[1px] shadow-lg sm:min-h-[340px] dark:from-[#00F0FF]/70 dark:via-[#1B2742] dark:to-[#FF2A85]/60 dark:shadow-[0_0_40px_-14px_rgba(0,240,255,0.32)]">
            <div className="cyber-media-frame cyber-chamfer-lg group relative h-full w-full overflow-hidden bg-[#070B14]">
              <img
                src={heroCyberImg}
                alt="赛博朋克未来都市霓虹雨夜建筑中庭"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#05070D]/45 via-transparent to-[#00F0FF]/12"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width Quantitative Stats Strip */}
      <section
        aria-label="站点数据概览"
        className="grid grid-cols-2 divide-slate-300/80 border-y border-slate-300/80 py-6 sm:grid-cols-4 sm:divide-x dark:divide-[#1B2742] dark:border-[#1B2742]"
      >
        <div className="px-3 py-2 sm:px-6 first:pl-0">
          <div className="font-display text-2xl font-bold tabular-nums text-slate-950 sm:text-3xl dark:text-[#00F0FF]">
            {posts.length}
          </div>
          <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            本地还原与云端文章
          </div>
        </div>
        <div className="px-3 py-2 sm:px-6">
          <div className="font-display text-2xl font-bold tabular-nums text-slate-950 sm:text-3xl dark:text-slate-50">
            {categories.length}
          </div>
          <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            技术与思考专栏
          </div>
        </div>
        <div className="px-3 py-2 sm:px-6">
          <div className="font-display text-2xl font-bold tabular-nums text-slate-950 sm:text-3xl dark:text-[#FF2A85]">
            {tags.length}
          </div>
          <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            主题索引标签
          </div>
        </div>
        <div className="px-3 py-2 sm:px-6">
          <div className="font-display text-2xl font-bold tabular-nums text-slate-950 sm:text-3xl dark:text-[#FCEE0A]">
            {(totalWordCount / 1000).toFixed(1)}k
          </div>
          <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            累计知识字数
          </div>
        </div>
      </section>

      {/* Editorial Feed & Interactive Category Filter */}
      <section ref={feedRef} className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50">
              最新文章
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              本地恢复的 Markdown 源文件与云端发布文章统一呈现，支持互动评论与离线阅读
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
            当前筛选：{selectedCategory} · {filteredPosts.length} 篇
          </span>
        </div>

        {/* Interactive Category Filter Bar */}
        <div
          role="tablist"
          aria-label="按专栏筛选文章"
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          {['全部', ...categories.map((c) => c.name)].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleCategoryChange(cat)}
                className={`h-10 px-4 text-sm font-medium transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] ${
                  active
                    ? 'cyber-chamfer bg-[#090D16] font-semibold text-white dark:bg-[#00F0FF] dark:text-[#05070D]'
                    : 'rounded-lg border border-slate-300/75 bg-white/80 text-slate-700 hover:border-[#007C91]/60 hover:text-[#007C91] dark:border-[#1B2742] dark:bg-[#0B101E]/75 dark:text-slate-400 dark:hover:border-[#00F0FF]/55 dark:hover:text-[#00F0FF]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Bento Featured Lead Card */}
        {leadPost && (
          <SpotlightCard
            onClick={() => onOpenPost(leadPost.slug)}
            className="group cursor-pointer p-6 sm:p-8"
          >
            <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="flex flex-col justify-between space-y-5 lg:col-span-7">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-[#007C91] dark:text-[#00F0FF]">
                      {leadPost.categories[0]}
                    </span>
                    <span aria-hidden="true">/</span>
                    <span className="font-mono tabular-nums">
                      {formatDate(leadPost.date)}
                    </span>
                    <span aria-hidden="true">/</span>
                    <span className="font-mono tabular-nums">
                      约 {leadPost.readingMinutes} 分钟阅读
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-bold leading-snug tracking-tight text-slate-950 transition-colors group-hover:text-[#007C91] sm:text-3xl dark:text-slate-50 dark:group-hover:text-[#00F0FF]">
                    {leadPost.title}
                  </h3>

                  <p className="line-clamp-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                    {leadPost.excerpt}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    {leadPost.tags.slice(0, 4).map((tag, i) => (
                      <span key={tag} className="inline-flex items-center gap-2">
                        {i > 0 && <span aria-hidden="true">/</span>}
                        <span>{tag}</span>
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#007C91] transition-transform group-hover:translate-x-0.5 dark:text-[#FCEE0A] whitespace-nowrap">
                    <span>阅读全文</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="cyber-media-frame relative h-full min-h-[200px] overflow-hidden rounded-lg border border-slate-300/80 bg-[#070B14] dark:border-[#1F3254]">
                  <img
                    src={cyberCoreImg}
                    alt="量子数据核心未来感架构渲染"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                  />
                </div>
              </div>
            </div>
          </SpotlightCard>
        )}

        {/* 2-Column Editorial Post Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {gridPosts.map((post) => (
            <SpotlightCard
              key={post.slug}
              onClick={() => onOpenPost(post.slug)}
              className="group flex cursor-pointer flex-col justify-between p-6"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium text-[#007C91] dark:text-[#00F0FF]">
                    {post.categories[0]}
                  </span>
                  <span aria-hidden="true">/</span>
                  <span className="font-mono tabular-nums">
                    {formatDate(post.date)}
                  </span>
                  <span aria-hidden="true">/</span>
                  <span className="font-mono tabular-nums">
                    {post.wordCount} 字
                  </span>
                </div>

                <h3 className="font-display text-lg font-bold leading-snug tracking-tight text-slate-950 transition-colors group-hover:text-[#007C91] dark:text-slate-50 dark:group-hover:text-[#00F0FF]">
                  {post.title}
                </h3>

                <p className="line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {post.excerpt}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-200/80 pt-4 dark:border-[#1B2742]">
                <div className="flex items-center gap-2 truncate text-xs text-slate-500 dark:text-slate-400">
                  {post.tags.length > 0 ? (
                    post.tags.slice(0, 3).map((tag, idx) => (
                      <span key={tag} className="inline-flex items-center gap-2">
                        {idx > 0 && <span aria-hidden="true">/</span>}
                        <span>{tag}</span>
                      </span>
                    ))
                  ) : (
                    <span>技术笔记</span>
                  )}
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-[#C91865] dark:text-slate-500 dark:group-hover:text-[#FF2A85]" />
              </div>
            </SpotlightCard>
          ))}
        </div>

        {/* Clean Pagination */}
        {totalPages > 1 && (
          <nav
            aria-label="文章分页"
            className="flex items-center justify-between border-t border-slate-300/80 pt-6 dark:border-[#1B2742]"
          >
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
                scrollToFeed();
              }}
              className="inline-flex h-10 items-center rounded-lg border border-slate-300/90 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:border-[#007C91]/60 hover:text-[#007C91] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap sm:px-4 dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]"
            >
              上一页
            </button>

            <div className="flex items-center gap-1 sm:gap-1.5">
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setPage(n);
                    scrollToFeed();
                  }}
                  className={`inline-flex h-9 w-9 items-center justify-center font-mono text-sm tabular-nums transition-colors sm:h-10 sm:w-10 ${
                    n === safePage
                      ? 'cyber-chamfer bg-[#090D16] font-semibold text-white dark:bg-[#00F0FF] dark:text-[#05070D]'
                      : 'rounded-lg text-slate-600 hover:bg-slate-200/80 dark:text-slate-400 dark:hover:bg-[#11192E] dark:hover:text-[#00F0FF]'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => {
                setPage((p) => Math.min(totalPages, p + 1));
                scrollToFeed();
              }}
              className="inline-flex h-10 items-center rounded-lg border border-slate-300/90 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:border-[#007C91]/60 hover:text-[#007C91] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap sm:px-4 dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]"
            >
              下一页
            </button>
          </nav>
        )}
      </section>
    </div>
  );
}
