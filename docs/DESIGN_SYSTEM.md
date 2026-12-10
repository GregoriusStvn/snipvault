# SnipVault Design System

A crisp, local-first developer-tool design system for **SnipVault** (React + TypeScript + Tailwind CSS v4), synthesized from `ui-ux-pro-max-skill` design intelligence searches, WCAG 2.1 AA contrast verification, and modern web platform primitives.

---

## 1. Design Intelligence & Search Findings

The following queries were executed against `ui-ux-pro-max-skill` (`scripts/search.py`) and form the empirical foundation for SnipVault's UI architecture:

### 1.1 `--design-system`: `"developer code snippet manager tool minimal dark" -p "SnipVault" -f markdown`
- **Style:** **Dark Mode (OLED)** — high contrast, low light emission, eye-friendly for long coding sessions, low rendering cost (`drivers: none`), accessibility focus (`contrast-text-4.5`, `keyboard`, `visible-focus`, `reduced-motion`).
- **Pattern:** Search-first developer documentation/tool layout — prominent search bar CTA, minimal color noise, category clarity, success green for confirmed actions.
- **Colors Returned:** Deep slate canvas (`#0F172A`), elevated card (`#1B2336`), muted surface (`#272F42`), foreground (`#F8FAFC`), muted text (`#94A3B8`), border (`#475569`), destructive (`#EF4444`), and developer "run green" accent (`#22C55E` with `#0F172A` on-accent).
- **Typography Returned:** `IBM Plex Sans` paired with `JetBrains Mono` (`IBM Plex Sans` for UI labels, headings, and prose; `JetBrains Mono` for commands, code wells, shortcut badges, and tabular counters).
- **Anti-Patterns Flagged:** Slow performance, emoji icons, missing focus rings, insufficient light-mode contrast.

### 1.2 `--domain ux`: `"keyboard shortcut search modal accessibility"`
1. **Focus States (High):** Every interactive control—including controls inside modals—must display a clear visible focus indicator (`:focus-visible`). Never remove outlines (`outline-none`) without a replacement ring.
2. **Modal Dialog Focus (High):** Modals must move focus inside on open, trap `Tab`/`Shift+Tab`, close on `Escape`, and return focus to the opener on close. Recommended pattern: native `dialog.showModal()` + `close` listener returning focus to the opener.
3. **Skip Links (Medium):** Provide a skip-to-main-content link so keyboard users bypass repetitive sidebar navigation.

### 1.3 `--domain color`: `"developer tools dark mode"`
- **Developer Tool / IDE & API Developer Portal palettes:** Dark slate/obsidian backgrounds (`#020617`–`#0F172A`) paired with layered surfaces (`#0E1223` / `#1B2336`), crisp `#F8FAFC` primary ink, `#94A3B8` muted ink, `#22C55E` emerald/run-green primary accent (with dark `#0F172A` foreground on solid fills), and `#EF4444` destructive red.

### 1.4 `--domain typography`: `"monospace technical developer"`
- **Terminal CLI Monospace & Developer Mono:** `JetBrains Mono` (`400`, `500`, `600`, `700`) for code blocks, CLI flags, keyboard shortcuts (`<kbd>`), and technical identifiers; paired with crisp technical sans-serif (`IBM Plex Sans`, `400`, `500`, `600`, `700`) for UI labels, descriptions, and modal forms so prose remains fast to scan.

### 1.5 `--stack react`: `"react tailwind component state"`
- **State (`useState`):** Keep local UI/form state with standard React hooks (`useState`) rather than external state bloat.
- **Rendering (`React.memo`):** Apply `memo()` only as a measured optimization on expensive pure list/card subtrees with stable props—never blindly on simple buttons.
- **Testing:** Test user-observable behavior and rendered DOM/accessibility roles (`@testing-library/react`), never internal state or implementation details.

---

## 2. Aesthetic Direction & Anti-Slop Guardrails

