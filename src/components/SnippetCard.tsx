import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Pencil, Star, Trash2 } from 'lucide-react';
import type { Snippet } from '../types/snippet';
import { tokenizeCode, type TokenType } from '../utils/highlight';
import { LANGUAGE_STYLES } from './languageStyles';

interface SnippetCardProps {
  snippet: Snippet;
  activeTag: string | null;
  onCopy: (snippet: Snippet) => void;
  onToggleFavorite: (snippet: Snippet) => void;
  onEdit: (snippet: Snippet) => void;
  onDelete: (snippet: Snippet) => void;
  onTagClick: (tag: string) => void;
}

const TOKEN_COLOR_MAP: Record<TokenType, string | undefined> = {
  plain: undefined,
  keyword: 'var(--syntax-keyword)',
  string: 'var(--syntax-string)',
  comment: 'var(--syntax-comment)',
  number: 'var(--syntax-number)',
  flag: 'var(--syntax-flag)',
  command: 'var(--syntax-command)',
};

const MAX_VISIBLE_TAGS = 4;

function formatShortDate(isoString: string): string {
  const parsed = Date.parse(isoString);
  if (Number.isNaN(parsed)) return '';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(parsed);
  } catch {
    return isoString.slice(0, 10);
  }
}

/**
 * Displays a single developer snippet card matching the FigCraft workbench layout:
 * badge + boxed actions header, clean code well, clickable tags, and prominent Copy CTA.
 */
export const SnippetCard = memo(function SnippetCard({
  snippet,
  activeTag,
  onCopy,
  onToggleFavorite,
  onEdit,
  onDelete,
  onTagClick,
}: SnippetCardProps) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const tokens = useMemo(
    () => tokenizeCode(snippet.code, snippet.language),
    [snippet.code, snippet.language],
  );

  const langStyle = LANGUAGE_STYLES[snippet.language];
  const visibleTags = snippet.tags.slice(0, MAX_VISIBLE_TAGS);
  const overflowTagCount = Math.max(0, snippet.tags.length - MAX_VISIBLE_TAGS);
  const formattedDate = formatShortDate(snippet.updatedAt);

  const handleCopyClick = () => {
    onCopy(snippet);
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 1500);
  };

  return (
    <article
      className={[
        'bg-[var(--bg-surface)] border rounded-xl p-4 sm:p-5 flex flex-col gap-3.5 transition-colors min-w-0',
        copied
          ? 'border-[var(--accent)]'
          : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]',
      ].join(' ')}
    >
      {/* Card Header Row: Badge + Stats on left, Boxed Icon Actions on right */}
      <div className="flex items-center justify-between gap-2 min-w-0">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span
            className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border shrink-0"
            style={{
              color: langStyle.textVar,
              backgroundColor: langStyle.bgVar,
              borderColor: langStyle.borderVar,
            }}
          >
            {snippet.language}
          </span>
          <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
            {snippet.copyCount}&times; disalin
          </span>
          {formattedDate ? (
            <time
              dateTime={snippet.updatedAt}
              className="hidden sm:inline font-mono text-[11px] tabular-nums text-[var(--text-muted)]"
            >
              &bull; {formattedDate}
            </time>
          ) : null}
        </div>

        {/* Boxed Action Icon Buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onToggleFavorite(snippet)}
            aria-pressed={snippet.isFavorite}
            aria-label={
              snippet.isFavorite
                ? `Hapus ${snippet.title} dari favorit`
                : `Tandai ${snippet.title} sebagai favorit`
            }
            title={snippet.isFavorite ? 'Hapus dari favorit' : 'Tandai favorit'}
            className={[
              'min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] inline-flex items-center justify-center rounded-lg border transition-colors',
              snippet.isFavorite
                ? 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--warning)]'
                : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text-primary)]',
            ].join(' ')}
          >
            <Star
              className="w-4 h-4 sm:w-[15px] sm:h-[15px]"
              aria-hidden="true"
              strokeWidth={1.75}
              fill={snippet.isFavorite ? 'currentColor' : 'none'}
            />
          </button>

          <button
            type="button"
            onClick={() => onEdit(snippet)}
            aria-label={`Edit snippet ${snippet.title}`}
            title="Edit snippet"
            className="min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Pencil className="w-4 h-4 sm:w-[15px] sm:h-[15px]" aria-hidden="true" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={() => onDelete(snippet)}
            aria-label={`Hapus snippet ${snippet.title}`}
            title="Hapus snippet"
            className="min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--danger)] hover:bg-[var(--danger-soft)] text-[var(--danger)] transition-colors"
          >
            <Trash2 className="w-4 h-4 sm:w-[15px] sm:h-[15px]" aria-hidden="true" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Title & Optional Description */}
      <div className="space-y-1 min-w-0">
        <h3 className="text-[15px] sm:text-base font-bold leading-snug tracking-[-0.01em] text-[var(--text-primary)] [overflow-wrap:anywhere]">
          {snippet.title}
        </h3>
        {snippet.description ? (
          <p className="text-[13px] leading-relaxed text-[var(--text-muted)] line-clamp-2">
            {snippet.description}
          </p>
        ) : null}
      </div>

      {/* High-Contrast Code Well */}
      <div className="rounded-lg bg-[var(--bg-code)] border border-[var(--border-subtle)] min-w-0">
        <pre className="sv-scrollbar overflow-x-auto overflow-y-auto max-h-56 p-3.5 font-mono text-[12.5px] leading-[1.6] text-[var(--text-primary)]">
          <code>
            {tokens.map((token, index) => {
              const color = TOKEN_COLOR_MAP[token.type];
              return (
                <span
                  key={index}
                  style={color ? { color } : undefined}
                  className={token.type === 'comment' ? 'italic' : undefined}
                >
                  {token.text}
                </span>
              );
            })}
          </code>
        </pre>
      </div>

      {/* Footer Row: Clickable Tags + Prominent Copy CTA */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5 mt-auto">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          {visibleTags.map((tag) => {
            const isTagActive = activeTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => onTagClick(tag)}
                aria-pressed={isTagActive}
                className={[
                  'inline-flex items-center px-2 py-1 min-h-[28px] rounded-md font-mono text-[11px] transition-colors border',
                  isTagActive
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)] font-bold'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]',
                ].join(' ')}
              >
                #{tag}
              </button>
            );
          })}
          {overflowTagCount > 0 ? (
            <span className="inline-flex items-center px-2 py-1 min-h-[28px] rounded-md font-mono text-[11px] bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
              +{overflowTagCount}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={handleCopyClick}
          aria-label={copied ? `Kode ${snippet.title} disalin` : `Salin kode ${snippet.title}`}
          className={[
            'min-h-[44px] sm:min-h-[36px] px-3.5 rounded-lg text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors active:scale-[0.98] border',
            copied
              ? 'bg-[var(--accent)] text-[var(--text-on-accent)] border-[var(--accent)]'
              : 'bg-[var(--bg-surface)] dark:bg-[var(--bg-elevated)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)]',
          ].join(' ')}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" strokeWidth={2.5} />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" strokeWidth={1.9} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
});
