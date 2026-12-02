# SnipVault v1.0 — Product Requirements Document (PRD)

## 1. Overview
**SnipVault** is a fast, local-first code snippet and CLI command manager built for developers who need instant access to reusable terminal commands, Git workflows, Docker recipes, and utility code blocks—without accounts, servers, or network latency.

- **Architecture**: 100% client-side SPA (React + TypeScript + Tailwind CSS v4 + Lucide icons), deployed statically (e.g., GitHub Pages with `base: './'`).
- **Storage**: Browser `localStorage` under versioned keys (`snipvault_snippets_v1` and `snipvault_theme_v1`), seeded on first launch with 6 curated starter snippets.

---

## 2. Core Features & Functional Requirements

### 2.1 Snippet CRUD
Each `Snippet` conforms to `src/types/snippet.ts`:
- **Title**: Required, max `80` characters (trimmed).
- **Language**: Required enum from `SNIPPET_LANGUAGES`:
  `Git`, `Docker`, `Bash`, `JavaScript`, `TypeScript`, `Python`, `SQL`, `CSS`, `Other`.
- **Tags**: Comma-separated or chip input; normalized to lowercase, trimmed, and deduplicated.
- **Description**: Optional short summary, max `140` characters.
- **Code**: Required monospace code/command block.
- **Metadata**: `id` (UUID/unique ID), `isFavorite` (boolean), `copyCount` (number), `createdAt` (ISO timestamp), `updatedAt` (ISO timestamp).
- **Operations**:
  - Create new snippet via in-page modal.
  - Edit existing snippet via prefilled in-page modal (updates `updatedAt`).
  - Toggle favorite status (`isFavorite`) directly on a card.
  - Delete snippet via in-page confirmation modal (no `window.confirm`, `window.alert`, or `window.prompt`).

### 2.2 Instant Search & Keyboard Shortcut
- Live client-side search across `title`, `description`, `code`, `language`, and `tags` (case-insensitive).
- Pressing `Ctrl+K` (Windows/Linux) or `Cmd+K` (macOS) focuses the search input immediately; pressing `Escape` clears or blurs when focused.

### 2.3 Sidebar Filtering & Sorting
- **Views**:
  - `All Snippets` (`'all'`) with total count
  - `Favorites` (`'favorites'`) with favorite count
  - `Languages` (`SnippetLanguage`) with per-language counts
  - `Top Tags` quick-filter pills derived from active snippet tag frequencies (clicking toggles tag filter)
- **Sorting**:
  - `Recently Updated` (`'updated'`)
  - `Most Copied` (`'copied'`)
  - `Title A-Z` (`'title'`)
- Responsive mobile drawer sidebar with accessible toggle button, backdrop, and keyboard escape support.

### 2.4 1-Click Copy & Feedback Toast
- Every snippet card provides a 1-click **Copy** button using `navigator.clipboard.writeText(code)` (with fallback copy handling if needed).
- Successful copy increments `copyCount` (persisted to `localStorage`), shows inline copied state briefly, and triggers a non-blocking toast notification (`role="status"` / `aria-live="polite"`).

### 2.5 LocalStorage Persistence & Starter Seed
- Keys:
  - `snipvault_snippets_v1`: JSON array of `Snippet` objects.
  - `snipvault_theme_v1`: `'dark'` | `'light'` (defaults to `'dark'`).
- On first visit (when `snipvault_snippets_v1` is absent), seed 6 practical starter snippets covering Git, Docker, Bash, TypeScript, Python, and SQL.
- All `localStorage` reads/writes are wrapped in `try/catch` to survive quota limits, private browsing restrictions, or corrupted JSON.

### 2.6 Export & Import JSON
- **Export**: Downloads a formatted `.json` backup file (`snipvault-backup-YYYY-MM-DD.json`) containing the current snippets array.
- **Import**: Accepts a `.json` file via file picker, validates schema strictly (using `unknown` + runtime guards—never `any`), normalizes tags/fields, deduplicates/merges cleanly against existing snippets, and returns `{ added, skipped, snippets }` (`ImportResult`) with user feedback via toast.

### 2.7 Dark / Light Theme Toggle
- Supports `'dark'` (default) and `'light'` modes.
- Persists preference in `snipvault_theme_v1`.
- Updates `<html data-theme="...">`, CSS custom properties/Tailwind theme tokens, and `color-scheme` metadata so scrollbars and native `<dialog>` backdrops match cleanly.

### 2.8 In-Page Modals & Accessibility
- Uses native HTML `<dialog>` (`showModal()` / `close()`) for snippet creation/editing and delete confirmation.
- Zero usage of `alert()`, `confirm()`, or `prompt()`.
- Keyboard-navigable controls, clear focus rings, semantic landmarks, and responsive 1-column (mobile) to 2-column (desktop) snippet grid.
