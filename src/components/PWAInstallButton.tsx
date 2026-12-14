import { useState } from 'react';
import { Check, Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { canInstall, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return (
      <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#007C91]/40 px-3 text-xs font-medium text-[#007C91] whitespace-nowrap dark:border-[#00F0FF]/45 dark:text-[#00F0FF]">
        <Check className="h-3.5 w-3.5" />
        <span>已安装桌面应用</span>
      </span>
    );
  }

  const handleClick = async () => {
    if (canInstall) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300/90 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:border-[#007C91]/60 hover:text-[#007C91] whitespace-nowrap dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]"
      >
        {isIOS ? <Share className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
        <span>安装离线应用</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="安装离线 PWA 应用说明"
          onClick={() => setShowGuide(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03050A]/84 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-slate-300 bg-white p-6 shadow-2xl dark:border-[#00F0FF]/40 dark:bg-[#0B101E]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-slate-950 dark:text-slate-50">
                添加到桌面（支持离线阅读）
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="关闭窗口"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#131E36]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {isIOS
                ? '在 Safari 浏览器底部点击「分享」图标，然后选择「添加到主屏幕」，即可作为独立应用全屏打开并缓存离线文章。'
                : '在浏览器地址栏右侧点击「安装应用」图标，或通过浏览器菜单选择「将站点安装为应用」，即可启用离线阅读与桌面快捷入口。'}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
