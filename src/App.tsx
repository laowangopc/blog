import { useCallback, useEffect, useState } from 'react';
import { normalizeLegacyPostSlug } from './lib/blog';
import { useBlog } from './lib/blogStore';
import { applySeoMetadata } from './lib/seo';
import { AboutView } from './components/AboutView';
import { ArchivesView } from './components/ArchivesView';
import { ArticleView } from './components/ArticleView';
import { BackToTopButton } from './components/BackToTopButton';
import { CategoriesView } from './components/CategoriesView';
import { Cyber3DCanvas } from './components/Cyber3DCanvas';
import { EditorView } from './components/EditorView';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Navbar, type NavSection } from './components/Navbar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SearchModal } from './components/SearchModal';
import { TagsView } from './components/TagsView';
import { useToast } from './components/ToastProvider';

interface RouteState {
  section: NavSection;
  slug?: string;
  category?: string;
  tag?: string;
  resume?: boolean;
}

function parseLocation(): RouteState {
  const rawPath = window.location.pathname.replace(/^\/[a-z0-9-]+\.github\.io/i, '') || '/';
  const params = new URLSearchParams(window.location.search);

  if (rawPath === '/studio' || rawPath.startsWith('/studio/')) {
    const seg = rawPath.split('/').filter(Boolean)[1];
    return {
      section: 'studio',
      slug: seg ? decodeURIComponent(seg) : undefined,
    };
  }

  const postSlug = normalizeLegacyPostSlug(window.location.pathname);
  if (postSlug) {
    return {
      section: 'post',
      slug: postSlug,
      resume: params.get('resume') === '1',
    };
  }

  if (rawPath === '/archives' || rawPath.startsWith('/archives/')) {
    return { section: 'archives' };
  }
  if (rawPath === '/categories' || rawPath.startsWith('/categories/')) {
    const seg = rawPath.split('/').filter(Boolean)[1];
    let decodedCat: string | undefined;
    if (seg) {
      try {
        decodedCat = decodeURIComponent(seg);
      } catch {
        decodedCat = seg;
      }
    }
    return {
      section: 'categories',
      category: params.get('category') || decodedCat,
    };
  }
  if (rawPath === '/tags' || rawPath.startsWith('/tags/')) {
    const seg = rawPath.split('/').filter(Boolean)[1];
    let decodedTag: string | undefined;
    if (seg) {
      try {
        decodedTag = decodeURIComponent(seg);
      } catch {
        decodedTag = seg;
      }
    }
    return {
      section: 'tags',
      tag: params.get('tag') || decodedTag,
    };
  }
  if (rawPath === '/about' || rawPath.startsWith('/about/')) {
    return { section: 'about' };
  }

  return { section: 'home' };
}

