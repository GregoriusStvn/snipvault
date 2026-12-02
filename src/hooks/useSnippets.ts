import { useCallback, useMemo, useRef, useState } from 'react';
import {
  SNIPPET_LANGUAGES,
  type FilterView,
  type ImportResult,
  type Snippet,
  type SnippetDraft,
  type SortOption,
} from '../types/snippet';
import {
  cloneStarterSnippets,
  generateUniqueId,
  loadSnippets,
  normalizeLanguage,
  normalizeTags,
  parseImportedSnippets,
  saveSnippets,
} from '../utils/storage';

const MAX_TITLE_LENGTH = 80;
const MAX_DESCRIPTION_LENGTH = 140;
const MAX_TOP_TAGS = 12;

export interface TagCount {
  tag: string;
  count: number;
}

export interface UseSnippetsReturn {
  snippets: Snippet[];
  filteredSnippets: Snippet[];
  activeView: FilterView;
  setActiveView: (v: FilterView) => void;
  activeTag: string | null;
  setActiveTag: (t: string | null) => void;
  toggleTag: (t: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  sortBy: SortOption;
  setSortBy: (s: SortOption) => void;
  languageCounts: Record<string, number>;
  favoriteCount: number;
  topTags: TagCount[];
  addSnippet: (draft: SnippetDraft) => Snippet;
  updateSnippet: (id: string, draft: SnippetDraft) => void;
  deleteSnippet: (id: string) => void;
  toggleFavorite: (id: string) => boolean;
  incrementCopyCount: (id: string) => void;
  importFromJsonText: (jsonText: string) => ImportResult;
  resetToStarterPack: () => void;
  resetFilters: () => void;
}

function compareUpdatedDesc(a: Snippet, b: Snippet): number {
  const timeA = Date.parse(a.updatedAt);
  const timeB = Date.parse(b.updatedAt);
  if (!Number.isNaN(timeA) && !Number.isNaN(timeB) && timeA !== timeB) {
    return timeB - timeA;
  }
  return b.updatedAt.localeCompare(a.updatedAt);
}

/**
 * Manage SnipVault snippet state, filtering, sorting, and localStorage persistence.
 */
export function useSnippets(): UseSnippetsReturn {
  const [snippets, setSnippets] = useState<Snippet[]>(() => loadSnippets());
  const snippetsRef = useRef<Snippet[]>(snippets);

  const [activeView, setActiveView] = useState<FilterView>('all');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('updated');

  const commitSnippets = useCallback((next: Snippet[]) => {
    snippetsRef.current = next;
    saveSnippets(next);
    setSnippets(next);
  }, []);

  const toggleTag = useCallback((tag: string) => {
    const normalized = tag.trim().replace(/^#+/, '').toLowerCase();
    if (!normalized) return;
    setActiveTag((prev) => (prev === normalized ? null : normalized));
  }, []);

  const addSnippet = useCallback(
    (draft: SnippetDraft): Snippet => {
      const now = new Date().toISOString();
      const existingIds = new Set(snippetsRef.current.map((item) => item.id));
      const created: Snippet = {
        id: generateUniqueId(existingIds),
        title: draft.title.trim().slice(0, MAX_TITLE_LENGTH),
        language: normalizeLanguage(draft.language),
        tags: normalizeTags(draft.tags),
        description: draft.description.trim().slice(0, MAX_DESCRIPTION_LENGTH),
        code: draft.code,
        isFavorite: false,
        copyCount: 0,
        createdAt: now,
        updatedAt: now,
      };
      commitSnippets([created, ...snippetsRef.current]);
      return created;
    },
    [commitSnippets],
  );

  const updateSnippet = useCallback(
    (id: string, draft: SnippetDraft): void => {
      const now = new Date().toISOString();
      const next = snippetsRef.current.map((snippet) => {
        if (snippet.id !== id) return snippet;
        return {
          ...snippet,
          title: draft.title.trim().slice(0, MAX_TITLE_LENGTH),
          language: normalizeLanguage(draft.language),
          tags: normalizeTags(draft.tags),
          description: draft.description.trim().slice(0, MAX_DESCRIPTION_LENGTH),
          code: draft.code,
          updatedAt: now,
        };
      });
      commitSnippets(next);
    },
    [commitSnippets],
  );

  const deleteSnippet = useCallback(
    (id: string): void => {
      const next = snippetsRef.current.filter((snippet) => snippet.id !== id);
      commitSnippets(next);
    },
    [commitSnippets],
  );

  const toggleFavorite = useCallback(
    (id: string): boolean => {
      const target = snippetsRef.current.find((snippet) => snippet.id === id);
      if (!target) return false;

      const nextFavorite = !target.isFavorite;
      const next = snippetsRef.current.map((snippet) =>
        snippet.id === id ? { ...snippet, isFavorite: nextFavorite } : snippet,
      );
      commitSnippets(next);
      return nextFavorite;
    },
    [commitSnippets],
  );

  const incrementCopyCount = useCallback(
    (id: string): void => {
      const next = snippetsRef.current.map((snippet) =>
        snippet.id === id ? { ...snippet, copyCount: snippet.copyCount + 1 } : snippet,
      );
      commitSnippets(next);
    },
    [commitSnippets],
  );

  const importFromJsonText = useCallback(
    (jsonText: string): ImportResult => {
      const result = parseImportedSnippets(jsonText, snippetsRef.current);
      commitSnippets(result.snippets);
      return result;
    },
    [commitSnippets],
  );

  const resetToStarterPack = useCallback((): void => {
    commitSnippets(cloneStarterSnippets());
  }, [commitSnippets]);

  const resetFilters = useCallback((): void => {
    setActiveView('all');
    setActiveTag(null);
    setSearchQuery('');
  }, []);

  const languageCounts = useMemo<Record<string, number>>(() => {
    const counts: Record<string, number> = {};
    for (const language of SNIPPET_LANGUAGES) {
      counts[language] = 0;
    }
    for (const snippet of snippets) {
      counts[snippet.language] = (counts[snippet.language] ?? 0) + 1;
    }
    return counts;
  }, [snippets]);

  const favoriteCount = useMemo<number>(() => {
    let count = 0;
    for (const snippet of snippets) {
      if (snippet.isFavorite) count += 1;
    }
    return count;
  }, [snippets]);

  const topTags = useMemo<TagCount[]>(() => {
    const counts = new Map<string, number>();
    for (const snippet of snippets) {
      for (const tag of snippet.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => (b.count !== a.count ? b.count - a.count : a.tag.localeCompare(b.tag)))
      .slice(0, MAX_TOP_TAGS);
  }, [snippets]);

  const filteredSnippets = useMemo<Snippet[]>(() => {
    const query = searchQuery.trim().toLowerCase();
    const normalizedTag = activeTag ? activeTag.trim().replace(/^#+/, '').toLowerCase() : null;

    const filtered = snippets.filter((snippet) => {
      if (activeView === 'favorites' && !snippet.isFavorite) {
        return false;
      }
      if (activeView !== 'all' && activeView !== 'favorites' && snippet.language !== activeView) {
        return false;
      }
      if (normalizedTag && !snippet.tags.includes(normalizedTag)) {
        return false;
      }
      if (query) {
        const matchesQuery =
          snippet.title.toLowerCase().includes(query) ||
          snippet.description.toLowerCase().includes(query) ||
          snippet.code.toLowerCase().includes(query) ||
          snippet.language.toLowerCase().includes(query) ||
          snippet.tags.some((tag) => tag.toLowerCase().includes(query));
        if (!matchesQuery) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'copied') {
        if (b.copyCount !== a.copyCount) return b.copyCount - a.copyCount;
        return compareUpdatedDesc(a, b);
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title, undefined, { sensitivity: 'base' });
      }
      return compareUpdatedDesc(a, b);
    });
  }, [snippets, activeView, activeTag, searchQuery, sortBy]);

  return {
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
  };
}