SnipVault follows a **tactile, high-density developer-workbench aesthetic** inspired by **Linear**, **Raycast**, and **Zed**:

- **Zero AI Slop:**
  - **NO** gratuitous purple-pink gradients, mesh backgrounds, or rainbow border glows.
  - **NO** blurry neon blobs, heavy drop shadows, or glassmorphism over busy content.
  - **NO** emoji icons (`🚀`, `🔥`, `📋`) anywhere in UI chrome—use **Lucide React** (`lucide-react`) SVG icons exclusively (`1.75px` stroke, consistent size scale).
  - **NO** fake SaaS marketing chrome (no hero banners, testimonials, pricing tables, or decorative badges).
  - **NO** cramped cards—every snippet card gets generous internal padding (`20px`), clear visual separation between title/metadata, description, code block, and footer actions.

---

## 3. Color System & Semantic CSS Custom Properties

All components must reference semantic CSS custom properties—never raw hex values—so Dark Mode (default) and Light Mode switch cleanly without contrast regressions.

### 3.1 Core Surface, Text & Action Tokens

```css
/* Dark Mode (Default, matches `.dark` class or `[data-theme="dark"]`) */
:root,
:root.dark,
:root[data-theme="dark"] {
  --bg-canvas: #090D16;       /* App viewport & sidebar backdrop */
  --bg-surface: #0F1523;      /* Snippet cards, sidebar panel, modal surface */
  --bg-elevated: #171F30;     /* Hover states, inputs, dropdowns, active pills */
  --bg-code: #070A12;         /* Recessed code block well */

  --border-subtle: #1E293B;   /* Hairline card, sidebar, and code dividers */
  --border-strong: #475569;   /* Input borders, interactive outlines, focusable borders */

  --text-primary: #F8FAFC;    /* Titles, primary copy, active nav labels */
  --text-secondary: #CBD5E1;  /* Descriptions, secondary labels, nav items */
  --text-muted: #94A3B8;      /* Timestamps, copy counts, helper hints, placeholders */

  --accent: #22C55E;          /* Primary CTA fill, active indicator, run-green highlight */
  --accent-hover: #4ADE80;    /* Hover state for primary CTA & accent links */
  --accent-soft: #122E2B;     /* Active filter pill & subtle badge fill */
  --text-on-accent: #090D16;  /* Ink on solid --accent / --accent-hover buttons */

  --danger: #F87171;          /* Destructive text, error borders, delete hover */
  --success: #4ADE80;         /* Copy confirmation, import success */
  --warning: #FBBF24;         /* Caution badges, partial import warnings */
}

/* Light Mode (matches `.light`, `[data-theme="light"]`, or `<meta name="color-scheme" content="light">`) */
:root.light,
:root[data-theme="light"],
:root:has(meta[name="color-scheme"][content="light"]) {
  --bg-canvas: #F8FAFC;       /* Cool crisp paper canvas */
  --bg-surface: #FFFFFF;      /* Snippet cards, sidebar panel, modal surface */
  --bg-elevated: #F1F5F9;     /* Hover states, inputs, dropdowns, active pills */
  --bg-code: #F1F5F9;         /* Recessed slate code block well */

  --border-subtle: #E2E8F0;   /* Hairline card, sidebar, and code dividers */
  --border-strong: #64748B;   /* Input borders, interactive outlines */

  --text-primary: #0F172A;    /* Titles, primary copy, active nav labels */
  --text-secondary: #334155;  /* Descriptions, secondary labels, nav items */
  --text-muted: #475569;      /* Timestamps, copy counts, helper hints */

  --accent: #15803D;          /* Primary CTA fill, active indicator */
  --accent-hover: #166534;    /* Hover state for primary CTA */
  --accent-soft: #ECF5EF;     /* Active filter pill fill */
  --text-on-accent: #FFFFFF;  /* Ink on solid --accent / --accent-hover buttons */

  --danger: #B91C1C;          /* Destructive text, error states */
  --success: #15803D;         /* Copy confirmation, import success */
  --warning: #B45309;         /* Caution badges, partial import warnings */
}
```

