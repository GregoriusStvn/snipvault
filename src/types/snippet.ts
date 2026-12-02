export const SNIPPET_LANGUAGES = [
  'Git', 'Docker', 'Bash', 'JavaScript', 'TypeScript', 'Python', 'SQL', 'CSS', 'Other',
] as const;
export type SnippetLanguage = (typeof SNIPPET_LANGUAGES)[number];
export type FilterView = 'all' | 'favorites' | SnippetLanguage;
export type SortOption = 'updated' | 'copied' | 'title';
export type ThemeMode = 'dark' | 'light';

export interface Snippet {
  id: string;
  title: string;
  language: SnippetLanguage;
  tags: string[];
  description: string;
  code: string;
  isFavorite: boolean;
  copyCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SnippetDraft {
  title: string;
  language: SnippetLanguage;
  tags: string[];
  description: string;
  code: string;
}

export interface ImportResult {
  added: number;
  skipped: number;
  snippets: Snippet[];
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}
