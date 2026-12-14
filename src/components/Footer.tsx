import { Moon, Rss, Sparkles, Sun } from 'lucide-react';
import { useBlog } from '../lib/blogStore';
import { SITE_PROFILE } from '../lib/posts';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  dark: boolean;
  quietMode: boolean;
  onToggleTheme: () => void;
  onToggleQuietMode: () => void;
  onNavigate: (path: string) => void;
}

export function Footer({
  dark,
  quietMode,
  onToggleTheme,
  onToggleQuietMode,
  onNavigate,
}: FooterProps) {
  const { posts, totalWordCount } = useBlog();

  return (
    <footer className="relative z-10 mt-16 border-t border-slate-300/85 bg-white/94 sm:mt-24 dark:border-[#1B2742] dark:bg-[#05070D]/94">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-3.5 pt-8 pb-24 sm:px-6 sm:pt-10 md:flex-row md:items-center md:justify-between md:pb-10 lg:px-8 xl:px-10">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-700 dark:text-slate-300">
            <span className="font-display font-bold tracking-wider text-slate-950 dark:text-[#00F0FF]">
              {SITE_PROFILE.brand}
            </span>
            <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
              /
            </span>
            <span>{SITE_PROFILE.subtitle}</span>
          </div>
          <p className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            © 2020–2026 {SITE_PROFILE.brand} · {posts.length} 篇文章 ·{' '}
            {(totalWordCount / 1000).toFixed(1)}k 字
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3.5 text-sm text-slate-600 dark:text-slate-400">
          <a
            href="/studio"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/studio');
            }}
            className="transition-colors hover:text-[#007C91] dark:hover:text-[#00F0FF] whitespace-nowrap"
          >
            创作台与书签
          </a>
          <a
            href="/rss.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-[#007C91] dark:hover:text-[#00F0FF] whitespace-nowrap"
          >
            <Rss className="h-3.5 w-3.5" />
            <span>RSS</span>
          </a>
          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/about');
            }}
            className="transition-colors hover:text-[#007C91] dark:hover:text-[#00F0FF] whitespace-nowrap"
          >
            关于
          </a>
          <a
            href={SITE_PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[#007C91] dark:hover:text-[#00F0FF] whitespace-nowrap"
          >
            GitHub
          </a>
          <PWAInstallButton />
          <button
            type="button"
            onClick={onToggleQuietMode}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
              quietMode
                ? 'border-[#007C91]/60 bg-[#007C91]/10 text-[#007C91] dark:border-[#00F0FF]/60 dark:bg-[#00F0FF]/12 dark:text-[#00F0FF]'
                : 'border-slate-300/90 bg-white text-slate-700 hover:border-[#007C91]/60 hover:text-[#007C91] dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{quietMode ? '静谧模式' : '3D 背景'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-300/90 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:border-[#007C91]/60 hover:text-[#007C91] whitespace-nowrap dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]"
          >
            {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span>{dark ? '银翼白昼' : '赛博暗夜'}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
