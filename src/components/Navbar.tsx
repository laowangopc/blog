import { useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { SITE_PROFILE } from '../lib/posts';

export type NavSection =
  | 'home'
  | 'archives'
  | 'categories'
  | 'tags'
  | 'about'
  | 'studio'
  | 'post';

interface NavbarProps {
  activeSection: NavSection;
  onNavigate: (path: string) => void;
  onOpenSearch: () => void;
}

const NAV_ITEMS: Array<{ id: NavSection; label: string; path: string }> = [
  { id: 'home', label: '首页', path: '/' },
  { id: 'archives', label: '归档', path: '/archives' },
  { id: 'categories', label: '分类', path: '/categories' },
  { id: 'tags', label: '标签', path: '/tags' },
  { id: 'about', label: '关于', path: '/about' },
];

export function Navbar({ activeSection, onNavigate, onOpenSearch }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-300/85 bg-[#EEF2F7]/95 dark:border-[#1B2742]/90 dark:bg-[#05070D]/94">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:h-16 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element futuristic wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('/');
          }}
          className="font-display text-lg font-bold tracking-wider text-slate-950 transition-colors hover:text-[#007C91] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] rounded-sm dark:text-slate-50 dark:hover:text-[#00F0FF]"
        >
          {SITE_PROFILE.brand}
        </a>

        {/* Zone 2: Clean single-line typography navigation */}
        <nav
          aria-label="主导航"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeSection === item.id ||
              (activeSection === 'post' && item.id === 'archives');
            return (
              <a
                key={item.id}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.path);
                }}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] rounded-sm ${
                  isActive
                    ? 'text-[#007C91] dark:text-[#00F0FF]'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1.2rem] h-[2px] bg-[#007C91] dark:bg-[#00F0FF] dark:shadow-[0_0_10px_#00F0FF]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300/90 bg-white/90 px-4 text-sm font-medium text-slate-800 transition-all hover:border-[#007C91]/70 hover:text-[#007C91] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] dark:border-[#1F3254] dark:bg-[#0B101E]/95 dark:text-slate-200 dark:hover:border-[#00F0FF]/75 dark:hover:text-[#00F0FF]"
            aria-label="全站搜索"
          >
            <Search className="h-4 w-4 shrink-0 text-[#007C91] dark:text-[#00F0FF]" />
            <span>搜索</span>
            <kbd className="hidden sm:inline font-mono text-[11px] text-slate-400 dark:text-slate-500">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300/90 bg-white/90 text-slate-800 md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] dark:border-[#1F3254] dark:bg-[#0B101E]/95 dark:text-slate-200"
            aria-label={mobileOpen ? '关闭菜单' : '打开菜单'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="移动端导航"
          className="border-t border-slate-300/85 bg-[#EEF2F7]/98 px-4 py-3 md:hidden dark:border-[#1B2742] dark:bg-[#05070D]/98"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.path);
                  }}
                  className={`flex h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#007C91]/12 text-[#007C91] dark:bg-[#00F0FF]/12 dark:text-[#00F0FF]'
                      : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-[#11192E]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
