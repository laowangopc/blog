import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 320);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="返回顶部"
      className="cyber-chamfer fixed bottom-[4.5rem] right-3.5 z-40 inline-flex h-11 w-11 items-center justify-center border border-[#007C91]/55 bg-white/94 text-[#007C91] shadow-lg backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-[#007C91] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] md:bottom-6 md:right-5 dark:border-[#00F0FF]/55 dark:bg-[#0B101E]/95 dark:text-[#00F0FF] dark:shadow-[0_0_20px_-6px_rgba(0,240,255,0.5)] dark:hover:bg-[#00F0FF] dark:hover:text-[#05070D]"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
