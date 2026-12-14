import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import rehypeHighlight from 'rehype-highlight';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Code2,
  Copy,
  Download,
  Heart,
  ImageOff,
  PenSquare,
  X,
} from 'lucide-react';
import { formatDate, type BlogPost } from '../lib/blog';
import { useBlog } from '../lib/blogStore';
import { SITE_PROFILE } from '../lib/posts';
import { PostEngagement } from './PostEngagement';

interface ArticleViewProps {
  post: BlogPost;
  onNavigate: (path: string) => void;
  onSelectCategory: (category: string) => void;
  onSelectTag: (tag: string) => void;
}

function CodeBlock({
  children,
  ...props
}: ComponentPropsWithoutRef<'pre'>) {
  const preRef = useRef<HTMLPreElement | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = preRef.current?.textContent || '';
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in non-secure context
    }
  };

  return (
    <div className="group relative my-6 overflow-hidden rounded-lg border border-slate-300/90 bg-slate-50/95 dark:border-[#1F3254] dark:bg-[#080D18]">
      <div className="flex items-center justify-between border-b border-slate-200/90 px-4 py-2 text-xs text-slate-500 dark:border-[#1B2742] dark:text-slate-400">
        <span className="font-mono text-[#007C91] dark:text-[#00F0FF]">代码片段</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-[#131E36] dark:hover:text-[#00F0FF]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#007C91] dark:text-[#00F0FF]" />
              <span>已复制</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>复制</span>
            </>
          )}
        </button>
      </div>
      <pre
        ref={preRef}
        {...props}
        className="overflow-x-auto p-4 font-mono text-[13.5px] leading-relaxed text-slate-800 dark:text-slate-200"
      >
        {children}
      </pre>
    </div>
  );
}

function ResilientArticleImage({
  src,
  alt,
  onZoom,
}: {
  src?: string;
  alt?: string;
  onZoom: (src: string, alt: string) => void;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span className="my-4 flex items-center gap-3 rounded-lg border border-slate-300/80 bg-slate-50 px-4 py-3 text-xs text-slate-500 dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-400">
        <ImageOff className="h-4 w-4 shrink-0" />
        <span>图片暂不可用{alt ? `：${alt}` : ''}</span>
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt || '文章配图'}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      onClick={() => onZoom(src, alt || '文章配图')}
      className="cursor-zoom-in transition-transform duration-200 hover:scale-[1.01]"
    />
  );
}