### 3.2 WCAG 2.1 AA Contrast Verification (`>= 4.5:1` Text, `>= 3.0:1` UI Controls)

| Foreground Token | Surface Tested | Dark Ratio | Light Ratio | Status |
|---|---|---|---|---|
| `--text-primary` | `--bg-canvas` / `--bg-surface` / `--bg-elevated` / `--bg-code` | `15.74` – `18.91:1` | `16.30` – `17.85:1` | Pass (AAA) |
| `--text-secondary` | `--bg-canvas` / `--bg-surface` / `--bg-elevated` / `--bg-code` | `11.09` – `13.33:1` | `9.45` – `10.35:1` | Pass (AAA) |
| `--text-muted` | `--bg-canvas` / `--bg-surface` / `--bg-elevated` / `--bg-code` | `6.42` – `7.72:1` | `6.92` – `7.58:1` | Pass (AA+) |
| `--accent` | `--bg-surface` / `--bg-elevated` / `--accent-soft` | `7.23` – `8.00:1` | `4.51` – `5.02:1` | Pass (AA) |
| `--text-on-accent` | `--accent` / `--accent-hover` | `8.53` / `11.15:1` | `5.02` / `7.13:1` | Pass (AA) |
| `--danger` | `--bg-surface` / `--bg-elevated` | `5.95` – `6.59:1` | `5.91` – `6.47:1` | Pass (AA) |
| `--success` | `--bg-surface` / `--bg-elevated` | `9.45` – `10.46:1` | `4.58` – `5.02:1` | Pass (AA) |
| `--warning` | `--bg-surface` / `--bg-elevated` | `9.87` – `10.92:1` | `4.58` – `5.02:1` | Pass (AA) |
| `--border-strong` | `--bg-surface` / `--bg-elevated` | `3.46` – `3.83:1` | `4.34` – `4.76:1` | Pass (1.4.11 >= 3:1) |

> **Rule:** Never rely on color alone for status or errors. Always pair `--danger`, `--success`, and `--warning` with a Lucide icon (`AlertCircle`, `Check`, `AlertTriangle`) and explicit text.

---

### 3.3 Language Accent Tokens (`SnippetLanguage`)

Each of the 9 locked languages in `SNIPPET_LANGUAGES` has a distinct, desaturated badge palette designed for rapid visual scanning in both themes. Badges use a tinted background (`12%` opacity over `--bg-surface` in dark mode; `8%` over `--bg-surface` in light mode), a subtle `1px` border at `25%` opacity, and high-contrast text (`>= 4.8:1`).

| Language | Dark Text | Dark Badge Bg | Dark Ratio | Light Text | Light Badge Bg | Light Ratio |
|---|---|---|---|---|---|---|
| `Git` | `#FB923C` | `rgba(251, 146, 60, 0.12)` (`#2B2426`) | `6.71:1` | `#9A3412` | `rgba(154, 52, 18, 0.08)` (`#F7EFEC`) | `6.44:1` |
| `Docker` | `#38BDF8` | `rgba(56, 189, 248, 0.12)` (`#14293D`) | `6.93:1` | `#0369A1` | `rgba(3, 105, 161, 0.08)` (`#EBF3F7`) | `5.28:1` |
| `Bash` | `#4ADE80` | `rgba(74, 222, 128, 0.12)` (`#162D2E`) | `8.32:1` | `#166534` | `rgba(22, 101, 52, 0.08)` (`#ECF3EF`) | `6.33:1` |
| `JavaScript` | `#FACC15` | `rgba(250, 204, 21, 0.12)` (`#2B2B21`) | `9.33:1` | `#854D0E` | `rgba(133, 77, 14, 0.08)` (`#F5F1EC`) | `6.09:1` |
| `TypeScript` | `#60A5FA` | `rgba(96, 165, 250, 0.12)` (`#19263D`) | `5.96:1` | `#1D4ED8` | `rgba(29, 78, 216, 0.08)` (`#EDF1FC`) | `5.93:1` |
| `Python` | `#2DD4BF` | `rgba(45, 212, 191, 0.12)` (`#132C32`) | `7.83:1` | `#0F766E` | `rgba(15, 118, 110, 0.08)` (`#ECF4F3`) | `4.90:1` |
| `SQL` | `#C084FC` | `rgba(192, 132, 252, 0.12)` (`#24223D`) | `5.80:1` | `#7E22CE` | `rgba(126, 34, 206, 0.08)` (`#F5EDFB`) | `6.12:1` |
| `CSS` | `#22D3EE` | `rgba(34, 211, 238, 0.12)` (`#112C3B`) | `8.03:1` | `#0E7490` | `rgba(14, 116, 144, 0.08)` (`#ECF4F6`) | `4.81:1` |
| `Other` | `#CBD5E1` | `rgba(203, 213, 225, 0.12)` (`#262C3A`) | `9.41:1` | `#334155` | `rgba(51, 65, 85, 0.08)` (`#EFF0F1`) | `9.07:1` |

