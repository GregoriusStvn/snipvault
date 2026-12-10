import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastItem } from '../types/snippet';

interface ToastProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

const AUTO_DISMISS_MS = 3500;

interface SingleToastProps {
  toast: ToastItem;
  onDismiss: (id: string) => void;
}

function SingleToast({ toast, onDismiss }: SingleToastProps) {
  const [isPaused, setIsPaused] = useState(false);
  const remainingRef = useRef<number>(AUTO_DISMISS_MS);
  const startedAtRef = useRef<number | null>(null);

  useEffect(() => {
    if (toast.type === 'error' || isPaused) {
      return;
    }

    startedAtRef.current = Date.now();
    const timerId = window.setTimeout(() => {
      onDismiss(toast.id);
    }, remainingRef.current);

    return () => {
      window.clearTimeout(timerId);
      if (startedAtRef.current !== null) {
        const elapsed = Date.now() - startedAtRef.current;
        remainingRef.current = Math.max(0, remainingRef.current - elapsed);
        startedAtRef.current = null;
      }
    };
  }, [toast.id, toast.type, isPaused, onDismiss]);

  const iconColor =
    toast.type === 'error'
      ? 'text-[var(--danger)]'
      : toast.type === 'success'
        ? 'text-[var(--success)]'
        : 'text-[var(--accent)]';

  const IconComponent =
    toast.type === 'error' ? AlertCircle : toast.type === 'success' ? CheckCircle2 : Info;

  const borderColor =
    toast.type === 'error'
      ? 'border-[var(--danger)]'
      : toast.type === 'success'
        ? 'border-[var(--accent)]'
        : 'border-[var(--border-strong)]';

  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className={`pointer-events-auto flex items-center gap-3 w-[min(calc(100vw-2rem),22rem)] px-4 py-3 rounded-xl bg-[var(--bg-surface)] dark:bg-[var(--bg-elevated)] border ${borderColor} shadow-xl text-[13px] font-medium text-[var(--text-primary)]`}
    >
      <IconComponent className={`w-4 h-4 shrink-0 ${iconColor}`} aria-hidden="true" strokeWidth={2} />
      <p className="flex-1 min-w-0 text-sm leading-snug">{toast.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Tutup notifikasi"
        className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] -mr-1 inline-flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors shrink-0"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * Top-layer popover="manual" toast notification stack with hover/focus pause
 * and screen-reader ARIA live region fallback.
 */
export function Toast({ toasts, onDismiss }: ToastProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current as (HTMLDivElement & {
      showPopover?: () => void;
      hidePopover?: () => void;
    }) | null;
    if (!el) return;

    try {
      if (toasts.length > 0 && typeof el.showPopover === 'function') {
        el.showPopover();
      } else if (toasts.length === 0 && typeof el.hidePopover === 'function') {
        el.hidePopover();
      }
    } catch {
      // Fallback safely when popover API or polyfill isn't attached
    }
  }, [toasts.length]);

  const latestPoliteMessage =
    [...toasts].reverse().find((item) => item.type !== 'error')?.message ?? '';

  return (
    <>
      <div
        ref={containerRef}
        role="region"
        aria-label="Notifikasi"
        {...({ popover: 'manual' } as Record<string, string>)}
        className="fixed bottom-4 right-4 left-auto top-auto flex flex-col items-end gap-2 pointer-events-none z-50"
      >
        {toasts.map((toast) => (
          <SingleToast key={toast.id} toast={toast} onDismiss={onDismiss} />
        ))}
      </div>

      {/* Screen-reader polite live region fallback */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {latestPoliteMessage}
      </div>
    </>
  );
}
