import type { MouseEvent, ReactNode } from 'react';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function SpotlightCard({
  children,
  className = '',
  onClick,
}: SpotlightCardProps) {
  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onClick={onClick}
      className={`spotlight-card rounded-lg border border-slate-300/85 bg-white/94 transition-colors hover:border-[#007C91]/60 hover:shadow-[0_12px_32px_-16px_rgba(0,124,145,0.28)] dark:border-[#1B2742] dark:bg-[#0B101E]/92 dark:hover:border-[#00F0FF]/60 dark:hover:shadow-[0_0_28px_-12px_rgba(0,240,255,0.35)] ${className}`}
    >
      {children}
    </div>
  );
}
