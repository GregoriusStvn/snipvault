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
 * Displays a single developer snippet card with syntax-highlighted preview,
 * 1-click copy feedback, favorite toggle, and tag filtering.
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
    <article className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-xl p-5 flex flex-col gap-3.5 transition-colors min-w-0">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-3 min-w-0">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border"
              style={{
                color: langStyle.textVar,
                backgroundColor: langStyle.bgVar,
                borderColor: langStyle.borderVar,
              }}
            >
              {snippet.language}
            </span>
            <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
              {snippet.copyCount}x disalin
            </span>
          </div>

          <h3 className="text-[15px] sm:text-base font-semibold leading-snug tracking-[-0.01em] text-[var(--text-primary)] [overflow-wrap:anywhere]">
            {snippet.title}
          </h3>
        </div>

        {/* Action Icon Buttons (>= 44x44 touch targets) */}
        <div className="flex items-center gap-1 shrink-0 -mr-1.5 -mt-1.5">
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
              'min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg transition-colors',
              snippet.isFavorite
                ? 'text-[var(--warning)] hover:bg-[var(--bg-elevated)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]',
            ].join(' ')}
          >
            <Star
              className="w-4 h-4"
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
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
          >
            <Pencil className="w-4 h-4" aria-hidden="true" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={() => onDelete(snippet)}
            aria-label={`Hapus snippet ${snippet.title}`}
            title="Hapus snippet"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] transition-colors"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Optional 2-line Description */}
      {snippet.description ? (
        <p className="text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-2">
          {snippet.description}
        </p>
      ) : null}

      {/* High-Contrast Code Preview Panel */}
      <div className="relative rounded-lg bg-[var(--bg-code)] border border-[var(--border-subtle)] min-w-0">
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b border-[var(--border-subtle)]">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            {snippet.language}
          </span>
          <button
            type="button"
            onClick={handleCopyClick}
            aria-label={copied ? `Kode ${snippet.title} disalin` : `Salin kode ${snippet.title}`}
            className={[
              'min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-0 px-2.5 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors active:scale-[0.98]',
              copied
                ? 'bg-[var(--accent-soft)] text-[var(--success)] border border-[var(--accent)]'
                : 'bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] text-[var(--text-primary)] border border-[var(--border-subtle)]',
            ].join(' ')}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" strokeWidth={2} />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" strokeWidth={1.75} />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        <pre className="sv-scrollbar overflow-x-auto overflow-y-auto max-h-60 p-3.5 font-mono text-[13px] leading-[1.6] text-[var(--text-primary)]">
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

      {/* Footer Row: Clickable Tags + Updated Date */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 mt-auto">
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
                  'inline-flex items-center px-2 py-1 min-h-[28px] rounded-md font-mono text-xs transition-colors border',
                  isTagActive
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)] font-medium'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]',
                ].join(' ')}
              >
                #{tag}
              </button>
            );
          })}
          {overflowTagCount > 0 ? (
            <span className="inline-flex items-center px-2 py-1 min-h-[28px] rounded-md font-mono text-xs bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
              +{overflowTagCount}
            </span>
          ) : null}
        </div>

        {formattedDate ? (
          <time
            dateTime={snippet.updatedAt}
            className="font-mono text-[11px] tabular-nums text-[var(--text-muted)] shrink-0"
          >
            {formattedDate}
          </time>
        ) : null}
      </div>
    </article>
  );
});
