import { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  PenSquare,
  Shuffle,
} from 'lucide-react';
import heroCyberImg from '../assets/images/hero_cyber_megacity_1797183725238.jpg';
import cyberCoreImg from '../assets/images/cyber_server_core_1797183697767.jpg';
import { formatDate } from '../lib/blog';
import { useBlog } from '../lib/blogStore';
import { getCategoryTheme } from '../lib/enhancements';
import { SITE_PROFILE } from '../lib/posts';
import { SpotlightCard } from './SpotlightCard';

interface HomeViewProps {
  dark: boolean;
  initialCategory?: string;
  onOpenPost: (slug: string, options?: { resume?: boolean }) => void;
  onNavigate: (path: string) => void;
}

const POSTS_PER_PAGE = 10;

export function HomeView({
  dark,
  initialCategory = '全部',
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

  const latestBookmark = bookmarks[0] || null;

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setPage(1);
  };

  const scrollToFeed = () => {
    feedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleRandomPost = () => {
    if (posts.length === 0) return;
    const pick = posts[Math.floor(Math.random() * posts.length)];
    onOpenPost(pick.slug);
  };

  return (
    <div className="space-y-10 sm:space-y-14 lg:space-y-16">
      {/* Split-Screen Cyberpunk Hero */}
      <section className="grid grid-cols-1 items-stretch gap-6 pt-1 sm:gap-8 sm:pt-3 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-between space-y-6 sm:space-y-8 lg:col-span-6 lg:py-2">
          <div className="space-y-4 sm:space-y-5">
            <p className="font-mono text-xs font-medium tracking-wide text-[#007C91] sm:text-sm dark:text-[#00F0FF]">
              {SITE_PROFILE.tagline}
            </p>
            <h1 className="font-display text-[clamp(1.95rem,4.1vw,3.5rem)] font-extrabold leading-[1.12] tracking-tight text-slate-950 [text-wrap:balance] dark:text-slate-50">
              {SITE_PROFILE.subtitle}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
              {SITE_PROFILE.bio}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
            <button
              type="button"
              onClick={scrollToFeed}
              className="cyber-chamfer col-span-2 inline-flex h-11 items-center justify-center gap-2 bg-[#090D16] px-6 text-sm font-semibold text-white transition-all hover:bg-[#007C91] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] sm:col-span-1 dark:bg-[#FCEE0A] dark:text-[#05070D] dark:hover:bg-[#00F0FF] dark:hover:shadow-[0_0_24px_-4px_rgba(0,240,255,0.65)]"
            >
              <span>开始阅读</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/studio')}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300/90 bg-white/94 px-3.5 text-sm font-medium text-slate-800 transition-colors hover:border-[#007C91]/70 hover:text-[#007C91] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] sm:px-5 dark:border-[#1F3254] dark:bg-[#0B101E]/94 dark:text-slate-200 dark:hover:border-[#00F0FF]/70 dark:hover:text-[#00F0FF]"
            >
              {isAdmin ? (
                <PenSquare className="h-4 w-4 shrink-0 text-[#007C91] dark:text-[#00F0FF]" />
              ) : (
                <Bookmark className="h-4 w-4 shrink-0 text-[#007C91] dark:text-[#00F0FF]" />
              )}
              <span className="truncate">
                {isAdmin
                  ? '在线写作'
                  : bookmarks.length > 0
                    ? `创作台 (${bookmarks.length})`
                    : '创作台与书签'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleRandomPost}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300/90 bg-white/94 px-3.5 text-sm font-medium text-slate-700 transition-colors hover:border-[#C91865]/60 hover:text-[#C91865] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] sm:px-4 dark:border-[#1F3254] dark:bg-[#0B101E]/94 dark:text-slate-300 dark:hover:border-[#FF2A85]/70 dark:hover:text-[#FF2A85]"
            >
              <Shuffle className="h-4 w-4 shrink-0" />
              <span>漫游一篇</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="cyber-chamfer-lg h-full min-h-[210px] bg-gradient-to-br from-[#007C91]/60 via-slate-300 to-[#C91865]/45 p-[1px] shadow-lg sm:min-h-[340px] dark:from-[#00F0FF]/70 dark:via-[#1B2742] dark:to-[#FF2A85]/60 dark:shadow-[0_0_40px_-14px_rgba(0,240,255,0.32)]">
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

      {/* Resume Reading Strip (only shown when user has saved bookmarks) */}
      {latestBookmark && (
        <section aria-label="继续阅读">
          <SpotlightCard
            onClick={() => onOpenPost(latestBookmark.postSlug, { resume: true })}
            className="group cursor-pointer p-4 sm:px-6 sm:py-4"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#007C91]/12 text-[#007C91] dark:bg-[#00F0FF]/12 dark:text-[#00F0FF]">
                  <BookOpen className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 font-mono text-[11px] text-[#007C91] dark:text-[#00F0FF]">
                    <span>继续阅读</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">上次进度 {latestBookmark.progress}%</span>
                  </div>
                  <p className="truncate font-display text-sm font-bold text-slate-950 transition-colors group-hover:text-[#007C91] dark:text-slate-100 dark:group-hover:text-[#00F0FF]">
                    {latestBookmark.postTitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="hidden w-28 overflow-hidden rounded-full bg-slate-200 sm:block dark:bg-[#16223C]">
                  <div
                    className="h-1.5 rounded-full bg-gradient-to-r from-[#007C91] to-[#C91865] dark:from-[#00F0FF] dark:to-[#FF2A85]"
                    style={{ width: `${Math.max(6, latestBookmark.progress)}%` }}
                  />
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#007C91] dark:text-[#FCEE0A] whitespace-nowrap">
                  <span>断点续读</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </SpotlightCard>
        </section>
      )}

      {/* Full-Width Quantitative Stats Strip */}
      <section
        aria-label="站点数据概览"
        className="grid grid-cols-2 gap-y-4 divide-slate-300/80 border-y border-slate-300/80 py-5 sm:grid-cols-4 sm:gap-y-0 sm:divide-x sm:py-6 dark:divide-[#1B2742] dark:border-[#1B2742]"
      >
        <div className="pr-3 sm:px-6 sm:first:pl-0">
          <div className="font-display text-2xl font-bold tabular-nums text-slate-950 sm:text-3xl dark:text-[#00F0FF]">
            {posts.length}
          </div>
          <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            技术文章与云端笔记
          </div>
        </div>
        <div className="border-l border-slate-300/70 pl-4 sm:border-l-0 sm:px-6 dark:border-[#1B2742]">
          <div className="font-display text-2xl font-bold tabular-nums text-slate-950 sm:text-3xl dark:text-slate-50">
            {categories.length}
          </div>
          <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            技术与思考专栏
          </div>
        </div>
        <div className="pr-3 sm:px-6">
          <div className="font-display text-2xl font-bold tabular-nums text-slate-950 sm:text-3xl dark:text-[#FF2A85]">
            {tags.length}
          </div>
          <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            主题索引标签
          </div>
        </div>
        <div className="border-l border-slate-300/70 pl-4 sm:border-l-0 sm:px-6 dark:border-[#1B2742]">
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
              覆盖云服务器、前端工程、Java 与商业思考，支持全站命令检索、评论互动与断点续读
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
            const catTheme = cat === '全部' ? null : getCategoryTheme(cat);
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleCategoryChange(cat)}
                className={`inline-flex h-10 items-center gap-2 px-4 text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] ${
                  active
                    ? 'cyber-chamfer bg-[#090D16] font-semibold text-white dark:bg-[#00F0FF] dark:text-[#05070D]'
                    : 'rounded-lg border border-slate-300/75 bg-white/80 text-slate-700 hover:border-[#007C91]/60 hover:text-[#007C91] dark:border-[#1B2742] dark:bg-[#0B101E]/75 dark:text-slate-400 dark:hover:border-[#00F0FF]/55 dark:hover:text-[#00F0FF]'
                }`}
              >
                {catTheme && !active && (
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: dark ? catTheme.darkAccent : catTheme.accent }}
                  />
                )}
                <span>{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Bento Featured Lead Card */}
        {leadPost && (() => {
          const leadTheme = getCategoryTheme(leadPost.categories[0]);
          const leadAccent = dark ? leadTheme.darkAccent : leadTheme.accent;
          const coverSrc = leadPost.coverImage || cyberCoreImg;
          return (
            <SpotlightCard
              key={`lead-${selectedCategory}-${leadPost.slug}`}
              onClick={() => onOpenPost(leadPost.slug)}
              className="cyber-page-enter group cursor-pointer p-4 sm:p-6 lg:p-8"
            >
              <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-8">
                <div className="flex flex-col justify-between space-y-5 lg:col-span-7">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span
                        className="inline-flex items-center gap-1.5 font-medium"
                        style={{ color: leadAccent }}
                      >
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: leadAccent }}
                        />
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
                      src={coverSrc}
                      alt={leadPost.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                    />
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${leadTheme.gradient}`}
                    />
                    <span className="pointer-events-none absolute bottom-3 left-3 rounded bg-[#05070D]/80 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-slate-100 backdrop-blur-sm border border-white/15">
                      {leadTheme.code}
                    </span>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          );
        })()}

        {/* 3-Column Wide Desktop Editorial Post Grid */}
        <div
          key={`grid-${selectedCategory}-${safePage}`}
          className="cyber-page-enter grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 xl:grid-cols-3"
        >
          {gridPosts.map((post) => {
            const theme = getCategoryTheme(post.categories[0]);
            const accent = dark ? theme.darkAccent : theme.accent;
            return (
              <SpotlightCard
                key={post.slug}
                onClick={() => onOpenPost(post.slug)}
                className="group flex cursor-pointer flex-col justify-between p-5 sm:p-6"
              >
                <div
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${theme.gradient} opacity-75 transition-opacity group-hover:opacity-100`}
                />
                <div className="space-y-3">
                  {post.coverImage && (
                    <div className="mb-3 h-36 overflow-hidden rounded-md border border-slate-200/80 bg-[#070B14] dark:border-[#1F3254]">
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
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
            );
          })}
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