export function ArticleView({
  post,
  onNavigate,
  onSelectCategory,
  onSelectTag,
}: ArticleViewProps) {
  const { posts, isAdmin } = useBlog();
  const [showSource, setShowSource] = useState(false);
  const [copiedSource, setCopiedSource] = useState(false);
  const [activeHeading, setActiveHeading] = useState<string>(
    post.toc[0]?.id || '',
  );
  const [progress, setProgress] = useState(0);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(
    null,
  );
  const [donateOpen, setDonateOpen] = useState(false);

  const postIndex = useMemo(
    () => posts.findIndex((p) => p.slug === post.slug),
    [posts, post.slug],
  );
  const prevPost = postIndex > 0 ? posts[postIndex - 1] : null;
  const nextPost =
    postIndex >= 0 && postIndex < posts.length - 1 ? posts[postIndex + 1] : null;

  useEffect(() => {
    setShowSource(false);
    setActiveHeading(post.toc[0]?.id || '');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [post.slug, post.toc]);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (showSource || post.toc.length === 0) return;
    const headings = Array.from(
      document.querySelectorAll('.blog-prose h1, .blog-prose h2, .blog-prose h3'),
    );
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) {
          setActiveHeading(visible.target.id);
        }
      },
      { rootMargin: '-96px 0px -65% 0px' },
    );

    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [post.slug, post.toc.length, showSource]);

  const handleCopySource = async () => {
    try {
      await navigator.clipboard.writeText(post.rawMarkdown);
      setCopiedSource(true);
      window.setTimeout(() => setCopiedSource(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([post.rawMarkdown], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${post.slug}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {/* Top GPU-Accelerated Laser Reading Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] bg-transparent"
      >
        <div
          className="h-full origin-left bg-gradient-to-r from-[#007C91] via-[#2563EB] to-[#C91865] dark:from-[#00F0FF] dark:via-[#38BDF8] dark:to-[#FF2A85]"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      <article className="space-y-10">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-300/80 pb-5 dark:border-[#1B2742]">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex h-10 items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-[#007C91] whitespace-nowrap dark:text-slate-400 dark:hover:text-[#00F0FF]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>返回文章列表</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSource((prev) => !prev)}
              className={`inline-flex h-10 items-center gap-2 px-4 text-xs font-semibold transition-all whitespace-nowrap ${
                showSource
                  ? 'cyber-chamfer bg-[#090D16] text-white dark:bg-[#FCEE0A] dark:text-[#05070D]'
                  : 'rounded-lg border border-slate-300/90 bg-white/90 text-slate-700 hover:border-[#007C91]/60 hover:text-[#007C91] dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]'
              }`}
            >
              {showSource ? (
                <>
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>返回阅读视图</span>
                </>
              ) : (
                <>
                  <Code2 className="h-3.5 w-3.5" />
                  <span>查看还原源码</span>
                </>
              )}
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate(`/studio/${post.slug}`)}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#007C91]/60 bg-white px-4 text-xs font-semibold text-[#007C91] transition-colors hover:bg-[#007C91] hover:text-white whitespace-nowrap dark:border-[#00F0FF]/60 dark:bg-[#0B101E] dark:text-[#00F0FF] dark:hover:bg-[#00F0FF] dark:hover:text-[#05070D]"
              >
                <PenSquare className="h-3.5 w-3.5" />
                <span>在线编辑</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300/90 bg-white/94 px-4 text-xs font-medium text-slate-700 transition-colors hover:border-[#007C91]/60 hover:text-[#007C91] whitespace-nowrap dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>下载 .md</span>
            </button>
          </div>
        </div>

        {/* Clean Unboxed Article Header */}
        <header className="max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={() => onSelectCategory(post.categories[0])}
              className="font-medium text-[#007C91] hover:underline dark:text-[#00F0FF]"
            >
              {post.categories[0]}
            </button>
            <span aria-hidden="true">/</span>
            <span className="font-mono tabular-nums">
              发表于 {formatDate(post.date)}
            </span>
            <span aria-hidden="true">/</span>
            <span className="font-mono tabular-nums">{post.wordCount} 字</span>
            <span aria-hidden="true">/</span>
            <span className="font-mono tabular-nums">
              约 {post.readingMinutes} 分钟阅读
            </span>
            {post.source === 'cloud' && (
              <>
                <span aria-hidden="true">/</span>
                <span className="font-mono text-[#007C91] dark:text-[#FCEE0A]">
                  云端发布
                </span>
              </>
            )}
          </div>

          <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-slate-950 [text-wrap:balance] sm:text-4xl dark:text-slate-50">
            {post.title}
          </h1>

          {post.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              {post.tags.map((tag, idx) => (
                <span key={tag} className="inline-flex items-center gap-2">
                  {idx > 0 && <span aria-hidden="true">/</span>}
                  <button
                    type="button"
                    onClick={() => onSelectTag(tag)}
                    className="transition-colors hover:text-[#C91865] dark:hover:text-[#FF2A85]"
                  >
                    {tag}
                  </button>
                </span>
              ))}
            </div>
          )}
        </header>

        {/* Main Content + Sticky TOC OR Recovered Markdown Source */}
        {showSource ? (
          <section className="overflow-hidden rounded-lg border border-slate-300/90 bg-white/95 dark:border-[#1F3254] dark:bg-[#080D18]/95">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/90 px-5 py-3.5 dark:border-[#1B2742]">
              <span className="font-mono text-xs text-[#007C91] dark:text-[#00F0FF]">
                content/posts/{post.slug}.md
              </span>
              <button
                type="button"
                onClick={handleCopySource}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-700 transition-colors hover:border-[#007C91]/60 hover:text-[#007C91] dark:border-[#1F3254] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]"
              >
                {copiedSource ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#007C91] dark:text-[#00F0FF]" />
                    <span>已复制全文源码</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>复制 Markdown 源码</span>
                  </>
                )}
              </button>
            </div>
            <pre className="max-h-[70vh] overflow-y-auto whitespace-pre-wrap break-words p-5 font-mono text-[13px] leading-relaxed text-slate-800 dark:text-slate-200">
              <code>{post.rawMarkdown}</code>
            </pre>
          </section>
        ) : (
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8 xl:col-span-9">
              <div className="blog-prose max-w-[72ch]">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeSlug, rehypeHighlight]}
                  components={{
                    pre: CodeBlock,
                    img: ({ src, alt }) => (
                      <ResilientArticleImage
                        src={src}
                        alt={alt}
                        onZoom={(s, a) => setLightbox({ src: s, alt: a })}
                      />
                    ),
                    a: ({ href, children, ...rest }) => {
                      const isExternal = href?.startsWith('http');
                      return (
                        <a
                          href={href}
                          target={isExternal ? '_blank' : undefined}
                          rel={isExternal ? 'noopener noreferrer' : undefined}
                          {...rest}
                        >
                          {children}
                        </a>
                      );
                    },
                  }}
                >
                  {post.content}
                </ReactMarkdown>
              </div>

              {/* Quiet Support / Appreciation Strip */}
              <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-slate-300/80 pt-6 dark:border-[#1B2742]">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  全文完 · 感谢阅读，这篇文章支持源码导出与云端互动
                </p>
                <button
                  type="button"
                  onClick={() => setDonateOpen(true)}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300/90 bg-white px-4 text-xs font-medium text-slate-700 transition-colors hover:border-[#C91865]/60 hover:text-[#C91865] whitespace-nowrap dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#FF2A85]/65 dark:hover:text-[#FF2A85]"
                >
                  <Heart className="h-3.5 w-3.5 text-[#FF2A85]" />
                  <span>赞赏支持</span>
                </button>
              </div>

              {/* Persistent Likes, Synced Bookmarks & Comments */}
              <PostEngagement post={post} readingProgress={progress} />
            </div>

            {/* Sticky Table of Contents */}
            <aside className="hidden lg:block lg:col-span-4 xl:col-span-3">
              {post.toc.length > 0 && (
                <div className="sticky top-24 space-y-3 border-l border-slate-300/80 pl-5 dark:border-[#1B2742]">
                  <h2 className="font-display text-xs font-semibold tracking-wide text-slate-900 dark:text-[#00F0FF]">
                    文章目录
                  </h2>
                  <nav
                    aria-label="文章目录"
                    className="max-h-[68vh] overflow-y-auto pr-2"
                  >
                    <ul className="space-y-2 text-[13px] leading-snug">
                      {post.toc.map((item) => {
                        const isActive = activeHeading === item.id;
                        return (
                          <li
                            key={item.id}
                            style={{
                              paddingLeft: `${(item.level - 1) * 0.75}rem`,
                            }}
                          >
                            <a
                              href={`#${item.id}`}
                              onClick={(e) => {
                                e.preventDefault();
                                const target = document.getElementById(item.id);
                                target?.scrollIntoView({ behavior: 'smooth' });
                                setActiveHeading(item.id);
                              }}
                              className={`block transition-colors ${
                                isActive
                                  ? 'font-medium text-[#007C91] dark:text-[#00F0FF]'
                                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                              }`}
                            >
                              {item.text}
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </nav>
                </div>
              )}
            </aside>
          </div>
        )}

        {/* Previous / Next Navigation */}
        <nav
          aria-label="上一篇与下一篇"
          className="grid grid-cols-1 gap-4 border-t border-slate-300/80 pt-8 sm:grid-cols-2 dark:border-[#1B2742]"
        >
          {prevPost ? (
            <button
              type="button"
              onClick={() => onNavigate(`/post/${prevPost.slug}`)}
              className="group flex flex-col items-start rounded-lg border border-slate-300/85 bg-white/85 p-5 text-left transition-colors hover:border-[#007C91]/60 dark:border-[#1B2742] dark:bg-[#0B101E]/80 dark:hover:border-[#00F0FF]/60"
            >
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>上一篇</span>
              </span>
              <span className="mt-2 font-display text-base font-semibold text-slate-900 group-hover:text-[#007C91] dark:text-slate-100 dark:group-hover:text-[#00F0FF]">
                {prevPost.title}
              </span>
            </button>
          ) : (
            <div />
          )}

          {nextPost && (
            <button
              type="button"
              onClick={() => onNavigate(`/post/${nextPost.slug}`)}
              className="group flex flex-col items-end rounded-lg border border-slate-300/85 bg-white/85 p-5 text-right transition-colors hover:border-[#007C91]/60 dark:border-[#1B2742] dark:bg-[#0B101E]/80 dark:hover:border-[#00F0FF]/60"
            >
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <span>下一篇</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <span className="mt-2 font-display text-base font-semibold text-slate-900 group-hover:text-[#007C91] dark:text-slate-100 dark:group-hover:text-[#00F0FF]">
                {nextPost.title}
              </span>
            </button>
          )}
        </nav>
      </article>

      {/* Lightbox Image Modal */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="图片放大预览"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03050A]/94 p-4"
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            aria-label="关闭预览"
            className="fixed right-5 top-5 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#00F0FF]/40 bg-[#0B101E]/90 text-[#00F0FF] transition-colors hover:bg-[#00F0FF]/15"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightbox.src}
            alt={lightbox.alt}
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-lg border border-[#00F0FF]/30 object-contain shadow-2xl"
          />
        </div>
      )}

      {/* Donation QR Modal */}
      {donateOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="赞赏支持"
          onClick={() => setDonateOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03050A]/86 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-slate-300 bg-white p-6 shadow-2xl dark:border-[#00F0FF]/35 dark:bg-[#0B101E]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-950 dark:text-slate-50">
                感谢支持
              </h3>
              <button
                type="button"
                onClick={() => setDonateOpen(false)}
                aria-label="关闭窗口"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#131E36] dark:hover:text-[#00F0FF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              如果这些技术笔记对你有帮助，欢迎请作者喝杯茶
            </p>
            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="space-y-2 text-center">
                <img
                  src={SITE_PROFILE.wechatPay}
                  alt="微信赞赏码"
                  referrerPolicy="no-referrer"
                  className="aspect-square w-full rounded-lg border border-slate-200 object-cover dark:border-[#1F3254]"
                />
                <span className="block text-xs text-slate-600 dark:text-slate-400">
                  微信支付
                </span>
              </div>
              <div className="space-y-2 text-center">
                <img
                  src={SITE_PROFILE.alipay}
                  alt="支付宝赞赏码"
                  referrerPolicy="no-referrer"
                  className="aspect-square w-full rounded-lg border border-slate-200 object-cover dark:border-[#1F3254]"
                />
                <span className="block text-xs text-slate-600 dark:text-slate-400">
                  支付宝
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
