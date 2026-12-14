import { Archive, FolderKanban, Home, Tag, User } from 'lucide-react';
import type { NavSection } from './Navbar';

interface MobileBottomNavProps {
  activeSection: NavSection;
  onNavigate: (path: string) => void;
}

const MOBILE_TABS: Array<{
  id: NavSection;
  label: string;
  path: string;
  icon: typeof Home;
}> = [
  { id: 'home', label: '首页', path: '/', icon: Home },
  { id: 'archives', label: '归档', path: '/archives', icon: Archive },
  { id: 'categories', label: '分类', path: '/categories', icon: FolderKanban },
  { id: 'tags', label: '标签', path: '/tags', icon: Tag },
  { id: 'about', label: '关于', path: '/about', icon: User },
];

export function MobileBottomNav({
  activeSection,
  onNavigate,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="移动端底部导航"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-300/90 bg-[#EEF2F7]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] md:hidden dark:border-[#1B2742]/95 dark:bg-[#05070D]/95"
    >
      <div className="grid h-14 grid-cols-5 items-center px-1">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            activeSection === tab.id ||
            (activeSection === 'post' && tab.id === 'archives');
          return (
            <a
              key={tab.id}
              href={tab.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(tab.path);
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] ${
                isActive
                  ? 'text-[#007C91] dark:text-[#00F0FF]'
                  : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-[2px] w-7 rounded-full bg-[#007C91] dark:bg-[#00F0FF] dark:shadow-[0_0_8px_#00F0FF]"
                />
              )}
              <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.25 : 1.8} />
              <span className="text-[11px] font-medium leading-none">
                {tab.label}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
