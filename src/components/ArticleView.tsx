import {
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import rehypeHighlight from 'rehype-highlight';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  Copy,
  Download,
  Hash,
  Heart,
  ImageOff,
  Info,
  Lightbulb,
  Link2,
  List,
  PenSquare,
  Sparkles,
  Type,
  X,
} from 'lucide-react';
import { formatDate, type BlogPost } from '../lib/blog';
import { useBlog } from '../lib/blogStore';
import {
  detectCodeLanguageLabel,
  extractArticleImages,
  getCategoryTheme,
  getRelatedPosts,
} from '../lib/enhancements';
import { SITE_PROFILE } from '../lib/posts';
import { PostEngagement } from './PostEngagement';
import { SpotlightCard } from './SpotlightCard';
import { useToast } from './ToastProvider';

interface ArticleViewProps {
  post: BlogPost;
  dark: boolean;
  resumeOnLoad?: boolean;
  onNavigate: (path: string) => void;
  onSelectCategory: (category: string) => void;
  onSelectTag: (tag: string) => void;
}

const COLLAPSE_LINE_THRESHOLD = 18;

function extractPlainText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractPlainText).join('');
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractPlainText(node.props.children);
  }
  return '';
}

function CodeBlock({
  children,
  onCopied,
  ...props
}: ComponentPropsWithoutRef<'pre'> & { onCopied: (lang: string) => void }) {
  const preRef = useRef<HTMLPreElement | null>(null);
  const [copied, setCopied] = useState(false);

  const codeClassName = isValidElement<{ className?: string }>(children)
    ? children.props.className
    : undefined;
  const languageLabel = detectCodeLanguageLabel(codeClassName);
  const rawText = useMemo(() => extractPlainText(children).replace(/\n$/, ''), [children]);
  const lineCount = useMemo(
    () => Math.max(1, rawText ? rawText.split('\n').length : 1),
    [rawText],
  );
  const isLong = lineCount > COLLAPSE_LINE_THRESHOLD;
  const [collapsed, setCollapsed] = useState(isLong);

  const handleCopy = async () => {
    const text = preRef.current?.textContent || rawText;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopied(languageLabel);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in non-secure context
    }
  };

  return (
    <div className="group relative my-6 overflow-hidden rounded-lg border border-slate-300/90 bg-slate-50/95 dark:border-[#1F3254] dark:bg-[#080D18]">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200/90 px-4 py-2 text-xs text-slate-500 dark:border-[#1B2742] dark:text-slate-400">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="font-mono font-semibold tracking-wide text-[#007C91] dark:text-[#00F0FF]">
            {languageLabel}
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            /
          </span>
          <span className="font-mono text-[11px] tabular-nums text-slate-400 dark:text-slate-500">
            {lineCount} 行
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {isLong && (
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-[#131E36] dark:hover:text-[#00F0FF]"
            >
              {collapsed ? (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  <span>展开</span>
                </>
              ) : (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  <span>收起</span>
                </>
              )}
            </button>
          )}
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
      </div>

      <div
        className={`relative flex ${
          collapsed ? 'max-h-[340px] overflow-hidden' : ''
        }`}
      >
        <div
          aria-hidden="true"
          className="hidden select-none border-r border-slate-200/80 bg-slate-100/70 px-3 py-4 text-right font-mono text-[12px] leading-relaxed text-slate-400 sm:block dark:border-[#1B2742] dark:bg-[#060A13] dark:text-slate-600"
        >
          {Array.from({ length: lineCount }, (_, idx) => (
            <div key={idx}>{idx + 1}</div>
          ))}
        </div>
        <pre
          ref={preRef}
          {...props}
          className="cyber-code-scroll flex-1 overflow-x-auto p-3 font-mono text-[12.5px] leading-relaxed text-slate-800 sm:p-4 sm:text-[13.5px] dark:text-slate-200"
        >
          {children}
        </pre>

        {collapsed && (
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-center bg-gradient-to-t from-slate-100 via-slate-100/90 to-transparent pb-3 pt-12 dark:from-[#080D18] dark:via-[#080D18]/90">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 shadow-sm transition-colors hover:border-[#007C91] hover:text-[#007C91] dark:border-[#1F3254] dark:bg-[#0D1528] dark:text-slate-200 dark:hover:border-[#00F0FF] dark:hover:text-[#00F0FF]"
            >
              <ChevronDown className="h-3.5 w-3.5" />
              <span>展开全部 {lineCount} 行代码</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function CalloutBlockquote({ children }: ComponentPropsWithoutRef<'blockquote'>) {
  const plain = extractPlainText(children).trim();
  const calloutMatch = plain.match(/^\[!(NOTE|TIP|WARNING|IMPORTANT)\]/i);

  if (!calloutMatch) {
    return <blockquote>{children}</blockquote>;
  }

  const kind = calloutMatch[1].toUpperCase();
  const configMap: Record<
    string,
    { label: string; borderClass: string; icon: ReactNode }
  > = {
    NOTE: {
      label: 'NOTE · 提示',
      borderClass:
        'border-l-4 border-l-[#007C91] bg-[#007C91]/6 dark:border-l-[#00F0FF] dark:bg-[#00F0FF]/8',
      icon: <Info className="h-4 w-4 text-[#007C91] dark:text-[#00F0FF]" />,
    },
    TIP: {
      label: 'TIP · 技巧',
      borderClass:
        'border-l-4 border-l-emerald-600 bg-emerald-500/8 dark:border-l-emerald-400 dark:bg-emerald-400/10',
      icon: <Lightbulb className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />,
    },
    WARNING: {
      label: 'WARNING · 注意',
      borderClass:
        'border-l-4 border-l-amber-600 bg-amber-500/10 dark:border-l-[#FCEE0A] dark:bg-[#FCEE0A]/10',
      icon: <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-[#FCEE0A]" />,
    },
    IMPORTANT: {
      label: 'IMPORTANT · 重点',
      borderClass:
        'border-l-4 border-l-[#C91865] bg-[#C91865]/8 dark:border-l-[#FF2A85] dark:bg-[#FF2A85]/10',
      icon: <Sparkles className="h-4 w-4 text-[#C91865] dark:text-[#FF2A85]" />,
    },
  };

  const cfg = configMap[kind] || configMap.NOTE;

  return (
    <div
      className={`my-6 rounded-r-lg border border-slate-200/80 px-4 py-3.5 dark:border-[#1F3254] ${cfg.borderClass}`}
    >
      <div className="mb-1.5 flex items-center gap-2 font-mono text-xs font-semibold tracking-wide text-slate-900 dark:text-slate-100">
        {cfg.icon}
        <span>{cfg.label}</span>
      </div>
      <div className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        {plain.replace(/^\[!(NOTE|TIP|WARNING|IMPORTANT)\]\s*/i, '')}
      </div>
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
  dark,
  resumeOnLoad = false,
  onNavigate,
  onSelectCategory,
  onSelectTag,
}: ArticleViewProps) {
  const { posts, isAdmin, bookmarks } = useBlog();
  const { showToast } = useToast();
  const [showSource, setShowSource] = useState(false);
  const [copiedSource, setCopiedSource] = useState(false);
  const [activeHeading, setActiveHeading] = useState<string>(
    post.toc[0]?.id || '',
  );
  const [progress, setProgress] = useState(0);
  const [relaxedProse, setRelaxedProse] = useState<boolean>(() => {
    try {
      return localStorage.getItem('laowangopc-prose-scale') === 'relaxed';
    } catch {
      return false;
    }
  });
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [fallbackLightbox, setFallbackLightbox] = useState<{
    src: string;
    alt: string;
  } | null>(null);
  const [donateOpen, setDonateOpen] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const postIndex = useMemo(
    () => posts.findIndex((p) => p.slug === post.slug),
    [posts, post.slug],
  );
  const prevPost = postIndex > 0 ? posts[postIndex - 1] : null;
  const nextPost =
    postIndex >= 0 && postIndex < posts.length - 1 ? posts[postIndex + 1] : null;

  const relatedPosts = useMemo(
    () => getRelatedPosts(post, posts, 3),
    [post, posts],
  );

  const articleImages = useMemo(() => {
    const imgs = extractArticleImages(post.content);
    if (post.coverImage && !imgs.some((item) => item.src === post.coverImage)) {
      return [{ src: post.coverImage, alt: post.title }, ...imgs];
    }
    return imgs;
  }, [post.content, post.coverImage, post.title]);

  const savedBookmark = useMemo(
    () => bookmarks.find((b) => b.postSlug === post.slug),
    [bookmarks, post.slug],
  );

  useEffect(() => {
    setShowSource(false);
    setActiveHeading(post.toc[0]?.id || '');
    setLightboxIndex(null);
    setFallbackLightbox(null);
    setMobileTocOpen(false);
    if (!resumeOnLoad) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [post.slug, post.toc, resumeOnLoad]);

  // Resume reading scroll when opened via bookmark
  useEffect(() => {
    if (!resumeOnLoad || !savedBookmark || savedBookmark.progress <= 0) return;
    const timer = window.setTimeout(() => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        const targetY = Math.round((docHeight * savedBookmark.progress) / 100);
        window.scrollTo({ top: targetY, behavior: 'smooth' });
        showToast(`已恢复至上次阅读进度 ${savedBookmark.progress}%`, 'info');
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [resumeOnLoad, savedBookmark, showToast]);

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

  // Keyboard shortcuts for Lightbox, Donation Modal, and Mobile TOC Drawer
  useEffect(() => {
    const hasLightbox = lightboxIndex !== null || fallbackLightbox !== null;
    if (!hasLightbox && !donateOpen && !mobileTocOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
        setFallbackLightbox(null);
        setDonateOpen(false);
        setMobileTocOpen(false);
      } else if (lightboxIndex !== null && articleImages.length > 1) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setLightboxIndex((prev) =>
            prev === null ? 0 : (prev + 1) % articleImages.length,
          );
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setLightboxIndex((prev) =>
            prev === null
              ? 0
              : (prev - 1 + articleImages.length) % articleImages.length,
          );
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, fallbackLightbox, donateOpen, mobileTocOpen, articleImages.length]);

  const handleToggleProseScale = () => {
    const next = !relaxedProse;
    setRelaxedProse(next);
    try {
      localStorage.setItem('laowangopc-prose-scale', next ? 'relaxed' : 'standard');
    } catch {
      // ignore
    }
    showToast(next ? '已切换为舒展阅读字号' : '已切换为标准阅读字号', 'info');
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('已复制文章链接，欢迎分享', 'success');
    } catch {
      showToast('浏览器限制了剪贴板权限', 'info');
    }
  };

  const handleCopyHeadingAnchor = async (id?: string) => {
    if (!id) return;
    const url = `${window.location.origin}${window.location.pathname}#${encodeURIComponent(id)}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast('已复制章节锚点链接', 'success');
    } catch {
      // ignore
    }
  };

  const handleCopySource = async () => {
    try {
      await navigator.clipboard.writeText(post.rawMarkdown);
      setCopiedSource(true);
      showToast('已复制全文 Markdown 源码', 'success');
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
    showToast(`正在下载 ${post.slug}.md`, 'info');
  };

  const handleOpenImageZoom = (src: string, alt: string) => {
    const idx = articleImages.findIndex((item) => item.src === src);
    if (idx !== -1) {
      setLightboxIndex(idx);
      setFallbackLightbox(null);
    } else {
      setLightboxIndex(null);
      setFallbackLightbox({ src, alt });
    }
  };

  const activeLightbox =
    lightboxIndex !== null && articleImages[lightboxIndex]
      ? articleImages[lightboxIndex]
      : fallbackLightbox;

  const categoryTheme = getCategoryTheme(post.categories[0]);
  const categoryAccent = dark ? categoryTheme.darkAccent : categoryTheme.accent;

  const renderHeading =
    (Tag: 'h1' | 'h2' | 'h3') =>
    ({ id, children, ...rest }: ComponentPropsWithoutRef<'h2'>) => (
      <Tag id={id} {...rest} className="group/heading relative flex items-center gap-2">
        <span>{children}</span>
        {id && (
          <button
            type="button"
            onClick={() => void handleCopyHeadingAnchor(id)}
            aria-label="复制章节链接"
            title="复制章节链接"
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-slate-400 opacity-0 transition-opacity hover:text-[#007C91] group-hover/heading:opacity-100 focus-visible:opacity-100 dark:hover:text-[#00F0FF]"
          >
            <Hash className="h-3.5 w-3.5" />
          </button>
        )}
      </Tag>
    );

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

      <article className="space-y-7 sm:space-y-10">
        {/* Top Action Bar */}
        <div className="flex flex-col gap-3 border-b border-slate-300/80 pb-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:pb-5 dark:border-[#1B2742]">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex h-10 w-fit items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-[#007C91] whitespace-nowrap dark:text-slate-400 dark:hover:text-[#00F0FF]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>返回文章列表</span>
          </button>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:gap-2 sm:overflow-visible sm:pb-0">
            <button
              type="button"
              onClick={handleToggleProseScale}
              aria-pressed={relaxedProse}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-slate-300/90 bg-white/94 px-3 text-xs font-medium text-slate-700 transition-colors hover:border-[#007C91]/60 hover:text-[#007C91] whitespace-nowrap sm:px-3.5 dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]"
            >
              <Type className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {relaxedProse ? '字号：舒展' : '字号：标准'}
              </span>
              <span className="sm:hidden">{relaxedProse ? '舒展' : '字号'}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleCopyShareLink()}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-slate-300/90 bg-white/94 px-3 text-xs font-medium text-slate-700 transition-colors hover:border-[#007C91]/60 hover:text-[#007C91] whitespace-nowrap sm:px-3.5 dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">复制链接</span>
              <span className="sm:hidden">链接</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSource((prev) => !prev)}
              className={`inline-flex h-10 shrink-0 items-center gap-1.5 px-3 text-xs font-semibold transition-all whitespace-nowrap sm:gap-2 sm:px-3.5 ${
                showSource
                  ? 'cyber-chamfer bg-[#090D16] text-white dark:bg-[#FCEE0A] dark:text-[#05070D]'
                  : 'rounded-lg border border-slate-300/90 bg-white/90 text-slate-700 hover:border-[#007C91]/60 hover:text-[#007C91] dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]'
              }`}
            >
              {showSource ? (
                <>
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>阅读视图</span>
                </>
              ) : (
                <>
                  <Code2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Markdown 源码</span>
                  <span className="sm:hidden">源码</span>
                </>
              )}
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate(`/studio/${post.slug}`)}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-[#007C91]/60 bg-white px-3 text-xs font-semibold text-[#007C91] transition-colors hover:bg-[#007C91] hover:text-white whitespace-nowrap sm:gap-2 sm:px-3.5 dark:border-[#00F0FF]/60 dark:bg-[#0B101E] dark:text-[#00F0FF] dark:hover:bg-[#00F0FF] dark:hover:text-[#05070D]"
              >
                <PenSquare className="h-3.5 w-3.5" />
                <span>编辑</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-slate-300/90 bg-white/94 px-3 text-xs font-medium text-slate-700 transition-colors hover:border-[#007C91]/60 hover:text-[#007C91] whitespace-nowrap sm:px-3.5 dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>.md</span>
            </button>
          </div>
        </div>

        {/* Clean Unboxed Article Header */}
        <header className="max-w-5xl space-y-3.5 sm:space-y-4">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={() => onSelectCategory(post.categories[0])}
              className="inline-flex items-center gap-1.5 font-medium hover:underline"
              style={{ color: categoryAccent }}
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: categoryAccent }}
              />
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

          <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-slate-950 [text-wrap:balance] sm:text-3xl lg:text-4xl dark:text-slate-50">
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
                    #{tag}
                  </button>
                </span>
              ))}
            </div>
          )}
        </header>

        {/* Optional Custom Cover Banner */}
        {post.coverImage && !showSource && (
          <div className="max-w-5xl overflow-hidden rounded-xl border border-slate-300/85 bg-[#070B14] dark:border-[#1F3254]">
            <img
              src={post.coverImage}
              alt={post.title}
              referrerPolicy="no-referrer"
              onClick={() => handleOpenImageZoom(post.coverImage!, post.title)}
              className="max-h-[380px] w-full cursor-zoom-in object-cover"
            />
          </div>
        )}

        {/* Main Content + Sticky TOC OR Markdown Source */}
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
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-12">
            <div className="min-w-0 lg:col-span-9">
              <div
                className={`blog-prose max-w-none ${
                  relaxedProse ? 'prose-relaxed' : ''
                }`}
              >
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeSlug, rehypeHighlight]}
                  components={{
                    h1: renderHeading('h1'),
                    h2: renderHeading('h2'),
                    h3: renderHeading('h3'),
                    blockquote: CalloutBlockquote,
                    pre: (preProps) => (
                      <CodeBlock
                        {...preProps}
                        onCopied={(lang) => showToast(`已复制 ${lang} 代码片段`, 'success')}
                      />
                    ),
                    table: ({ children, ...rest }) => (
                      <div className="my-6 overflow-x-auto rounded-lg border border-slate-200/90 dark:border-[#1B2742]">
                        <table {...rest} className="!my-0 !block sm:!table w-full">
                          {children}
                        </table>
                      </div>
                    ),
                    img: ({ src, alt }) => (
                      <ResilientArticleImage
                        src={src}
                        alt={alt}
                        onZoom={handleOpenImageZoom}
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

            {/* Sticky Desktop Table of Contents */}
            <aside className="hidden lg:block lg:col-span-3">
              {post.toc.length > 0 && (
                <div className="sticky top-24 space-y-3 border-l border-slate-300/80 pl-5 dark:border-[#1B2742]">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xs font-semibold tracking-wide text-slate-900 dark:text-[#00F0FF]">
                      文章目录
                    </h2>
                    <span className="font-mono text-[11px] tabular-nums text-slate-400 dark:text-slate-500">
                      {Math.round(progress * 100)}%
                    </span>
                  </div>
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

        {/* Related Articles Recommendation */}
        {relatedPosts.length > 0 && (
          <section
            aria-label="相关阅读推荐"
            className="space-y-5 border-t border-slate-300/80 pt-8 dark:border-[#1B2742]"
          >
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-slate-50">
                相关阅读推荐
              </h2>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                按专栏与标签关联匹配
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {relatedPosts.map((rel) => {
                const relTheme = getCategoryTheme(rel.categories[0]);
                const relAccent = dark ? relTheme.darkAccent : relTheme.accent;
                return (
                  <SpotlightCard
                    key={rel.slug}
                    onClick={() => onNavigate(`/post/${rel.slug}`)}
                    className="group flex cursor-pointer flex-col justify-between p-5"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span
                          className="inline-flex items-center gap-1.5 font-medium"
                          style={{ color: relAccent }}
                        >
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: relAccent }}
                          />
                          {rel.categories[0]}
                        </span>
                        <span aria-hidden="true">/</span>
                        <span className="font-mono tabular-nums">
                          {formatDate(rel.date)}
                        </span>
                      </div>
                      <h3 className="font-display text-sm font-bold leading-snug text-slate-950 transition-colors group-hover:text-[#007C91] line-clamp-2 dark:text-slate-100 dark:group-hover:text-[#00F0FF]">
                        {rel.title}
                      </h3>
                      <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {rel.excerpt}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono tabular-nums">
                        约 {rel.readingMinutes} 分钟
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#FF2A85]" />
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>
          </section>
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

      {/* Mobile Floating TOC Trigger (< lg) */}
      {!showSource && post.toc.length > 0 && (
        <button
          type="button"
          onClick={() => setMobileTocOpen(true)}
          aria-label="打开文章目录"
          className="cyber-chamfer fixed bottom-[7.75rem] right-3.5 z-40 inline-flex h-11 items-center gap-1.5 border border-[#007C91]/60 bg-white/95 px-3.5 text-xs font-semibold text-[#007C91] shadow-lg backdrop-blur-md md:bottom-20 md:right-5 lg:hidden dark:border-[#00F0FF]/60 dark:bg-[#0B101E]/95 dark:text-[#00F0FF]"
        >
          <List className="h-4 w-4" />
          <span>目录</span>
        </button>
      )}

      {/* Mobile TOC Drawer */}
      {mobileTocOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="移动端文章目录"
          onClick={() => setMobileTocOpen(false)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#03050A]/80 lg:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[75vh] overflow-hidden rounded-t-2xl border-t border-slate-300 bg-white px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl dark:border-[#00F0FF]/40 dark:bg-[#080D18]"
          >
            <div
              aria-hidden="true"
              className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 dark:bg-[#1F3254]"
            />
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-[#1B2742]">
              <h2 className="font-display text-sm font-bold text-slate-950 dark:text-[#00F0FF]">
                文章目录（{post.toc.length} 节）
              </h2>
              <button
                type="button"
                onClick={() => setMobileTocOpen(false)}
                aria-label="关闭目录"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#131E36]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav
              aria-label="章节列表"
              className="mt-3 max-h-[52vh] overflow-y-auto pr-1"
            >
              <ul className="space-y-1.5 text-sm">
                {post.toc.map((item) => {
                  const isActive = activeHeading === item.id;
                  return (
                    <li
                      key={item.id}
                      style={{ paddingLeft: `${(item.level - 1) * 0.75}rem` }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setMobileTocOpen(false);
                          const target = document.getElementById(item.id);
                          target?.scrollIntoView({ behavior: 'smooth' });
                          setActiveHeading(item.id);
                        }}
                        className={`w-full rounded-lg px-2.5 py-2 text-left transition-colors ${
                          isActive
                            ? 'bg-[#007C91]/12 font-semibold text-[#007C91] dark:bg-[#00F0FF]/12 dark:text-[#00F0FF]'
                            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#111A30]'
                        }`}
                      >
                        {item.text}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </div>
      )}

      {/* Multi-Image Lightbox Modal */}
      {activeLightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="图片放大预览"
          onClick={() => {
            setLightboxIndex(null);
            setFallbackLightbox(null);
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#03050A]/94 p-4"
        >
          <div className="fixed inset-x-5 top-5 flex items-center justify-between">
            <span className="rounded-md border border-[#00F0FF]/35 bg-[#0B101E]/90 px-3 py-1.5 font-mono text-xs text-slate-200">
              {lightboxIndex !== null && articleImages.length > 1
                ? `${lightboxIndex + 1} / ${articleImages.length} · ${activeLightbox.alt}`
                : activeLightbox.alt}
            </span>
            <button
              type="button"
              onClick={() => {
                setLightboxIndex(null);
                setFallbackLightbox(null);
              }}
              aria-label="关闭预览"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#00F0FF]/40 bg-[#0B101E]/90 text-[#00F0FF] transition-colors hover:bg-[#00F0FF]/15"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {lightboxIndex !== null && articleImages.length > 1 && (
            <>
              <button
                type="button"
                aria-label="上一张图片"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex(
                    (lightboxIndex - 1 + articleImages.length) % articleImages.length,
                  );
                }}
                className="fixed left-4 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg border border-[#00F0FF]/40 bg-[#0B101E]/90 text-[#00F0FF] hover:bg-[#00F0FF]/15"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="下一张图片"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex + 1) % articleImages.length);
                }}
                className="fixed right-4 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg border border-[#00F0FF]/40 bg-[#0B101E]/90 text-[#00F0FF] hover:bg-[#00F0FF]/15"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <img
            src={activeLightbox.src}
            alt={activeLightbox.alt}
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] max-w-[90vw] rounded-lg border border-[#00F0FF]/30 object-contain shadow-2xl"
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
