import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import { Check, Info, Sparkles, X } from 'lucide-react';

export type ToastTone = 'info' | 'success' | 'accent';

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastContextValue {
  showToast: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2600);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-[4.5rem] left-1/2 z-50 flex w-[calc(100%-1.5rem)] max-w-sm -translate-x-1/2 flex-col gap-2 md:bottom-6 md:left-auto md:right-6 md:w-auto md:min-w-[240px] md:translate-x-0"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="cyber-toast-in cyber-chamfer pointer-events-auto flex items-center justify-between gap-3 border border-[#007C91]/55 bg-white/96 px-4 py-2.5 text-xs font-medium text-slate-900 shadow-lg backdrop-blur-md dark:border-[#00F0FF]/55 dark:bg-[#080D18]/96 dark:text-slate-100 dark:shadow-[0_0_24px_-6px_rgba(0,240,255,0.45)]"
          >
            <div className="flex items-center gap-2 min-w-0">
              {toast.tone === 'success' && (
                <Check className="h-3.5 w-3.5 shrink-0 text-[#007C91] dark:text-[#00F0FF]" />
              )}
              {toast.tone === 'accent' && (
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C91865] dark:text-[#FCEE0A]" />
              )}
              {toast.tone === 'info' && (
                <Info className="h-3.5 w-3.5 shrink-0 text-[#2563EB] dark:text-[#38BDF8]" />
              )}
              <span className="truncate">{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="关闭提示"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-slate-400 hover:text-slate-700 dark:hover:text-[#00F0FF]"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
