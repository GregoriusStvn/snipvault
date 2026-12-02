# SnipVault Project Rules & Agent Guardrails

All contributors and coding agents working in this repository must adhere to the following 5 guardrails and web platform standards.

## 1. KISS (Keep It Simple, Stupid)
- SnipVault is a **100% frontend-only, local-first** web application.
- Do **not** introduce a backend server, database/ORM, authentication layer, or heavy global state libraries (no Redux, Zustand, MobX, or React Query).
- Rely on React state, custom hooks, and `localStorage` persistence.

## 2. Type-Safe TypeScript
- Strict TypeScript is enforced (`"strict": true`, `"noUnusedLocals": true`, `"noUnusedParameters": true`).
- **Never** use `any` (use `unknown` with runtime type guards for untrusted data such as JSON imports or `localStorage` parsing).
- All domain models, filters, sort options, and UI payloads must use the canonical definitions in `src/types/snippet.ts`.

## 3. Storage Error Safety
- Every `localStorage.getItem`, `localStorage.setItem`, and `localStorage.removeItem` call **must** be wrapped in `try / catch`.
- Gracefully handle quota exceeded errors, disabled storage (private browsing), and corrupted JSON payloads without crashing the UI.
- Use versioned storage keys: `snipvault_snippets_v1` and `snipvault_theme_v1`.

## 4. Modular Components
- Build small, focused, single-responsibility components under `src/components/`.
- Keep pure helper/validation/formatting logic in `src/utils/`, seed data in `src/data/`, and state/persistence orchestration in `src/hooks/`.
- Never use browser-native blocking dialogs (`window.alert`, `window.confirm`, `window.prompt`); always render accessible in-page modals and toasts.

## 5. Verification Before Completion
- Before considering any change complete, verify the entire quality gate passes cleanly:
  1. `npm run typecheck`
  2. `npm run test`
  3. `npm run build`

## Modern Web Platform & Accessibility Alignment
- **Native `<dialog>`**: Use the native HTML `<dialog>` element (`showModal()` / `close()`) for create/edit and delete confirmation modals so Escape-to-close, backdrop (`::backdrop`), focus trapping, and top-layer stacking work natively.
- **Color Scheme Integration**: Declare `<meta name="color-scheme" content="dark light">` and synchronize `document.documentElement.dataset.theme` and `colorScheme` so scrollbars, form controls, and native dialogs match the active theme.
- **Accessible Drawer & Toast**: Provide proper ARIA attributes (`role="status"` / `aria-live="polite"` for toasts, `aria-label` / `aria-expanded` for mobile sidebar drawer, keyboard focus management, and visible focus rings).
