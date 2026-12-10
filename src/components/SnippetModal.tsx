import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { AlertCircle, X } from 'lucide-react';
import {
  SNIPPET_LANGUAGES,
  type Snippet,
  type SnippetDraft,
  type SnippetLanguage,
} from '../types/snippet';

interface SnippetModalProps {
  isOpen: boolean;
  editingSnippet: Snippet | null;
  onClose: () => void;
  onSave: (draft: SnippetDraft, editingId: string | null) => void;
}

interface ValidationErrors {
  title?: string;
  code?: string;
}

const MAX_TITLE_LENGTH = 80;
const MAX_DESCRIPTION_LENGTH = 140;

function parseTagsInput(raw: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];

  for (const part of raw.split(',')) {
    const cleaned = part.trim().replace(/^#+/, '').trim().toLowerCase();
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    tags.push(cleaned);
  }
  return tags;
}

/**
 * Native <dialog> modal for creating and editing snippets with compact 2-column rows,
 * inline validation, Ctrl/Cmd+Enter submit shortcut, backdrop dismissal, and focus restoration.
 */
export function SnippetModal({
  isOpen,
  editingSnippet,
  onClose,
  onSave,
}: SnippetModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const pointerDownTargetRef = useRef<EventTarget | null>(null);

  const headingId = useId();
  const titleId = useId();
  const titleErrorId = useId();
  const languageId = useId();
  const tagsId = useId();
  const descriptionId = useId();
  const codeId = useId();
  const codeErrorId = useId();

  const [title, setTitle] = useState('');
  const [language, setLanguage] = useState<SnippetLanguage>('Bash');
  const [tagsText, setTagsText] = useState('');
  const [description, setDescription] = useState('');
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      openerRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;

      if (editingSnippet) {
        setTitle(editingSnippet.title);
        setLanguage(editingSnippet.language);
        setTagsText(editingSnippet.tags.join(', '));
        setDescription(editingSnippet.description);
        setCode(editingSnippet.code);
      } else {
        setTitle('');
        setLanguage('Bash');
        setTagsText('');
        setDescription('');
        setCode('');
      }
      setErrors({});

      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) {
          dialog.showModal();
        }
      } else {
        dialog.setAttribute('open', '');
      }

      window.requestAnimationFrame(() => {
        titleInputRef.current?.focus();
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
  }, [isOpen, editingSnippet]);

  const handleClose = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    onClose();
  }, [onClose]);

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

  const submitForm = useCallback(() => {
    const trimmedTitle = title.trim();
    const trimmedCode = code.trim();
    const nextErrors: ValidationErrors = {};

    if (!trimmedTitle) {
      nextErrors.title = 'Judul snippet wajib diisi.';
    } else if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      nextErrors.title = `Judul maksimal ${MAX_TITLE_LENGTH} karakter.`;
    }

    if (!trimmedCode) {
      nextErrors.code = 'Kode atau perintah wajib diisi.';
    }

    if (nextErrors.title || nextErrors.code) {
      setErrors(nextErrors);
      return;
    }

    onSave(
      {
        title: trimmedTitle,
        language,
        tags: parseTagsInput(tagsText),
        description: description.trim().slice(0, MAX_DESCRIPTION_LENGTH),
        code,
      },
      editingSnippet?.id ?? null,
    );
  }, [title, language, tagsText, description, code, editingSnippet, onSave]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitForm();
  };

  const handleCodeKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      submitForm();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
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
          onClose();
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="open:flex flex-col m-auto w-[min(calc(100vw-2rem),40rem)] max-h-[min(90dvh,46rem)] rounded-2xl bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-strong)]/60 p-0 shadow-2xl"
    >
      <div className="flex items-start justify-between gap-3 px-6 py-5 border-b border-[var(--border-subtle)] shrink-0">
        <div className="space-y-1 min-w-0">
          <h1 id={headingId} className="text-lg font-bold tracking-[-0.015em]">
            {editingSnippet ? 'Edit Snippet' : 'Tambah Snippet Baru'}
          </h1>
          <p className="text-[13px] text-[var(--text-muted)]">
            {editingSnippet
              ? 'Perbarui detail atau isi perintah snippet ini.'
              : 'Simpan perintah atau potongan kode ke vault lokal'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Tutup modal snippet"
          className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col flex-1 min-h-0">
        <div className="sv-scrollbar overflow-y-auto p-6 space-y-4">
          {/* Row 1: Title + Language */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-8 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={titleId} className="text-xs font-medium text-[var(--text-secondary)]">
                  Judul Snippet <span className="text-[var(--danger)]">*</span>
                </label>
                <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                  {title.length}/{MAX_TITLE_LENGTH}
                </span>
              </div>
              <input
                ref={titleInputRef}
                id={titleId}
                type="text"
                autoFocus
                maxLength={MAX_TITLE_LENGTH}
                value={title}
                onChange={(event) => {
                  const nextValue = event.target.value;
                  setTitle(nextValue);
                  if (errors.title && nextValue.trim().length > 0) {
                    setErrors((prev) => ({ ...prev, title: undefined }));
                  }
                }}
                aria-invalid={errors.title ? true : undefined}
                aria-describedby={errors.title ? titleErrorId : undefined}
                placeholder="Docker Build Tanpa Cache"
                className={[
                  'w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-lg bg-[var(--bg-canvas)] border text-base sm:text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors',
                  errors.title
                    ? 'border-[var(--danger)]'
                    : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)] focus:border-[var(--accent)]',
                ].join(' ')}
              />
              {errors.title ? (
                <p
                  id={titleErrorId}
                  className="flex items-center gap-1.5 text-xs font-medium text-[var(--danger)]"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.title}</span>
                </p>
              ) : null}
            </div>

            <div className="sm:col-span-4 space-y-1.5">
              <label
                htmlFor={languageId}
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Bahasa / Kategori
              </label>
              <select
                id={languageId}
                value={language}
                onChange={(event) => setLanguage(event.target.value as SnippetLanguage)}
                className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] focus:border-[var(--accent)] text-base sm:text-[13px] font-medium text-[var(--text-primary)] transition-colors"
              >
                {SNIPPET_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Tags + Short Description */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor={tagsId}
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Tags (pisahkan koma)
              </label>
              <input
                id={tagsId}
                type="text"
                value={tagsText}
                onChange={(event) => setTagsText(event.target.value)}
                placeholder="docker, build, ci"
                className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] focus:border-[var(--accent)] font-mono text-base sm:text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={descriptionId}
                  className="text-xs font-medium text-[var(--text-secondary)]"
                >
                  Deskripsi Singkat
                </label>
                <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                  {description.length}/{MAX_DESCRIPTION_LENGTH}
                </span>
              </div>
              <input
                id={descriptionId}
                type="text"
                maxLength={MAX_DESCRIPTION_LENGTH}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Rebuild image dari nol tanpa layer cache."
                className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] focus:border-[var(--accent)] text-base sm:text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors"
              />
            </div>
          </div>

          {/* Row 3: Code Editor */}
          <div className="space-y-1.5">
            <label htmlFor={codeId} className="block text-xs font-medium text-[var(--text-secondary)]">
              Kode / Perintah <span className="text-[var(--danger)]">*</span>
            </label>
            <textarea
              id={codeId}
              rows={5}
              value={code}
              onKeyDown={handleCodeKeyDown}
              onChange={(event) => {
                const nextValue = event.target.value;
                setCode(nextValue);
                if (errors.code && nextValue.trim().length > 0) {
                  setErrors((prev) => ({ ...prev, code: undefined }));
                }
              }}
              aria-invalid={errors.code ? true : undefined}
              aria-describedby={errors.code ? codeErrorId : undefined}
              placeholder="Tempel perintah terminal atau potongan kode..."
              className={[
                'w-full p-3.5 rounded-lg bg-[var(--bg-code)] border font-mono text-base sm:text-[13px] leading-[1.6] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] resize-y transition-colors',
                errors.code
                  ? 'border-[var(--danger)]'
                  : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)] focus:border-[var(--accent)]',
              ].join(' ')}
            />
            {errors.code ? (
              <p
                id={codeErrorId}
                className="flex items-center gap-1.5 text-xs font-medium text-[var(--danger)]"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.code}</span>
              </p>
            ) : (
              <p className="text-xs text-[var(--text-muted)]">
                Gunakan <kbd className="font-mono text-[11px] px-1 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">Ctrl+Enter</kbd> untuk langsung menyimpan snippet.
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[var(--border-subtle)] shrink-0">
          <button
            type="button"
            onClick={handleClose}
            className="min-h-[44px] sm:min-h-[36px] px-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            className="min-h-[44px] sm:min-h-[36px] px-4 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--text-on-accent)] text-[13px] font-bold transition-colors active:scale-[0.98]"
          >
            {editingSnippet ? 'Simpan Perubahan' : 'Simpan Snippet'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
