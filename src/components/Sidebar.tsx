import { useEffect, useRef, type ChangeEvent, type RefObject } from 'react';
import {
  Download,
  Layers,
  RotateCcw,
  Star,
  Terminal,
  Upload,
  X,
} from 'lucide-react';
import type { TagCount } from '../hooks/useSnippets';
import { SNIPPET_LANGUAGES, type FilterView } from '../types/snippet';
import { LANGUAGE_STYLES } from './languageStyles';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
  activeView: FilterView;
  onSelectView: (view: FilterView) => void;
  activeTag: string | null;
  onToggleTag: (tag: string) => void;
  onResetFilters: () => void;
  totalCount: number;
  favoriteCount: number;
  languageCounts: Record<string, number>;
  topTags: TagCount[];
  onExport: () => void;
  onImportFile: (file: File) => void;
  onResetStarterPack: () => void;
}

/**
 * Persistent 264px desktop rail and accessible slide-over mobile drawer (< 1024px).
 */
export function Sidebar({
  isOpen,
  onClose,
  menuButtonRef,
  activeView,
  onSelectView,
  activeTag,
  onToggleTag,
  onResetFilters,
  totalCount,
  favoriteCount,
  languageCounts,
  topTags,
  onExport,
  onImportFile,
  onResetStarterPack,
}: SidebarProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      closeButtonRef.current?.focus();
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      menuButtonRef.current?.focus();
    }
  }, [isOpen, menuButtonRef]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleSelectView = (view: FilterView) => {
    onSelectView(view);
    if (isOpen) onClose();
  };

  const handleToggleTag = (tag: string) => {
    onToggleTag(tag);
    if (isOpen) onClose();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImportFile(file);
    }
    event.target.value = '';
  };

  const navItemClass = (isActive: boolean) =>
    [
      'relative w-full flex items-center justify-between px-3 min-h-[44px] lg:min-h-[38px] rounded-lg text-sm font-medium transition-colors text-left',
      isActive
        ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]',
    ].join(' ');

  return (
    <>
      {/* Mobile/Tablet backdrop */}
      {isOpen ? (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-[2px] lg:hidden transition-opacity"
        />
      ) : null}

      <aside
        id="sidebar-drawer"
        aria-label="Navigasi utama SnipVault"
        className={[
          'fixed inset-y-0 left-0 z-40 w-[min(85vw,300px)] bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] flex flex-col transition-transform duration-200 ease-out',
          'lg:static lg:z-0 lg:w-[264px] lg:shrink-0 lg:translate-x-0 lg:visible',
          isOpen ? 'translate-x-0 visible' : '-translate-x-full invisible lg:visible',
        ].join(' ')}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-2 px-4 py-3.5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--accent)] shrink-0">
              <Terminal className="w-4 h-4" aria-hidden="true" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold tracking-tight text-[var(--text-primary)] truncate">
                SnipVault
              </p>
              <p className="text-xs text-[var(--text-muted)] truncate">
                Developer Snippet Vault
              </p>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup navigasi"
            className="lg:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Navigation Body */}
        <div className="flex-1 overflow-y-auto sv-scrollbar px-3 py-4 space-y-6">
          {/* Koleksi */}
          <section aria-labelledby="sidebar-collections-heading">
            <h2
              id="sidebar-collections-heading"
              className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
            >
              Koleksi
            </h2>
            <nav className="space-y-1">
              <button
                type="button"
                onClick={() => handleSelectView('all')}
                aria-current={activeView === 'all' ? 'page' : undefined}
                className={navItemClass(activeView === 'all')}
              >
                {activeView === 'all' ? (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-[var(--accent)]"
                  />
                ) : null}
                <span className="flex items-center gap-2.5 min-w-0">
                  <Layers className="w-4 h-4 shrink-0" aria-hidden="true" strokeWidth={1.75} />
                  <span className="truncate">Semua Snippet</span>
                </span>
                <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                  {totalCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectView('favorites')}
                aria-current={activeView === 'favorites' ? 'page' : undefined}
                className={navItemClass(activeView === 'favorites')}
              >
                {activeView === 'favorites' ? (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-[var(--accent)]"
                  />
                ) : null}
                <span className="flex items-center gap-2.5 min-w-0">
                  <Star className="w-4 h-4 shrink-0" aria-hidden="true" strokeWidth={1.75} />
                  <span className="truncate">Favorit</span>
                </span>
                <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                  {favoriteCount}
                </span>
              </button>
            </nav>
          </section>

          {/* Bahasa & Tools */}
          <section aria-labelledby="sidebar-languages-heading">
            <h2
              id="sidebar-languages-heading"
              className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
            >
              Bahasa &amp; Tools
            </h2>
            <div className="space-y-1">
              {SNIPPET_LANGUAGES.map((language) => {
                const count = languageCounts[language] ?? 0;
                const isActive = activeView === language;
                const langStyle = LANGUAGE_STYLES[language];

                return (
                  <button
                    key={language}
                    type="button"
                    onClick={() => handleSelectView(isActive ? 'all' : language)}
                    aria-pressed={isActive}
                    className={navItemClass(isActive)}
                  >
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-[var(--accent)]"
                      />
                    ) : null}
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: langStyle.textVar }}
                      />
                      <span className="truncate">{language}</span>
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Tag Populer */}
          <section aria-labelledby="sidebar-tags-heading">
            <div className="flex items-center justify-between px-3 mb-2">
              <h2
                id="sidebar-tags-heading"
                className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
              >
                Tag Populer
              </h2>
              {activeTag !== null || activeView !== 'all' ? (
                <button
                  type="button"
                  onClick={() => {
                    onResetFilters();
                    if (isOpen) onClose();
                  }}
                  className="text-xs font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] min-h-[32px] px-1.5 rounded transition-colors"
                >
                  Reset
                </button>
              ) : null}
            </div>

            {topTags.length === 0 ? (
              <p className="px-3 text-xs text-[var(--text-muted)]">Belum ada tag.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5 px-2">
                {topTags.map(({ tag }) => {
                  const isTagActive = activeTag === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleToggleTag(tag)}
                      aria-pressed={isTagActive}
                      className={[
                        'inline-flex items-center px-2.5 py-1.5 min-h-[36px] lg:min-h-[28px] rounded-md font-mono text-xs transition-colors border',
                        isTagActive
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)] font-medium'
                          : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]',
                      ].join(' ')}
                    >
                      #{tag}
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Footer Actions */}
        <div className="p-3 border-t border-[var(--border-subtle)] space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onExport();
                if (isOpen) onClose();
              }}
              className="min-h-[44px] lg:min-h-[38px] px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" strokeWidth={1.75} />
              <span>Export</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] lg:min-h-[38px] px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" strokeWidth={1.75} />
              <span>Import</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              aria-label="Pilih file JSON untuk diimpor"
              onChange={handleFileChange}
              className="sr-only"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              onResetStarterPack();
              if (isOpen) onClose();
            }}
            className="w-full min-h-[44px] lg:min-h-[36px] px-3 rounded-lg border border-[var(--border-subtle)] bg-transparent hover:bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" strokeWidth={1.75} />
            <span>Reset Data Contoh</span>
          </button>
        </div>
      </aside>
    </>
  );
}
