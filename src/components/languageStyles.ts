import type { SnippetLanguage } from '../types/snippet';

export interface LanguageVisualStyle {
  textVar: string;
  bgVar: string;
  borderVar: string;
}

export const LANGUAGE_STYLES: Record<SnippetLanguage, LanguageVisualStyle> = {
  Git: {
    textVar: 'var(--lang-git-text)',
    bgVar: 'var(--lang-git-bg)',
    borderVar: 'var(--lang-git-border)',
  },
  Docker: {
    textVar: 'var(--lang-docker-text)',
    bgVar: 'var(--lang-docker-bg)',
    borderVar: 'var(--lang-docker-border)',
  },
  Bash: {
    textVar: 'var(--lang-bash-text)',
    bgVar: 'var(--lang-bash-bg)',
    borderVar: 'var(--lang-bash-border)',
  },
  JavaScript: {
    textVar: 'var(--lang-javascript-text)',
    bgVar: 'var(--lang-javascript-bg)',
    borderVar: 'var(--lang-javascript-border)',
  },
  TypeScript: {
    textVar: 'var(--lang-typescript-text)',
    bgVar: 'var(--lang-typescript-bg)',
    borderVar: 'var(--lang-typescript-border)',
  },
  Python: {
    textVar: 'var(--lang-python-text)',
    bgVar: 'var(--lang-python-bg)',
    borderVar: 'var(--lang-python-border)',
  },
  SQL: {
    textVar: 'var(--lang-sql-text)',
    bgVar: 'var(--lang-sql-bg)',
    borderVar: 'var(--lang-sql-border)',
  },
  CSS: {
    textVar: 'var(--lang-css-text)',
    bgVar: 'var(--lang-css-bg)',
    borderVar: 'var(--lang-css-border)',
  },
  Other: {
    textVar: 'var(--lang-other-text)',
    bgVar: 'var(--lang-other-bg)',
    borderVar: 'var(--lang-other-border)',
  },
};
