import type { RefObject } from 'react';
import { Menu, Moon, Plus, Search, Sun, Terminal, X } from 'lucide-react';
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
 * Sticky translucent header with mobile brand & drawer trigger, instant search bar,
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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
        {/* Mobile/Tablet Menu Trigger & Compact Brand (< 1024px) */}
        <div className="flex items-center gap-2.5 lg:hidden shrink-0">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={onOpenSidebar}
            aria-expanded={isSidebarOpen}
            aria-controls="sidebar-drawer"
            aria-label="Buka menu navigasi"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] text-[var(--text-primary)] shrink-0 transition-colors"
          >
            <Menu className="w-5 h-5" aria-hidden="true" strokeWidth={1.9} />
          </button>

          <div className="flex items-center gap-2 sm:hidden">
            <div className="w-7 h-7 rounded-md bg-[var(--accent)] flex items-center justify-center text-[var(--text-on-accent)] shrink-0">
              <Terminal className="w-4 h-4" aria-hidden="true" strokeWidth={2.25} />
            </div>
            <span className="text-base font-bold tracking-tight text-[var(--text-primary)]">
              SnipVault
            </span>
          </div>
        </div>

        {/* Instant Search Input */}
        <div className="order-last w-full sm:order-none sm:flex-1 min-w-0 sm:max-w-[460px] relative">
          <Search
            className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
            strokeWidth={1.75}
          />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            aria-label="Cari snippet, perintah, atau tag"
            placeholder="Cari snippet, perintah CLI, atau #tag..."
            className={[
              'w-full min-h-[44px] sm:min-h-[40px] pl-10 rounded-[10px] sm:rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 dark:bg-[var(--bg-canvas)] text-base sm:text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] hover:border-[var(--border-strong)] focus:border-[var(--accent)] transition-colors',
              searchQuery ? 'pr-12 sm:pr-20' : 'pr-3.5 sm:pr-20',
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
              className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] sm:min-h-[32px] sm:min-w-[32px] inline-flex items-center justify-center rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" strokeWidth={1.75} />
            </button>
          ) : (
            <kbd
              aria-hidden="true"
              className="hidden sm:inline-flex items-center gap-0.5 absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-[var(--bg-surface)] dark:bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-mono text-[11px] font-medium text-[var(--text-muted)] pointer-events-none"
            >
              Ctrl K
            </kbd>
          )}
        </div>

        {/* Right Controls: Theme Toggle + Primary CTA */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Ubah ke tema terang' : 'Ubah ke tema gelap'}
            title={isDark ? 'Mode Terang' : 'Mode Gelap'}
            className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] inline-flex items-center justify-center rounded-[10px] sm:rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0 transition-colors"
          >
            {isDark ? (
              <Sun className="w-4 h-4" aria-hidden="true" strokeWidth={1.75} />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" strokeWidth={1.75} />
            )}
          </button>

          <button
            type="button"
            onClick={onNewSnippet}
            className="min-h-[44px] sm:min-h-[36px] px-3.5 rounded-[10px] sm:rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--text-on-accent)] text-[13px] font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" strokeWidth={2.5} />
            <span className="hidden sm:inline">New Snippet</span>
            <span className="sm:hidden">Baru</span>
          </button>
        </div>
      </div>
    </header>
  );
}
