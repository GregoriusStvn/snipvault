import { useCallback, useEffect, useId, useRef, type PointerEvent } from 'react';
import { AlertTriangle } from 'lucide-react';
import type { Snippet } from '../types/snippet';

interface ConfirmDeleteModalProps {
  snippet: Snippet | null;
  onCancel: () => void;
  onConfirm: (snippet: Snippet) => void;
}

/**
 * Native <dialog> confirmation modal for deleting a snippet,
 * placing autofocus safely on the Cancel button.
 */
export function ConfirmDeleteModal({
  snippet,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const pointerDownTargetRef = useRef<EventTarget | null>(null);

  const headingId = useId();
  const descriptionId = useId();
  const isOpen = snippet !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      openerRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;

      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) {
          dialog.showModal();
        }
      } else {
        dialog.setAttribute('open', '');
      }

      window.requestAnimationFrame(() => {
        cancelButtonRef.current?.focus();
      });
    } else {
      if (typeof dialog.close === 'function') {
        if (dialog.open) {
          dialog.close();
        }
      } else {
        dialog.removeAttribute('open');
      }
      dialog.returnValue = '';

      if (openerRef.current && openerRef.current.isConnected) {
        openerRef.current.focus();
      }
      openerRef.current = null;
    }
  }, [isOpen]);

  const handleClose = useCallback(() => {
    if (dialogRef.current) {
      dialogRef.current.returnValue = '';
    }
    onCancel();
  }, [onCancel]);

  const handlePointerDown = (event: PointerEvent<HTMLDialogElement>) => {
    pointerDownTargetRef.current = event.target;
  };

  const handlePointerUp = (event: PointerEvent<HTMLDialogElement>) => {
    if (
      pointerDownTargetRef.current === dialogRef.current &&
      event.target === dialogRef.current
    ) {
      handleClose();
    }
    pointerDownTargetRef.current = null;
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      aria-describedby={descriptionId}
      {...({ closedby: 'any' } as Record<string, string>)}
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = '';
        }
        if (isOpen) {
          onCancel();
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="open:flex flex-col m-auto w-[min(calc(100vw-2rem),26rem)] rounded-xl bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] p-0 shadow-2xl"
    >
      <div className="p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[var(--danger-soft)] text-[var(--danger)] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" strokeWidth={1.75} />
          </div>
          <div className="space-y-1 min-w-0">
            <h1 id={headingId} className="text-lg font-semibold tracking-[-0.015em]">
              Hapus Snippet?
            </h1>
            <p id={descriptionId} className="text-sm text-[var(--text-secondary)]">
              {snippet ? (
                <>
                  Snippet <strong className="font-semibold text-[var(--text-primary)]">&ldquo;{snippet.title}&rdquo;</strong> akan dihapus permanen dari penyimpanan lokal browser.
                </>
              ) : (
                'Snippet akan dihapus permanen dari penyimpanan lokal browser.'
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            ref={cancelButtonRef}
            type="button"
            autoFocus
            onClick={handleClose}
            className="min-h-[44px] px-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] text-sm font-medium text-[var(--text-primary)] transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              if (snippet) {
                onConfirm(snippet);
              }
            }}
            className="min-h-[44px] px-4 rounded-lg bg-[var(--danger)] hover:opacity-90 text-white dark:text-slate-950 font-semibold text-sm transition-opacity"
          >
            Ya, Hapus
          </button>
        </div>
      </div>
    </dialog>
  );
}
