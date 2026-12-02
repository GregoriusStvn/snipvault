import { STARTER_SNIPPETS } from '../data/starterSnippets';
import {
  SNIPPET_LANGUAGES,
  type ImportResult,
  type Snippet,
  type SnippetLanguage,
  type ThemeMode,
} from '../types/snippet';

export const STORAGE_KEY = 'snipvault_snippets_v1';
export const THEME_KEY = 'snipvault_theme_v1';

const MAX_TITLE_LENGTH = 80;
const MAX_DESCRIPTION_LENGTH = 140;

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Normalize, lowercase, strip leading `#`, and deduplicate an array of tags.
 */
export function normalizeTags(rawTags: unknown): string[] {
  if (!Array.isArray(rawTags)) return [];

  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const item of rawTags) {
    if (typeof item !== 'string') continue;
    const cleaned = item.trim().replace(/^#+/, '').trim().toLowerCase();
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    normalized.push(cleaned);
  }

  return normalized;
}

/**
 * Validate a language value against SNIPPET_LANGUAGES, defaulting to 'Other'.
 */
export function normalizeLanguage(rawLanguage: unknown): SnippetLanguage {
  if (
    typeof rawLanguage === 'string' &&
    (SNIPPET_LANGUAGES as readonly string[]).includes(rawLanguage)
  ) {
    return rawLanguage as SnippetLanguage;
  }
  return 'Other';
}

/**
 * Generate a unique snippet ID that does not collide with `existingIds`.
 */
export function generateUniqueId(existingIds?: ReadonlySet<string>): string {
  const createCandidate = (): string => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `snip-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  };

  let id = createCandidate();
  while (existingIds?.has(id)) {
    id = createCandidate();
  }
  return id;
}

/**
 * Deep-clone the starter snippet collection so mutations never leak to the constant.
 */
export function cloneStarterSnippets(): Snippet[] {
  return STARTER_SNIPPETS.map((snippet) => ({
    ...snippet,
    tags: [...snippet.tags],
  }));
}

function parseIsoOrFallback(value: unknown, fallback: string): string {
  if (typeof value === 'string' && value.trim().length > 0 && !Number.isNaN(Date.parse(value))) {
    return value;
  }
  return fallback;
}

function sanitizeSnippetRecord(
  raw: unknown,
  existingIds: Set<string>,
  nowIso: string,
): Snippet | null {
  if (!isPlainRecord(raw)) return null;

  if (typeof raw.title !== 'string' || raw.title.trim().length === 0) return null;
  if (typeof raw.code !== 'string' || raw.code.trim().length === 0) return null;

  const title = raw.title.trim().slice(0, MAX_TITLE_LENGTH);
  const description =
    typeof raw.description === 'string'
      ? raw.description.trim().slice(0, MAX_DESCRIPTION_LENGTH)
      : '';
  const language = normalizeLanguage(raw.language);
  const tags = normalizeTags(raw.tags);

  const rawId = typeof raw.id === 'string' ? raw.id.trim() : '';
  const id = rawId.length > 0 && !existingIds.has(rawId) ? rawId : generateUniqueId(existingIds);
  existingIds.add(id);

  const isFavorite = typeof raw.isFavorite === 'boolean' ? raw.isFavorite : false;
  const copyCount =
    typeof raw.copyCount === 'number' && Number.isFinite(raw.copyCount) && raw.copyCount >= 0
      ? Math.floor(raw.copyCount)
      : 0;

  const createdAt = parseIsoOrFallback(raw.createdAt, nowIso);
  const updatedAt = parseIsoOrFallback(raw.updatedAt, createdAt);

  return {
    id,
    title,
    language,
    tags,
    description,
    code: raw.code,
    isFavorite,
    copyCount,
    createdAt,
    updatedAt,
  };
}

/**
 * Persist snippets array to localStorage safely.
 */
export function saveSnippets(snippets: Snippet[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snippets));
    return true;
  } catch {
    return false;
  }
}

/**
 * Load snippets from localStorage, falling back to deep-cloned STARTER_SNIPPETS
 * on empty, corrupt, or blocked storage.
 */
export function loadSnippets(): Snippet[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null || raw.trim() === '') {
      const starter = cloneStarterSnippets();
      saveSnippets(starter);
      return starter;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const starter = cloneStarterSnippets();
      saveSnippets(starter);
      return starter;
    }

    if (parsed.length === 0) {
      return [];
    }

    const nowIso = new Date().toISOString();
    const seenIds = new Set<string>();
    const valid: Snippet[] = [];

    for (const entry of parsed) {
      const sanitized = sanitizeSnippetRecord(entry, seenIds, nowIso);
      if (sanitized) {
        valid.push(sanitized);
      }
    }

    if (valid.length === 0) {
      const starter = cloneStarterSnippets();
      saveSnippets(starter);
      return starter;
    }

    return valid;
  } catch {
    const starter = cloneStarterSnippets();
    saveSnippets(starter);
    return starter;
  }
}

/**
 * Export the provided snippets as a formatted JSON backup file download.
 */
export function exportSnippetsToJson(snippets: Snippet[]): void {
  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = `snipvault-backup-${dateStamp}.json`;
  const payload = JSON.stringify(snippets, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';

  document.body.appendChild(anchor);
  try {
    anchor.click();
  } finally {
    anchor.remove();
    URL.revokeObjectURL(url);
  }
}

/**
 * Parse, validate, sanitize, and merge imported JSON snippets with existing snippets.
 * Throws a descriptive Error if JSON is invalid, not an array, or yields 0 valid entries.
 */
export function parseImportedSnippets(jsonText: string, existingSnippets: Snippet[]): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('Invalid JSON format. Please provide a valid SnipVault JSON backup.');
  }

  if (!Array.isArray(parsed)) {
    throw new Error('Invalid backup format: expected a JSON array of snippets.');
  }

  const nowIso = new Date().toISOString();
  const knownIds = new Set<string>(existingSnippets.map((s) => s.id));
  const imported: Snippet[] = [];
  let skipped = 0;

  for (const entry of parsed) {
    const sanitized = sanitizeSnippetRecord(entry, knownIds, nowIso);
    if (sanitized) {
      imported.push(sanitized);
    } else {
      skipped += 1;
    }
  }

  if (imported.length === 0) {
    throw new Error('No valid snippets found in the imported JSON file.');
  }

  return {
    added: imported.length,
    skipped,
    snippets: [...imported, ...existingSnippets],
  };
}

/**
 * Load the persisted theme mode, defaulting to 'dark' when absent or invalid.
 */
export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch {
    // Fall through to default dark theme
  }

  return 'dark';
}

/**
 * Persist theme preference to localStorage safely.
 */
export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage quota or security restrictions
  }
}
