# SnipVault Build & Verification Workflow

This workflow defines the standard architecture, file ownership, and verification steps for building and maintaining SnipVault.

## Architecture & Module Map
- `src/types/snippet.ts` — Locked domain types (`SNIPPET_LANGUAGES`, `Snippet`, `SnippetDraft`, `FilterView`, `SortOption`, `ThemeMode`, `ImportResult`, `ToastItem`).
- `src/data/` — Curated starter snippets (`seedSnippets.ts`) seeded on first launch.
- `src/utils/` — Pure helpers for `localStorage` persistence (`storage.ts`), snippet filtering/sorting/tag aggregation, clipboard copy, and JSON export/import validation.
- `src/hooks/` — Stateful React hooks for snippet CRUD/persistence (`useSnippets.ts`), theme management (`useTheme.ts`), and toast notifications (`useToast.ts`).
- `src/components/` — Modular, single-responsibility UI components:
  - `Sidebar` (views, language counts, top tags, mobile drawer)
  - `Header` (search bar with `Ctrl/Cmd+K`, sort selector, New Snippet, Export/Import, Theme toggle)
  - `SnippetCard` (title, language badge, tags, description, code preview, copy/favorite/edit/delete actions)
  - `SnippetModal` (native `<dialog>` for create & edit with validation)
  - `ConfirmModal` (native `<dialog>` for delete confirmation)
  - `ToastContainer` (accessible status notifications)
- `src/App.tsx` & `src/main.tsx` — Top-level composition and entry point.

## Implementation Steps
1. **Scaffold & Types**: Ensure `package.json`, `tsconfig.json`, `vite.config.ts` (`base: './'`), and `src/types/snippet.ts` are configured.
2. **Data & Utilities**: Implement storage wrappers (`try/catch`), starter snippets (6 items), filtering/sorting, and validated JSON import/export.
3. **Hooks**: Wire state hooks with `localStorage` synchronization and toast feedback.
4. **UI Components**: Build responsive Tailwind v4 components with native `<dialog>` modals and Lucide icons.
5. **Tests**: Write unit and component tests using Vitest + React Testing Library (`jsdom`).
6. **Quality Gate**:
   ```powershell
   npm run typecheck
   npm run test
   npm run build
   ```
7. **Deployment**: Push to `main` to trigger `.github/workflows/deploy.yml` for GitHub Pages.
