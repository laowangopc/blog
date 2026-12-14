import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || '发生了意外错误',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App ErrorBoundary caught:', error, info);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#05070D] p-6 text-slate-100">
        <div className="w-full max-w-lg rounded-lg border border-[#00F0FF]/40 bg-[#0B101E] p-8 space-y-4">
          <h1 className="font-display text-xl font-bold text-[#00F0FF]">
            页面加载遇到异常
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            可能是网络波动或权限校验失败导致，请刷新页面重试。
          </p>
          <p className="rounded bg-[#05070D] p-3 font-mono text-xs text-slate-400 break-all">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="cyber-chamfer inline-flex h-10 items-center bg-[#FCEE0A] px-5 text-sm font-semibold text-[#05070D]"
          >
            重新加载
          </button>
        </div>
      </div>
    );
  }
}