export default function App() {
  const { postBySlug } = useBlog();
  const { showToast } = useToast();
  const [route, setRoute] = useState<RouteState>(() => parseLocation());
  const [searchOpen, setSearchOpen] = useState(false);
  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('laowangopc-cyber-theme') !== 'light';
    } catch {
      return true;
    }
  });
  const [quietMode, setQuietMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('laowangopc-quiet-mode') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem('laowangopc-cyber-theme', dark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [dark]);

  useEffect(() => {
    try {
      localStorage.setItem('laowangopc-quiet-mode', quietMode ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, [quietMode]);

  const navigate = useCallback((targetPath: string) => {
    window.history.pushState(null, '', targetPath);
    const nextRoute = parseLocation();
    setRoute(nextRoute);
    if (!nextRoute.resume) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(parseLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const currentPost = route.slug ? postBySlug.get(route.slug) : undefined;

  useEffect(() => {
    applySeoMetadata({
      section: route.section,
      post: currentPost,
      category: route.category,
      tag: route.tag,
    });
  }, [route.section, route.category, route.tag, currentPost]);

  const toggleTheme = useCallback(() => {
    const next = !dark;
    setDark(next);
    showToast(next ? '已切换至赛博暗夜主题' : '已切换至银翼白昼主题', 'accent');
  }, [dark, showToast]);

  const toggleQuietMode = useCallback(() => {
    const next = !quietMode;
    setQuietMode(next);
    showToast(
      next ? '已开启静谧模式（3D 背景已暂停节能）' : '已恢复 3D 赛博空间背景',
      'info',
    );
  }, [quietMode, showToast]);

  const routeKey = `${route.section}-${route.slug || ''}-${route.category || ''}-${route.tag || ''}`;

  return (
    <div
      data-quiet-mode={quietMode ? 'true' : 'false'}
      className="cyber-canvas relative min-h-screen overflow-x-clip bg-[#EEF2F7] text-slate-900 transition-colors duration-200 dark:bg-[#05070D] dark:text-slate-100"
    >
      <Cyber3DCanvas dark={dark} quietMode={quietMode} />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar
          activeSection={route.section}
          dark={dark}
          quietMode={quietMode}
          onToggleTheme={toggleTheme}
          onToggleQuietMode={toggleQuietMode}
          onNavigate={navigate}
          onOpenSearch={() => setSearchOpen(true)}
        />

        <main
          key={routeKey}
          className="cyber-page-enter mx-auto w-full max-w-[1440px] flex-1 px-3.5 pt-6 pb-8 sm:px-6 sm:pt-9 lg:px-8 xl:px-10"
        >
          {route.section === 'home' && (
            <HomeView
              dark={dark}
              onOpenPost={(slug, opts) =>
                navigate(opts?.resume ? `/post/${slug}?resume=1` : `/post/${slug}`)
              }
              onNavigate={navigate}
            />
          )}

          {route.section === 'archives' && (
            <ArchivesView
              dark={dark}
              onOpenPost={(slug) => navigate(`/post/${slug}`)}
            />
          )}

          {route.section === 'categories' && (
            <CategoriesView
              key={route.category || 'default-cat'}
              initialCategory={route.category}
              onOpenPost={(slug) => navigate(`/post/${slug}`)}
            />
          )}

          {route.section === 'tags' && (
            <TagsView
              key={route.tag || 'default-tag'}
              initialTag={route.tag}
              onOpenPost={(slug) => navigate(`/post/${slug}`)}
            />
          )}

          {route.section === 'studio' && (
            <EditorView
              key={route.slug || 'studio-new'}
              initialSlug={route.slug}
              onNavigate={navigate}
            />
          )}

          {route.section === 'about' && <AboutView onNavigate={navigate} />}

          {route.section === 'post' &&
            (currentPost ? (
              <ArticleView
                post={currentPost}
                dark={dark}
                resumeOnLoad={Boolean(route.resume)}
                onNavigate={navigate}
                onSelectCategory={(cat) =>
                  navigate(`/categories?category=${encodeURIComponent(cat)}`)
                }
                onSelectTag={(tag) =>
                  navigate(`/tags?tag=${encodeURIComponent(tag)}`)
                }
              />
            ) : (
              <div className="py-24 text-center space-y-4">
                <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-slate-50">
                  未找到对应文章
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  该链接可能已失效，请返回首页或通过搜索查找内容。
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="cyber-chamfer inline-flex h-11 items-center bg-[#090D16] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#007C91] dark:bg-[#FCEE0A] dark:text-[#05070D] dark:hover:bg-[#00F0FF]"
                >
                  回到首页
                </button>
              </div>
            ))}
        </main>

        <Footer
          dark={dark}
          quietMode={quietMode}
          onToggleTheme={toggleTheme}
          onToggleQuietMode={toggleQuietMode}
          onNavigate={navigate}
        />
      </div>

      <MobileBottomNav activeSection={route.section} onNavigate={navigate} />
      <BackToTopButton />
      <OfflineIndicator />

      <SearchModal
        open={searchOpen}
        dark={dark}
        quietMode={quietMode}
        onClose={() => setSearchOpen(false)}
        onToggleTheme={toggleTheme}
        onToggleQuietMode={toggleQuietMode}
        onNavigate={navigate}
        onSelectPost={(slug) => navigate(`/post/${slug}`)}
        onSelectCategory={(cat) =>
          navigate(`/categories?category=${encodeURIComponent(cat)}`)
        }
      />
    </div>
  );
}
