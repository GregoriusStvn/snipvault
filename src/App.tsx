import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FileCode2, Plus, RotateCcw, Search, X } from 'lucide-react';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { Sidebar } from './components/Sidebar';
import { SnippetCard } from './components/SnippetCard';
import { SnippetModal } from './components/SnippetModal';
import { Toast } from './components/Toast';
import { TopBar } from './components/TopBar';
import { useSnippets } from './hooks/useSnippets';
import { useTheme } from './hooks/useTheme';
import { SNIPPET_LANGUAGES, type Snippet, type SnippetDraft, type SortOption, type ToastItem } from './types/snippet';
import { copyToClipboard } from './utils/clipboard';
import { exportSnippetsToJson } from './utils/storage';

const MAX_TOASTS = 4;

export function App() {
  const {
    snippets,
    filteredSnippets,
    activeView,
    setActiveView,
    activeTag,
    setActiveTag,
    toggleTag,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    languageCounts,
    favoriteCount,
    topTags,
    addSnippet,
    updateSnippet,
    deleteSnippet,
    toggleFavorite,
    incrementCopyCount,
    importFromJsonText,
    resetToStarterPack,
    resetFilters,
  } = useSnippets();

  const { theme, toggleTheme } = useTheme();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSnippetModalOpen, setIsSnippetModalOpen] = useState(false);
  const [editingSnippet, setEditingSnippet] = useState<Snippet | null>(null);
  const [deletingSnippet, setDeletingSnippet] = useState<Snippet | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const toastCounterRef = useRef(0);

  const pushToast = useCallback((message: string, type: ToastItem['type'] = 'info') => {
    toastCounterRef.current += 1;
    const id = `toast-${Date.now().toString(36)}-${toastCounterRef.current}`;
    setToasts((prev) => [...prev.slice(-(MAX_TOASTS - 1)), { id, message, type }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Global Ctrl/Cmd + K and Escape on search input
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }

      if (
        event.key === 'Escape' &&
        !isSnippetModalOpen &&
        !deletingSnippet &&
        !isSidebarOpen &&
        document.activeElement === searchInputRef.current
      ) {
        if (searchQuery.trim().length > 0) {
          event.preventDefault();
          setSearchQuery('');
        } else {
          searchInputRef.current?.blur();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSnippetModalOpen, deletingSnippet, isSidebarOpen, searchQuery, setSearchQuery]);

  const handleOpenCreateModal = useCallback(() => {
    setEditingSnippet(null);
    setIsSnippetModalOpen(true);
  }, []);

  const handleOpenEditModal = useCallback((snippet: Snippet) => {
    setEditingSnippet(snippet);
    setIsSnippetModalOpen(true);
  }, []);

  const handleCloseSnippetModal = useCallback(() => {
    setIsSnippetModalOpen(false);
    setEditingSnippet(null);
  }, []);

  const handleSaveSnippet = useCallback(
    (draft: SnippetDraft, editingId: string | null) => {
      if (editingId) {
        updateSnippet(editingId, draft);
        pushToast('Perubahan snippet disimpan.', 'success');
      } else {
        addSnippet(draft);
        pushToast('Snippet baru ditambahkan.', 'success');
      }
      setIsSnippetModalOpen(false);
      setEditingSnippet(null);
    },
    [addSnippet, updateSnippet, pushToast],
  );

  const handleCopySnippet = useCallback(
    async (snippet: Snippet) => {
      const ok = await copyToClipboard(snippet.code);
      if (ok) {
        incrementCopyCount(snippet.id);
        pushToast(`"${snippet.title}" disalin ke clipboard.`, 'success');
      } else {
        pushToast('Gagal menyalin ke clipboard.', 'error');
      }
    },
    [incrementCopyCount, pushToast],
  );

  const handleToggleFavorite = useCallback(
    (snippet: Snippet) => {
      const nextFav = toggleFavorite(snippet.id);
      pushToast(
        nextFav ? `"${snippet.title}" ditandai favorit.` : `"${snippet.title}" dihapus dari favorit.`,
        'info',
      );
    },
    [toggleFavorite, pushToast],
  );

  const handleConfirmDelete = useCallback(
    (snippet: Snippet) => {
      deleteSnippet(snippet.id);
      setDeletingSnippet(null);
      pushToast(`Snippet "${snippet.title}" dihapus.`, 'info');
    },
    [deleteSnippet, pushToast],
  );

  const handleExport = useCallback(() => {
    if (snippets.length === 0) {
      pushToast('Tidak ada snippet untuk diekspor.', 'info');
      return;
    }
    try {
      exportSnippetsToJson(snippets);
      pushToast(`Berhasil mengekspor ${snippets.length} snippet ke JSON.`, 'success');
    } catch {
      pushToast('Gagal mengekspor file JSON.', 'error');
    }
  }, [snippets, pushToast]);

  const handleImportFile = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const result = importFromJsonText(text);
        const skippedNote =
          result.skipped > 0 ? ` (${result.skipped} entri tidak valid dilewati)` : '';
        pushToast(`Berhasil mengimpor ${result.added} snippet${skippedNote}.`, 'success');
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Gagal mengimpor file JSON.';
        pushToast(message, 'error');
      }
    },
    [importFromJsonText, pushToast],
  );

  const handleResetStarterPack = useCallback(() => {
    resetToStarterPack();
    resetFilters();
    pushToast('Data contoh berhasil dipulihkan.', 'info');
  }, [resetToStarterPack, resetFilters, pushToast]);

  const viewTitle = useMemo(() => {
    if (activeView === 'all') return 'Semua Snippet';
    if (activeView === 'favorites') return 'Favorit';
    return `${activeView} Snippets`;
  }, [activeView]);

  const hasSearchOrTag = activeTag !== null || searchQuery.trim().length > 0;
  const hasActiveFilters = activeView !== 'all' || hasSearchOrTag;

  const mobileQuickLanguages = useMemo(
    () => SNIPPET_LANGUAGES.filter((lang) => (languageCounts[lang] ?? 0) > 0),
    [languageCounts],
  );

  return (
    <div className="min-h-dvh flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-[var(--accent)] focus:text-[var(--text-on-accent)] focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        Lewati ke konten utama
      </a>

      {/* Persistent Desktop Rail / Mobile Slide-Over Drawer */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        menuButtonRef={menuButtonRef}
        activeView={activeView}
        onSelectView={setActiveView}
        activeTag={activeTag}
        onToggleTag={toggleTag}
        onResetFilters={resetFilters}
        totalCount={snippets.length}
        favoriteCount={favoriteCount}
        languageCounts={languageCounts}
        topTags={topTags}
        onExport={handleExport}
        onImportFile={handleImportFile}
        onResetStarterPack={handleResetStarterPack}
      />

      {/* Main Workspace (inert while mobile drawer is open) */}
      <div
        inert={isSidebarOpen ? true : undefined}
        className="flex-1 flex flex-col min-w-0"
      >
        <TopBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchInputRef={searchInputRef}
          theme={theme}
          onToggleTheme={toggleTheme}
          onNewSnippet={handleOpenCreateModal}
          isSidebarOpen={isSidebarOpen}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          menuButtonRef={menuButtonRef}
        />

        <main
          id="main-content"
          className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5"
        >
          {/* Mobile Quick Filter Pills (< 1024px) */}
          <div
            role="navigation"
            aria-label="Filter cepat"
            className="lg:hidden -mx-4 px-4 flex items-center gap-2 overflow-x-auto sv-scrollbar pb-1"
          >
            <button
              type="button"
              onClick={() => setActiveView('all')}
              aria-pressed={activeView === 'all'}
              className={[
                'min-h-[44px] px-3.5 rounded-[10px] text-xs font-semibold shrink-0 border transition-colors',
                activeView === 'all'
                  ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-bold'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]',
              ].join(' ')}
            >
              Semua ({snippets.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveView('favorites')}
              aria-pressed={activeView === 'favorites'}
              className={[
                'min-h-[44px] px-3.5 rounded-[10px] text-xs font-medium shrink-0 border transition-colors',
                activeView === 'favorites'
                  ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-bold'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]',
              ].join(' ')}
            >
              Favorit ({favoriteCount})
            </button>
            {mobileQuickLanguages.map((lang) => {
              const isLangActive = activeView === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setActiveView(isLangActive ? 'all' : lang)}
                  aria-pressed={isLangActive}
                  className={[
                    'min-h-[44px] px-3.5 rounded-[10px] text-xs font-medium shrink-0 border transition-colors',
                    isLangActive
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-bold'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]',
                  ].join(' ')}
                >
                  {lang}
                </button>
              );
            })}
          </div>

          {/* Context Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-[-0.02em] text-[var(--text-primary)] text-balance">
                {hasSearchOrTag ? `Hasil Filter (${filteredSnippets.length})` : viewTitle}
              </h1>
              <p className="text-[13px] text-[var(--text-muted)] tabular-nums mt-0.5">
                Menampilkan {filteredSnippets.length} dari {snippets.length} snippet tersimpan secara lokal
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <label
                htmlFor="sort-select"
                className="text-xs font-medium text-[var(--text-muted)]"
              >
                Urutkan
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as SortOption)}
                aria-label="Urutkan snippet"
                className="min-h-[44px] sm:min-h-[36px] px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] focus:border-[var(--accent)] text-[13px] font-medium text-[var(--text-primary)] transition-colors"
              >
                <option value="updated">Terbaru Diubah</option>
                <option value="copied">Paling Sering Disalin</option>
                <option value="title">Judul A–Z</option>
              </select>
            </div>
          </div>

          {/* Active Filter Chips Bar */}
          {hasActiveFilters ? (
            <div
              aria-label="Filter aktif"
              className="flex flex-wrap items-center gap-2"
            >
              {activeView !== 'all' ? (
                <button
                  type="button"
                  onClick={() => setActiveView('all')}
                  className="inline-flex items-center gap-1.5 px-2.5 min-h-[28px] rounded-full bg-[var(--accent-soft)] border border-[var(--accent)] text-xs font-bold text-[var(--accent)] hover:opacity-90 transition-opacity"
                >
                  <span>
                    Koleksi: {activeView === 'favorites' ? 'Favorit' : activeView}
                  </span>
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              ) : null}

              {activeTag !== null ? (
                <button
                  type="button"
                  onClick={() => setActiveTag(null)}
                  className="inline-flex items-center gap-1.5 px-2.5 min-h-[28px] rounded-full bg-[var(--accent-soft)] border border-[var(--accent)] font-mono text-xs font-bold text-[var(--accent)] hover:opacity-90 transition-opacity"
                >
                  <span>Tag: #{activeTag}</span>
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              ) : null}

              {searchQuery.trim().length > 0 ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="inline-flex items-center gap-1.5 px-2.5 min-h-[28px] rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                >
                  <Search className="w-3 h-3 text-[var(--text-muted)]" aria-hidden="true" />
                  <span>Cari: &ldquo;{searchQuery.trim()}&rdquo;</span>
                  <X className="w-3 h-3 text-[var(--text-muted)]" aria-hidden="true" />
                </button>
              ) : null}

              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-2 min-h-[28px] rounded-md text-xs font-bold text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Reset semua</span>
              </button>
            </div>
          ) : null}

          {/* Responsive Snippet Grid or Informative Empty State */}
          {filteredSnippets.length > 0 ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {filteredSnippets.map((snippet) => (
                <SnippetCard
                  key={snippet.id}
                  snippet={snippet}
                  activeTag={activeTag}
                  onCopy={handleCopySnippet}
                  onToggleFavorite={handleToggleFavorite}
                  onEdit={handleOpenEditModal}
                  onDelete={setDeletingSnippet}
                  onTagClick={toggleTag}
                />
              ))}
            </div>
          ) : (
            <section
              aria-label="Tidak ada snippet ditemukan"
              className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-12 text-center flex flex-col items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-muted)]">
                <FileCode2 className="w-6 h-6" aria-hidden="true" strokeWidth={1.75} />
              </div>

              <div className="space-y-1 max-w-md">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  {hasActiveFilters
                    ? 'Tidak ada snippet yang cocok'
                    : 'Vault snippet masih kosong'}
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  {hasActiveFilters
                    ? 'Coba ubah kata kunci pencarian, hapus filter tag/bahasa, atau buat snippet baru.'
                    : 'Simpan perintah CLI, Docker recipe, atau potongan kode favoritmu di sini.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="min-h-[44px] px-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] text-sm font-medium text-[var(--text-primary)] inline-flex items-center gap-1.5 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" strokeWidth={1.75} />
                    <span>Reset Filter</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={handleOpenCreateModal}
                  className="min-h-[44px] px-4 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--text-on-accent)] text-sm font-semibold inline-flex items-center gap-1.5 transition-colors active:scale-[0.98]"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" strokeWidth={2.25} />
                  <span>+ Buat Snippet Baru</span>
                </button>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Create / Edit Native Dialog */}
      <SnippetModal
        isOpen={isSnippetModalOpen}
        editingSnippet={editingSnippet}
        onClose={handleCloseSnippetModal}
        onSave={handleSaveSnippet}
      />

      {/* Delete Confirmation Native Dialog */}
      <ConfirmDeleteModal
        snippet={deletingSnippet}
        onCancel={() => setDeletingSnippet(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Top-Layer Popover Toast Notifications */}
      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