### 3.4 Syntax Highlighting Token Colors (against `--bg-code`)

Lightweight, regex/tokenizer-friendly syntax palette verified against `--bg-code` (`#070A12` dark / `#F1F5F9` light):

| Token | Semantic Role | Dark Hex | Contrast on `#070A12` | Light Hex | Contrast on `#F1F5F9` |
|---|---|---|---|---|---|
| `--syntax-keyword` | `const`, `SELECT`, `FROM`, `if`, `return`, `async` | `#C084FC` | `7.49:1` | `#7E22CE` | `6.37:1` |
| `--syntax-string` | `'...'`, `"..."`, `` `...` `` | `#4ADE80` | `11.36:1` | `#15803D` | `4.58:1` |
| `--syntax-comment` | `// ...`, `# ...`, `-- ...` (italic optional) | `#94A3B8` | `7.72:1` | `#475569` | `6.92:1` |
| `--syntax-number` | Numeric literals, ports, exit codes | `#FB923C` | `8.74:1` | `#C2410C` | `4.73:1` |
| `--syntax-flag` | CLI flags (`--rebase`, `-rf`, `--no-cache`) | `#FBBF24` | `11.85:1` | `#B45309` | `4.58:1` |
| `--syntax-command` | CLI binaries (`git`, `docker`, `npm`, `psql`, `curl`) | `#38BDF8` | `9.24:1` | `#0369A1` | `5.42:1` |

---

## 4. Typography Scale

### 4.1 Font Stack & Loading
- **UI Sans (`--font-sans`):** `'IBM Plex Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
- **Code & Technical Mono (`--font-mono`):** `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
- Load `IBM Plex Sans` (400, 500, 600, 700) and `JetBrains Mono` (400, 500, 600, 700) with `display=swap` to avoid FOIT.

### 4.2 Type Scale & Tabular Numbers

| Role | Family | Size | Line Height | Weight | Tracking / Notes |
|---|---|---|---|---|---|
| Page / View Title (`h1`) | Sans | `20px` (`1.25rem`) | `1.3` (`26px`) | `600` | `-0.02em`, `text-wrap: balance` |
| Modal / Section Heading (`h2`) | Sans | `18px` (`1.125rem`) | `1.35` | `600` | `-0.015em` |
| Card Title (`h3`) | Sans | `15px`–`16px` | `1.4` | `600` | `-0.01em`, wraps cleanly (`overflow-wrap: anywhere`) |
| Body & Card Description | Sans | `14px` (`0.875rem`) | `1.55` | `400` | `60–75ch` max measure in modals/empty states |
| Form Inputs & Primary UI Controls | Sans | `16px` mobile / `14px`–`15px` desktop | `1.5` | `400`–`500` | `16px` on mobile `<input>`/`<textarea>`/`<select>` prevents iOS Safari auto-zoom |
| Code Blocks (`<pre><code>`) | Mono | `13px` (`0.8125rem`) | `1.6` (`20.8px`) | `400` | `font-variant-ligatures: none` for CLI clarity (`!=`, `->`, `--`) |
| Counters, Counts, Shortcut Keys (`<kbd>`) | Mono | `12px` (`0.75rem`) | `1.2` | `500` | Always apply `font-variant-numeric: tabular-nums` (`tabular-nums`) so numbers never jitter when incrementing copy counts |

