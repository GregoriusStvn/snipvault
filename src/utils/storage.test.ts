import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STARTER_SNIPPETS } from '../data/starterSnippets';
import type { Snippet } from '../types/snippet';
import {
  exportSnippetsToJson,
  loadSnippets,
  loadTheme,
  parseImportedSnippets,
  saveSnippets,
  saveTheme,
  STORAGE_KEY,
  THEME_KEY,
} from './storage';

describe('storage utilities', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('loadSnippets & saveSnippets', () => {
    it('seeds deep-cloned STARTER_SNIPPETS when storage is empty and persists them', () => {
      const loaded = loadSnippets();

      expect(loaded).toHaveLength(STARTER_SNIPPETS.length);
      expect(loaded).toEqual(STARTER_SNIPPETS);
      expect(loaded[0]).not.toBe(STARTER_SNIPPETS[0]);
      expect(loaded[0].tags).not.toBe(STARTER_SNIPPETS[0].tags);

      const persisted = localStorage.getItem(STORAGE_KEY);
      expect(persisted).not.toBeNull();
      expect(JSON.parse(persisted ?? '[]')).toHaveLength(STARTER_SNIPPETS.length);
    });

    it('falls back to STARTER_SNIPPETS when stored JSON is corrupt or not an array', () => {
      localStorage.setItem(STORAGE_KEY, '{corrupt json');
      expect(loadSnippets()).toEqual(STARTER_SNIPPETS);

      localStorage.setItem(STORAGE_KEY, JSON.stringify({ not: 'an-array' }));
      expect(loadSnippets()).toEqual(STARTER_SNIPPETS);

      localStorage.setItem(STORAGE_KEY, JSON.stringify([{ invalid: true }]));
      expect(loadSnippets()).toEqual(STARTER_SNIPPETS);
    });

    it('preserves an intentionally empty array when stored', () => {
      localStorage.setItem(STORAGE_KEY, '[]');
      expect(loadSnippets()).toEqual([]);
    });

    it('loads valid stored snippets cleanly', () => {
      const custom: Snippet[] = [
        {
          id: 'custom-1',
          title: 'Echo Hello',
          language: 'Bash',
          tags: ['bash', 'echo'],
          description: 'Prints hello',
          code: 'echo "hello"',
          isFavorite: true,
          copyCount: 3,
          createdAt: '2026-02-01T00:00:00.000Z',
          updatedAt: '2026-02-01T00:00:00.000Z',
        },
      ];
      expect(saveSnippets(custom)).toBe(true);
      expect(loadSnippets()).toEqual(custom);
    });

    it('handles localStorage errors gracefully without throwing', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('SecurityError');
      });
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new DOMException('QuotaExceededError', 'QuotaExceededError');
      });

      expect(() => loadSnippets()).not.toThrow();
      expect(loadSnippets()).toEqual(STARTER_SNIPPETS);
      expect(saveSnippets(STARTER_SNIPPETS)).toBe(false);
    });
  });

  describe('exportSnippetsToJson', () => {
    it('creates a JSON blob and triggers a dated backup download', () => {
      const createObjectURL = vi.fn(() => 'blob:snipvault-test');
      const revokeObjectURL = vi.fn();
      vi.stubGlobal('URL', {
        ...URL,
        createObjectURL,
        revokeObjectURL,
      });

      const clickSpy = vi.fn();
      const origCreateElement = document.createElement.bind(document);
      let createdAnchor: HTMLAnchorElement | null = null;
      vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
        const el = origCreateElement(tagName);
        if (tagName.toLowerCase() === 'a') {
          createdAnchor = el as HTMLAnchorElement;
          el.click = clickSpy;
        }
        return el;
      });

      exportSnippetsToJson(STARTER_SNIPPETS);

      expect(createObjectURL).toHaveBeenCalledTimes(1);
      expect(clickSpy).toHaveBeenCalledTimes(1);
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:snipvault-test');
      expect(createdAnchor).not.toBeNull();
      expect(createdAnchor!.download).toMatch(/^snipvault-backup-\d{4}-\d{2}-\d{2}\.json$/);
      expect(document.body.contains(createdAnchor)).toBe(false);

      vi.unstubAllGlobals();
    });
  });

  describe('parseImportedSnippets', () => {
    it('throws descriptive errors for invalid JSON, non-arrays, and 0 valid entries', () => {
      expect(() => parseImportedSnippets('{bad', [])).toThrow(/Invalid JSON/i);
      expect(() => parseImportedSnippets('{"title":"x"}', [])).toThrow(/JSON array/i);
      expect(() => parseImportedSnippets(JSON.stringify([{ title: '', code: '' }]), [])).toThrow(
        /No valid snippets/i,
      );
    });

    it('sanitizes fields, deduplicates tags, resolves ID collisions, skips invalid entries, and prepends imported items', () => {
      const existing: Snippet[] = [
        {
          id: 'dup-id',
          title: 'Existing Snippet',
          language: 'Git',
          tags: ['git'],
          description: 'Existing',
          code: 'git status',
          isFavorite: false,
          copyCount: 1,
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        },
      ];

      const longTitle = `  ${'A'.repeat(100)}  `;
      const longDesc = `  ${'D'.repeat(160)}  `;

      const payload = [
        {
          id: 'dup-id',
          title: longTitle,
          language: 'UnknownLang',
          tags: [' #Docker ', 'docker', 'DOCKER', '', '  #Compose  '],
          description: longDesc,
          code: 'docker ps',
          isFavorite: true,
          copyCount: 5,
        },
        {
          id: 'dup-id',
          title: 'Second Batch Item',
          language: 'Python',
          tags: ['Python', '#cli'],
          code: 'python --version',
        },
        {
          title: '   ',
          code: 'echo bad',
        },
        null,
      ];

      const result = parseImportedSnippets(JSON.stringify(payload), existing);

      expect(result.added).toBe(2);
      expect(result.skipped).toBe(2);
      expect(result.snippets).toHaveLength(3);

      const [first, second, third] = result.snippets;
      expect(first.title).toHaveLength(80);
      expect(first.description).toHaveLength(140);
      expect(first.language).toBe('Other');
      expect(first.tags).toEqual(['docker', 'compose']);
      expect(first.id).not.toBe('dup-id');
      expect(first.isFavorite).toBe(true);
      expect(first.copyCount).toBe(5);

      expect(second.title).toBe('Second Batch Item');
      expect(second.language).toBe('Python');
      expect(second.tags).toEqual(['python', 'cli']);
      expect(second.id).not.toBe('dup-id');
      expect(second.id).not.toBe(first.id);

      expect(third.id).toBe('dup-id');
    });
  });

  describe('loadTheme & saveTheme', () => {
    it('loads saved theme when valid', () => {
      saveTheme('light');
      expect(localStorage.getItem(THEME_KEY)).toBe('light');
      expect(loadTheme()).toBe('light');

      saveTheme('dark');
      expect(loadTheme()).toBe('dark');
    });

    it('defaults to dark when no saved theme exists regardless of prefers-color-scheme', () => {
      vi.stubGlobal(
        'matchMedia',
        vi.fn().mockReturnValue({ matches: true } as MediaQueryList),
      );
      expect(loadTheme()).toBe('dark');

      localStorage.setItem(THEME_KEY, 'invalid-theme');
      expect(loadTheme()).toBe('dark');

      vi.unstubAllGlobals();
    });

    it('handles storage errors safely', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('blocked');
      });
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('blocked');
      });

      expect(() => saveTheme('light')).not.toThrow();
      expect(loadTheme()).toBe('dark');
    });
  });
});
