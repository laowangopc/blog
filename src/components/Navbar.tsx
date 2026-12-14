import { useState } from 'react';
import { Menu, Moon, Search, Sparkles, Sun, X } from 'lucide-react';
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
  dark: boolean;
  quietMode: boolean;
  onToggleTheme: () => void;
  onToggleQuietMode: () => void;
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

export function Navbar({
  activeSection,
  dark,
  quietMode,
  onToggleTheme,
  onToggleQuietMode,
  onNavigate,
  onOpenSearch,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-300/85 bg-[#EEF2F7]/95 backdrop-blur-md dark:border-[#1B2742]/90 dark:bg-[#05070D]/92">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-3.5 sm:h-16 sm:gap-6 sm:px-6 lg:px-8 xl:px-10">
        {/* Zone 1: Futuristic wordmark */}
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
                    className="absolute inset-x-0 -bottom-[1.2rem] h-[2px] bg-[#007C91] transition-all dark:bg-[#00F0FF] dark:shadow-[0_0_10px_#00F0FF]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Compact controls & Command Palette trigger */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex h-10 min-w-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300/90 bg-white/90 px-3 text-sm font-medium text-slate-800 transition-all hover:border-[#007C91]/70 hover:text-[#007C91] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] sm:px-3.5 dark:border-[#1F3254] dark:bg-[#0B101E]/95 dark:text-slate-200 dark:hover:border-[#00F0FF]/75 dark:hover:text-[#00F0FF]"
            aria-label="打开搜索与命令面板"
          >
            <Search className="h-4 w-4 shrink-0 text-[#007C91] dark:text-[#00F0FF]" />
            <span className="hidden sm:inline">命令 / 搜索</span>
            <span className="sm:hidden text-xs">搜索</span>
            <kbd className="hidden sm:inline font-mono text-[11px] text-slate-400 dark:text-slate-500">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={dark ? '切换到银翼白昼主题' : '切换到赛博暗夜主题'}
            title={dark ? '切换到银翼白昼' : '切换到赛博暗夜'}
            className="inline-flex h-10 w-10 min-w-[40px] items-center justify-center rounded-lg border border-slate-300/90 bg-white/90 text-slate-700 transition-colors hover:border-[#C91865]/60 hover:text-[#C91865] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] dark:border-[#1F3254] dark:bg-[#0B101E]/95 dark:text-slate-200 dark:hover:border-[#FCEE0A]/70 dark:hover:text-[#FCEE0A]"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleQuietMode}
            aria-pressed={quietMode}
            aria-label={quietMode ? '关闭静谧模式并恢复 3D 背景' : '开启静谧模式以关闭 3D 背景'}
            title={quietMode ? '静谧模式已开启（点击恢复 3D）' : '开启静谧模式（关闭 3D 节能）'}
            className={`hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] ${
              quietMode
                ? 'border-[#007C91]/70 bg-[#007C91]/12 text-[#007C91] dark:border-[#00F0FF]/70 dark:bg-[#00F0FF]/12 dark:text-[#00F0FF]'
                : 'border-slate-300/90 bg-white/90 text-slate-700 hover:border-[#007C91]/60 hover:text-[#007C91] dark:border-[#1F3254] dark:bg-[#0B101E]/95 dark:text-slate-300 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]'
            }`}
          >
            <Sparkles className={`h-4 w-4 ${quietMode ? 'opacity-45' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 min-w-[40px] items-center justify-center rounded-lg border border-slate-300/90 bg-white/90 text-slate-800 md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] dark:border-[#1F3254] dark:bg-[#0B101E]/95 dark:text-slate-200"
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
            <div className="mt-2 flex items-center gap-2 border-t border-slate-300/70 pt-3 dark:border-[#1B2742]">
              <button
                type="button"
                onClick={() => {
                  onToggleQuietMode();
                  setMobileOpen(false);
                }}
                className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300/90 bg-white text-xs font-medium text-slate-700 dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{quietMode ? '恢复 3D 背景' : '开启静谧模式'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('/studio')}
                className="flex h-10 flex-1 items-center justify-center rounded-lg border border-slate-300/90 bg-white text-xs font-medium text-slate-700 dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200"
              >
                创作台与书签
              </button>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