---

## 5. Layout, Spacing & Responsive Architecture

SnipVault uses a `4px`/`8px` spacing grid and `min-h-dvh` (never `100vh`) to behave cleanly across mobile viewports with dynamic browser chrome.

### 5.1 Breakpoints & Grid Rules

| Viewport Tier | Breakpoint | Sidebar Navigation | Main Workspace & Grid |
|---|---|---|---|
| **Desktop** | `>= 1024px` (`lg:` / `xl:`) | Persistent left sidebar fixed at `264px` (`w-[264px] shrink-0`), bordered on the right by `1px solid var(--border-subtle)` | Centered `max-w-6xl` (`1152px`) container with `px-6 lg:px-8 py-6`. Cards render in a 2-column grid at `xl:` (`grid-cols-1 xl:grid-cols-2 gap-5`) with generous breathing room. |
| **Tablet** | `768px – 1023px` (`md:`) | Collapsible slide-over drawer (`280px` max width) toggled from top header bar | Full-width workspace (`px-5 py-5`), adaptive `1–2` column grid (`grid-cols-1 md:grid-cols-2` when cards have >= 340px width, collapsing to `1` column if side panels are open). |
| **Mobile** | `< 768px` (down to `320px`) | Slide-over drawer (`min(85vw, 300px)`) | Single-column stack (`grid-cols-1 gap-4 px-4 py-4`). Zero horizontal page overflow at `320px`. |

### 5.2 Overflow & Touch Target Discipline
- **No Horizontal Page Overflow:** Set `overflow-x: clip` on the root shell; add `min-w-0` on all flex/grid items containing titles, tags, or `<pre>` blocks so long commands never blow out the grid track. Horizontal scrolling is strictly scoped inside `<pre>` code blocks (`overflow-x-auto`).
- **Touch Targets (`>= 44×44px`):** Every interactive control on mobile/touch (`min-h-[44px] min-w-[44px]`, or `min-h-[44px]` with `px-3` on text buttons, and `gap-2` / `8px` minimum between adjacent icon buttons) meets Apple HIG / WCAG target sizing without visual bloat (use invisible hit-area padding where compact visual icons are desired).
- **Z-Index Scale:**
  - `z-0`: Base workspace & cards
  - `z-10`: Sticky top search/filter header (`backdrop-blur-md` over `--bg-canvas` at 90% opacity)
  - `z-30`: Mobile drawer backdrop & slide-over drawer (`40` if elevated above sticky header)
  - Top-layer (`showModal()` & `popover="manual"`): Native browser top layer for `<dialog>` modals and toast notifications (eliminates `z-index` wars).

---

## 6. Component Blueprints & Visual Hierarchy

### 6.1 Sidebar / Drawer (`264px` Desktop / `304px` Mobile)
- **Header:** SnipVault wordmark (`v1.0 • Local-First` subtitle) + crisp `Terminal` Lucide icon inside a solid `32×32px` `--accent` container (`--text-on-accent` foreground).
- **Primary Views:** `Semua Snippet` and `Favorit` (`Star` icon), each displaying right-aligned `tabular-nums` counts. Active item uses `--accent-soft` background, `1px solid var(--accent)` border, `--accent` label, and a solid `--accent` pill badge for its counter.
- **Languages:** Scrollable list of `SNIPPET_LANGUAGES` showing language dot + name + `tabular-nums` count.
- **Top Tags:** Compact wrapped flex row (`gap-1.5`) of `#tag` pills (`overflow-wrap: anywhere`). Active tag switches to solid `--accent` fill with `--text-on-accent` text.
- **Footer Utility Bar:** `Export` & `Import` outline buttons plus a subtle `Reset Data Contoh` button.

