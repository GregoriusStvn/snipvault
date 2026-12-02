# SnipVault

A fast, local-first developer code snippet and CLI command manager built with React 19, TypeScript, and Tailwind CSS v4. Designed with a high-contrast Linear/Raycast/Zed-inspired workbench aesthetic—zero accounts, zero servers, and instant client-side search.

[![React 19](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-SPA-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![MIT License](https://img.shields.io/badge/License-MIT-22C55E?style=flat-square)](LICENSE)

**Live Demo:** [https://GregoriusStvn.github.io/snipvault/](https://GregoriusStvn.github.io/snipvault/)

---

## Screenshots

### Desktop — Dark Mode (Default)

![SnipVault Desktop Dark Mode](docs/screenshots/desktop-dark.png)

### Desktop — Light Mode

![SnipVault Desktop Light Mode](docs/screenshots/desktop-light.png)

### Mobile — Responsive Drawer & Single-Column Grid

<p align="center">
  <img src="docs/screenshots/mobile-dark.png" alt="SnipVault Mobile Dark Mode" width="380" />
</p>

---

## Features

- **Full Snippet CRUD with Inline Validation** — Create, edit, favorite, and delete snippets via accessible in-page modals (`Title <= 80` chars, `Description <= 140` chars, required code block, and lowercase deduplicated tags).
- **`Ctrl / Cmd + K` Instant Search** — Filter across titles, descriptions, code bodies, languages, and `#tags` in real time.
- **1-Click Copy & Usage Counter** — Copy any snippet via `navigator.clipboard.writeText` (with fallback support), increment its persisted `copyCount`, and display an accessible top-layer toast notification.
- **Language, Tag & Favorite Filtering + Sorting** — Browse `All Snippets`, `Favorites`, per-language counts (`Git`, `Docker`, `Bash`, `JavaScript`, `TypeScript`, `Python`, `SQL`, `CSS`, `Other`), and `Top Tags` pills; sort by `Recently Updated`, `Most Copied`, or `Title A–Z`.
- **LocalStorage Persistence & JSON Backup** — Persists snippets (`snipvault_snippets_v1`) and theme (`snipvault_theme_v1`) safely with `try/catch` storage guards, seeded with 6 starter snippets on first launch, plus validated `.json` export/import merge and starter-pack reset.
- **Dark & Light Themes** — High-contrast semantic CSS token palettes synced to `<html data-theme>` and `<meta name="color-scheme">` so scrollbars, inputs, syntax tokens, and native `<dialog>` backdrops stay consistent.
- **Accessible Native Primitives** — Built with native HTML `<dialog>` (`showModal()` / `close()`), `popover="manual"` toast stack (`@oddbird/popover-polyfill`), skip-to-content link, `inert` background handling, and an accessible slide-over mobile drawer.

---

## Keyboard Shortcuts

| Shortcut | Context | Action |
| --- | --- | --- |
| `Ctrl + K` / `Cmd + K` | Global | Focus and select the search input |
| `Escape` | Search input focused | Clear active query, or blur input when empty |
| `Escape` | Modal or mobile drawer open | Close the active `<dialog>` or mobile sidebar and restore focus |
| `Tab` / `Shift + Tab` | Global / Dialog | Move focus across interactive controls (trapped inside open `<dialog>`) |
| `Enter` | Modal form / buttons | Submit snippet form (outside `<textarea>`) or activate focused control |

---

## Tech Stack & Architecture

- **Framework & Build:** React 19, TypeScript (`strict: true`), Vite (`base: './'` for static hosting)
- **Styling & Icons:** Tailwind CSS v4 (`@tailwindcss/vite`), semantic CSS custom properties, `lucide-react`
- **Testing:** Vitest, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`
- **Deployment:** GitHub Actions (`.github/workflows/deploy.yml`) → GitHub Pages

```text
SnipVault/
├── .github/workflows/deploy.yml   # CI typecheck, test, build & GitHub Pages deploy
├── docs/
│   ├── DESIGN_SYSTEM.md           # Color tokens, typography, and WCAG contrast specs
│   ├── PRD.md                     # Product requirements & data contracts
│   ├── WORKFLOW.md                # End-to-end engineering workflow
│   ├── prototype-ui.html          # Early static UI reference
│   └── screenshots/               # Verified desktop & mobile screenshots
├── src/
│   ├── components/
│   │   ├── ConfirmDeleteModal.tsx # Native <dialog> delete confirmation
│   │   ├── Sidebar.tsx            # 264px desktop rail & mobile slide-over drawer
│   │   ├── SnippetCard.tsx        # Syntax-highlighted card with 1-click copy & actions
│   │   ├── SnippetModal.tsx       # Native <dialog> create/edit form with validation
│   │   ├── Toast.tsx              # Top-layer popover="manual" notification stack
│   │   ├── TopBar.tsx             # Sticky search header, theme toggle & primary CTA
│   │   └── languageStyles.ts      # Language badge token mapping
│   ├── data/starterSnippets.ts    # 6 curated starter snippets for first-run seeding
│   ├── hooks/
│   │   ├── useSnippets.ts         # Snippet state, filtering, sorting & JSON import/export
│   │   └── useTheme.ts            # Dark/light theme state & DOM synchronization
│   ├── types/snippet.ts           # Core TypeScript domain types & language enum
│   ├── utils/
│   │   ├── clipboard.ts           # Clipboard API helper with legacy fallback
│   │   ├── highlight.ts           # Lightweight zero-dependency syntax tokenizer
│   │   └── storage.ts             # Safe localStorage persistence & JSON schema guards
│   ├── App.tsx                    # Main workspace orchestration & shortcut bindings
│   ├── index.css                  # Tailwind v4 entry & semantic theme tokens
│   └── main.tsx                   # App mount & popover polyfill bootstrap
└── vite.config.ts                 # Vite + Vitest jsdom configuration
```

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Run TypeScript typechecking
npm run typecheck

# 4. Run the unit & hook test suite
npm run test

# 5. Build production bundle (typecheck + Vite build -> dist/)
npm run build
```

---

## Roadmap

- [ ] Multi-tag (`AND`) filtering and pinned tag collections
- [ ] Optional Gist / encrypted export sync for cross-device backups
- [ ] Command palette quick-copy directly from `Ctrl/Cmd + K`
- [ ] Custom user-defined language presets and snippet duplication

---

## License

Licensed under the [MIT License](LICENSE). Copyright (c) 2026 GregoriusStvn.
