import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-lg border border-[#FCEE0A]/60 bg-[#0B101E]/95 px-4 py-2.5 text-xs font-medium text-[#FCEE0A] shadow-lg"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      <span>当前处于离线模式，已缓存文章仍可正常浏览</span>
    </div>
  );
}
