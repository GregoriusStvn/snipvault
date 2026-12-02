import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { STARTER_SNIPPETS } from '../data/starterSnippets';
import { STORAGE_KEY } from '../utils/storage';
import { useSnippets } from './useSnippets';

describe('useSnippets', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('initializes with starter snippets and accurate counts/topTags', () => {
    const { result } = renderHook(() => useSnippets());

    expect(result.current.snippets).toHaveLength(STARTER_SNIPPETS.length);
    expect(result.current.favoriteCount).toBe(
      STARTER_SNIPPETS.filter((snippet) => snippet.isFavorite).length,
    );
    expect(result.current.languageCounts.Git).toBe(1);
    expect(result.current.languageCounts.Docker).toBe(1);
    expect(result.current.languageCounts.JavaScript).toBe(1);
    expect(result.current.languageCounts.Python).toBe(1);
    expect(result.current.languageCounts.SQL).toBe(1);
    expect(result.current.languageCounts.Bash).toBe(1);
    expect(result.current.languageCounts.TypeScript).toBe(0);
    expect(result.current.topTags.length).toBeLessThanOrEqual(12);
    expect(result.current.topTags.length).toBeGreaterThan(0);
  });

  it('supports adding, updating, favoriting, copying, and deleting snippets with persistence', () => {
    const { result } = renderHook(() => useSnippets());

    let createdId = '';
    act(() => {
      const created = result.current.addSnippet({
        title: `  ${'X'.repeat(95)}  `,
        language: 'TypeScript',
        tags: ['#TS', 'ts', 'React', ''],
        description: `  ${'Y'.repeat(160)}  `,
        code: 'export const ok = true;',
      });
      createdId = created.id;
    });

    expect(result.current.snippets).toHaveLength(STARTER_SNIPPETS.length + 1);
    const added = result.current.snippets.find((s) => s.id === createdId);
    expect(added).toBeDefined();
    expect(added!.title).toHaveLength(80);
    expect(added!.description).toHaveLength(140);
    expect(added!.tags).toEqual(['ts', 'react']);
    expect(added!.isFavorite).toBe(false);
    expect(added!.copyCount).toBe(0);

    let favState = false;
    act(() => {
      favState = result.current.toggleFavorite(createdId);
    });
    expect(favState).toBe(true);
    expect(result.current.snippets.find((s) => s.id === createdId)?.isFavorite).toBe(true);

    const updatedAtBeforeCopy = result.current.snippets.find((s) => s.id === createdId)?.updatedAt;
    act(() => {
      result.current.incrementCopyCount(createdId);
    });
    const afterCopy = result.current.snippets.find((s) => s.id === createdId);
    expect(afterCopy?.copyCount).toBe(1);
    expect(afterCopy?.updatedAt).toBe(updatedAtBeforeCopy);

    act(() => {
      result.current.updateSnippet(createdId, {
        title: 'Updated TS Helper',
        language: 'TypeScript',
        tags: ['helper'],
        description: 'Updated description',
        code: 'export const updated = 1;',
      });
    });
    const edited = result.current.snippets.find((s) => s.id === createdId);
    expect(edited?.title).toBe('Updated TS Helper');
    expect(edited?.tags).toEqual(['helper']);
    expect(edited?.code).toBe('export const updated = 1;');

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    expect(stored).toHaveLength(STARTER_SNIPPETS.length + 1);

    act(() => {
      result.current.deleteSnippet(createdId);
    });
    expect(result.current.snippets).toHaveLength(STARTER_SNIPPETS.length);
    expect(result.current.snippets.find((s) => s.id === createdId)).toBeUndefined();
  });

  it('filters by view, tag, and search query, and sorts by updated, copied, and title', () => {
    const { result } = renderHook(() => useSnippets());

    act(() => {
      result.current.setActiveView('favorites');
    });
    expect(result.current.filteredSnippets.every((s) => s.isFavorite)).toBe(true);

    act(() => {
      result.current.setActiveView('Docker');
    });
    expect(result.current.filteredSnippets).toHaveLength(1);
    expect(result.current.filteredSnippets[0].language).toBe('Docker');

    act(() => {
      result.current.resetFilters();
      result.current.toggleTag('postgres');
    });
    expect(result.current.activeTag).toBe('postgres');
    expect(result.current.filteredSnippets).toHaveLength(1);
    expect(result.current.filteredSnippets[0].language).toBe('SQL');

    act(() => {
      result.current.toggleTag('postgres');
    });
    expect(result.current.activeTag).toBeNull();

    act(() => {
      result.current.setSearchQuery('AbortController');
    });
    expect(result.current.filteredSnippets).toHaveLength(1);
    expect(result.current.filteredSnippets[0].language).toBe('JavaScript');

    act(() => {
      result.current.resetFilters();
      result.current.setSortBy('copied');
    });
    const copies = result.current.filteredSnippets.map((s) => s.copyCount);
    expect(copies).toEqual([...copies].sort((a, b) => b - a));

    act(() => {
      result.current.setSortBy('title');
    });
    const titles = result.current.filteredSnippets.map((s) => s.title);
    expect(titles).toEqual(
      [...titles].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })),
    );
  });

  it('imports JSON snippets and resets to starter pack', () => {
    const { result } = renderHook(() => useSnippets());

    const importJson = JSON.stringify([
      {
        title: 'CSS Center Grid',
        language: 'CSS',
        tags: ['css', 'grid'],
        description: 'Center element with CSS Grid',
        code: 'display: grid;\nplace-items: center;',
      },
      { title: '', code: '' },
    ]);

    act(() => {
      const importResult = result.current.importFromJsonText(importJson);
      expect(importResult.added).toBe(1);
      expect(importResult.skipped).toBe(1);
    });

    expect(result.current.snippets).toHaveLength(STARTER_SNIPPETS.length + 1);
    expect(result.current.snippets[0].title).toBe('CSS Center Grid');

    act(() => {
      result.current.resetToStarterPack();
    });
    expect(result.current.snippets).toHaveLength(STARTER_SNIPPETS.length);
  });

  it('caps topTags at 12 items sorted descending by frequency', () => {
    const { result } = renderHook(() => useSnippets());

    act(() => {
      result.current.addSnippet({
        title: 'Many Tags',
        language: 'Other',
        tags: [
          't1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10', 't11', 't12', 't13', 't14',
        ],
        description: '',
        code: 'echo ok',
      });
    });

    expect(result.current.topTags).toHaveLength(12);
    for (let i = 1; i < result.current.topTags.length; i++) {
      expect(result.current.topTags[i - 1].count).toBeGreaterThanOrEqual(
        result.current.topTags[i].count,
      );
    }
  });
});