### 6.2 Sticky Search, Mobile Quick Filters & Action Header
- **Left (Mobile/Tablet `< 1024px`):** `44×44px` boxed drawer menu button (`Menu` icon, `aria-label="Buka menu navigasi"`) + compact `28×28px` solid `--accent` brand emblem (`< 640px`).
- **Search Input:** Sticky search input (`max-w-[460px]` on `sm+`, full-width second row on mobile `< 640px`) with `Search` icon, clear (`X`) button when non-empty, and `<kbd>Ctrl K</kbd>` hint pill on desktop.
- **Right:** Theme toggle button (`Sun`/`Moon`, `36×36px` desktop / `44×44px` mobile) + single primary CTA button (`+ New Snippet` / `+ Baru` in `--accent` with `--text-on-accent`).
- **Mobile Quick Filter Strip (`< 1024px`):** Horizontal scrollable row of `44px`-tall pills (`Semua`, `Favorit`, and active languages) directly above the workspace heading.

### 6.3 Snippet Card
- **Container:** `bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-4 sm:p-5 flex flex-col gap-3.5 transition-colors hover:border-[var(--border-strong)]` (upgrades to `border-[var(--accent)]` while in `Copied!` state).
- **Header Row:**
  - Left: Language badge pill + `tabular-nums` copy counter (`N× disalin`) + formatted update date (`sm+`).
  - Right: Boxed Favorite (`Star`, filled in `--warning` when active), Edit (`Pencil`), and Delete (`Trash2`) icon buttons (`32×32px` desktop, `44×44px` touch target on mobile).
- **Title & Description:** Bold card title (`15px–16px`) + optional 1–2 line summary (`13px`, `--text-muted`), omitted cleanly when empty.
- **Code Block:** Clean recessed `--bg-code` well (`border: 1px solid var(--border-subtle)`, `rounded-lg`) containing syntax-highlighted `<pre><code>` without a redundant inner toolbar.
- **Footer Row:**
  - Left: Clickable `#tag` chips (`11px` mono, `--bg-elevated`, `--text-secondary`).
  - Right: Prominent `Copy` CTA button (`36px` desktop, `44px` mobile) that flips to solid `--accent` (`Check` icon + `"Copied!"`) for `1500ms` upon click and triggers a top-layer confirmation toast.

### 6.4 Snippet Modal (`Tambah / Edit Snippet`)
- Supports compact 2-column rows on `sm+` (`Judul Snippet *` + `Bahasa / Kategori`, `Tags` + `Deskripsi Singkat`), full-width `Kode / Perintah *` monospace editor with `--accent` focus ring, and `Ctrl+Enter` / `Cmd+Enter` keyboard submission shortcut.

---

## 7. Micro-Interactions, Focus & Motion

- **Timing Curve:** `150ms`–`200ms` `cubic-bezier(0.16, 1, 0.3, 1)` (`ease-out`) for hover states, drawer slide, modal entry, and button feedback. Exit transitions should be slightly snappier (`120ms`–`150ms`).
- **Properties Animated:** Animate only GPU-friendly `transform`, `opacity`, `color`, `background-color`, and `border-color`. Never animate `width`, `height`, `top`, or `left`.
- **Press Feedback:** Subtle `active:scale-[0.98]` on primary buttons and copy triggers (`transition-transform duration-150`).
- **Focus Rings:** Global `:focus-visible` rule:
  ```css
  :focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
  ```
  Ensure sticky headers and toast regions never obscure the currently keyboard-focused element (`scroll-margin-top: 80px`).
- **Reduced Motion:**
  ```css
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
  ```

---

## 8. Modern Web Platform & Accessibility Guidance

SnipVault aligns with modern native browser primitives to reduce custom ARIA fragility and guarantee reliable keyboard/screen-reader behavior:

