import type { RefObject } from 'react';
import { Menu, Moon, Plus, Search, Sun, X } from 'lucide-react';
import type { ThemeMode } from '../types/snippet';

interface TopBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNewSnippet: () => void;
  isSidebarOpen: boolean;
  onOpenSidebar: () => void;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
}

/**
 * Sticky translucent header with mobile drawer toggle, instant search bar,
 * theme switcher, and primary New Snippet CTA.
 */
export function TopBar({
  searchQuery,
  onSearchChange,
  searchInputRef,
  theme,
  onToggleTheme,
  onNewSnippet,
  isSidebarOpen,
  onOpenSidebar,
  menuButtonRef,
}: TopBarProps) {
  const isDark = theme === 'dark';

  return (
    <header className="sticky top-0 z-10 border-b border-[var(--border-subtle)] bg-[var(--bg-header)] backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2.5 sm:gap-3">
        {/* Mobile/Tablet Menu Trigger */}
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onOpenSidebar}
          aria-expanded={isSidebarOpen}
          aria-controls="sidebar-drawer"
          aria-label="Buka menu navigasi"
          className="lg:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[var(--text-primary)] shrink-0 transition-colors"
        >
          <Menu className="w-5 h-5" aria-hidden="true" strokeWidth={1.75} />
        </button>

        {/* Instant Search Input */}
        <div className="relative flex-1 min-w-0 max-w-xl">
          <Search
            className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
            strokeWidth={1.75}
          />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            aria-label="Cari snippet, perintah, atau tag"
            placeholder="Cari snippet atau #tag..."
            className={[
              'w-full min-h-[44px] pl-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] hover:border-[var(--border-strong)] focus:border-[var(--accent)] transition-colors',
              searchQuery ? 'pr-12 sm:pr-20' : 'pr-3 sm:pr-20',
            ].join(' ')}
          />

          {searchQuery ? (
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                searchInputRef.current?.focus();
              }}
              aria-label="Bersihkan pencarian"
              className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" strokeWidth={1.75} />
            </button>
          ) : (
            <kbd
              aria-hidden="true"
              className="hidden sm:inline-flex items-center gap-0.5 absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-mono text-[11px] font-medium text-[var(--text-muted)] pointer-events-none"
            >
              Ctrl K
            </kbd>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Ubah ke tema terang' : 'Ubah ke tema gelap'}
          title={isDark ? 'Mode Terang' : 'Mode Gelap'}
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0 transition-colors"
        >
          {isDark ? (
            <Sun className="w-4 h-4" aria-hidden="true" strokeWidth={1.75} />
          ) : (
            <Moon className="w-4 h-4" aria-hidden="true" strokeWidth={1.75} />
          )}
        </button>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={onNewSnippet}
          className="min-h-[44px] px-3.5 sm:px-4 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--text-on-accent)] text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors active:scale-[0.98]"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" strokeWidth={2.25} />
          <span className="hidden sm:inline">New Snippet</span>
          <span className="sm:hidden">Baru</span>
        </button>
      </div>
    </header>
  );
}