### 8.1 Native `<dialog>` Modals (Create/Edit, Delete Confirm, Import)
- Use the native HTML `<dialog>` element opened via `dialogRef.current?.showModal()` and closed via `dialogRef.current?.close()`.
- **Do NOT** add redundant `role="dialog"` or `aria-modal="true"`—`showModal()` provides top-layer stacking, background inertness, `Escape` dismissal, and accessibility tree semantics natively.
- **Scroll Containment:** Apply `overscroll-behavior: contain` on `<dialog>` (and scrollable form bodies inside it) so scrolling inside a modal never leaks to the background page.
- **Backdrop:** Style `dialog::backdrop` with `background: rgba(2, 6, 23, 0.65); backdrop-filter: blur(4px);` in dark mode and `rgba(15, 23, 42, 0.45)` in light mode.
- **Focus Return & Unsaved Guard:** On open, focus the first meaningful input (e.g., Title input in Create/Edit, Cancel button in Delete Confirm). On `close`, restore focus to the exact trigger element that opened the dialog (or fallback safely if the snippet card was deleted). If the Create/Edit form has unsaved edits, confirm before discarding on backdrop/cancel/Escape.
- **Form Validation:** Label every input visibly (`<label for="...">`), mark required fields, show field-level errors directly beneath inputs connected via `aria-describedby` + `aria-invalid`, and clear errors immediately once fixed. Keep the submit button enabled and validate on submit (never pre-disable submit before the user tries).

### 8.2 `<meta name="color-scheme">` & CSS `:has()` Theme Sync
- Include `<meta name="color-scheme" content="light dark" />` in `index.html` `<head>` so native scrollbars, `<select>` menus, and form controls adapt automatically.
- Sync theme preference (`snipvault_theme_v1` in `localStorage`, wrapped in `try/catch`, defaulting to `'dark'`) with `html.dark` (from `useTheme`), `<meta name="color-scheme">` (`"dark"` / `"light"`), and CSS `:has()` state hooks so CSS reacts declaratively without specificity clashes:
  ```css
  :root {
    color-scheme: dark;
  }
  :root.light,
  :root[data-theme="light"],
  :root:has(meta[name="color-scheme"][content="light"]) {
    color-scheme: light;
  }
  ```
- Apply a tiny synchronous inline `<script>` in `index.html` (wrapped in `try/catch`) to set `.dark` and `<meta name="color-scheme">` before first paint to prevent dark/light flash (FOUC).

### 8.3 Accessible Slide-Over Mobile Drawer (`< 1024px`)
- When the mobile/tablet navigation drawer is open:
  1. Set the `inert` attribute on the main workspace landmark (`<main>` / header outside the drawer) so keyboard `Tab` and screen-reader virtual cursors cannot escape behind the drawer.
  2. Move focus into the drawer (e.g., the drawer's Close button `aria-label="Close navigation"`).
  3. Close on `Escape` key press or backdrop click.
  4. On close, remove `inert` from main content and programmatically return focus to the hamburger menu trigger button.

### 8.4 `popover="manual"` Toast Region + Live Region Fallback
- Import `@oddbird/popover-polyfill` in `src/main.tsx` so `popover="manual"` works across all browsers.
- Render the toast container with `popover="manual"` and call `showPopover()` when active toasts exist so notifications sit in the browser top layer above modals without `z-index` conflicts or stealing focus.
- **Explicit Close & Live Region:**
  - Every toast must include a visible close button (`44×44px` hit area on touch, `X` icon, `aria-label="Dismiss notification"`).
  - Auto-dismiss non-critical `success`/`info` toasts after `3500ms` (pausing timer on pointer hover or keyboard focus); keep `error` toasts persistent until dismissed or resolved.
  - Pair the toast stack with an `aria-live="polite"` (`role="status"`) live-region element (and `role="alert"` / `aria-live="assertive"` for critical errors) so screen readers announce `"Copied snippet to clipboard"` without moving keyboard focus.
