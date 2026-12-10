<div align="center">

<img src="public/icon.svg" alt="SnipVault Logo" width="72" height="72" />

# SnipVault

Manajer snippet kode dan perintah CLI *local-first* untuk developer — dilengkapi pencarian instan `Ctrl/Cmd + K`, salin 1 klik dengan konfirmasi toast, *syntax highlighting* ringan bebas XSS, portabilitas backup JSON, serta tema OLED Dark & crisp Light tanpa perlu akun atau backend.

[![Web App](https://img.shields.io/badge/Web_App-GitHub_Pages-090D16?style=flat-square&logo=githubpages&logoColor=white)](https://GregoriusStvn.github.io/snipvault/)
[![React 19](https://img.shields.io/badge/React-19-18181B?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-2563EB?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-0F766E?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Vitest-25_Tests_Passing-15803D?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)
[![WCAG 2.1 AA](https://img.shields.io/badge/WCAG_2.1-AA_Contrast-22C55E?style=flat-square)](docs/DESIGN_SYSTEM.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-52525B?style=flat-square)](LICENSE)

<br />

[**Buka Web App**](https://GregoriusStvn.github.io/snipvault/) · [**Sistem Desain**](docs/DESIGN_SYSTEM.md) · [**PRD & Spesifikasi**](docs/PRD.md) · [**Alur Sistem**](docs/WORKFLOW.md)

<br />

<img src="docs/screenshots/desktop-dark.png" alt="Pratinjau Workbench Desktop SnipVault OLED Dark Mode 1440x900" width="100%" />

<sub><b>OLED Dark Workbench (1440×900)</b> — Sidebar koleksi persisten, kolom pencarian `Ctrl K`, state kartu aktif `Copied!`, serta notifikasi toast top-layer.</sub>

</div>

---

## Akses Cepat & Portabilitas

| Mode | Tautan / Perintah | Keterangan |
| :--- | :--- | :--- |
| **Web App (GitHub Pages)** | [**GregoriusStvn.github.io/snipvault**](https://GregoriusStvn.github.io/snipvault/) | Langsung pakai di browser desktop maupun mobile tanpa login atau instalasi |
| **Backup & Migrasi** | `Export / Import (.json)` | Ekspor snapshot bertanggal dan impor file JSON dengan validasi skema & merge aman |
| **Jalankan Lokal** | `npm run dev` | Server development lokal berbasis Vite dengan penyimpanan penuh di browser |

> **Arsitektur Local-First & Privat:** Seluruh koleksi snippet (`snipvault_snippets_v1`) dan preferensi tema (`snipvault_theme_v1`) disimpan langsung di `localStorage` browser dengan penanganan error `try/catch`, sehingga aplikasi bekerja instan, offline-ready, dan bebas ketergantungan server.

---

## Pratinjau Antarmuka

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/desktop-light.png" alt="SnipVault Light Mode Desktop Workbench" width="100%" />
      <br />
      <sub><b>Light Mode Workbench (1440×900)</b> — Permukaan <code>#FFFFFF</code> di atas kanvas <code>#F8FAFC</code>, aksen Emerald <code>#15803D</code>, dan blok kode kontras WCAG AA.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/modal-dark.png" alt="Modal Tambah Snippet SnipVault dengan Fokus Editor Kode" width="100%" />
      <br />
      <sub><b>Modal Tambah Snippet (Native &lt;dialog&gt;)</b> — Form ringkas 2 kolom, editor kode dengan focus ring <code>#22C55E</code>, dan pintasan <code>Ctrl/Cmd + Enter</code>.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/mobile-dark.png" alt="SnipVault Tampilan Mobile Responsif Dark Mode" width="260" />
      <br />
      <sub><b>Mobile Workbench (402×874)</b> — Grid 1 kolom, strip pill filter cepat horizontal, tombol aksi &amp; Copy berstandar sentuh <code>&ge; 44×44px</code>.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/mobile-drawer-dark.png" alt="SnipVault Mobile Navigation Drawer" width="260" />
      <br />
      <sub><b>Mobile Navigation Drawer</b> — Slide-over drawer aksesibel dengan manajemen fokus otomatis, backdrop scrim, serta tombol Export/Import cepat.</sub>
    </td>
  </tr>
</table>

---

## Fitur Utama

- **Manajemen Snippet Penuh (CRUD) & Validasi Inline:** Tambah, ubah, tandai favorit, dan hapus snippet melalui dialog in-page modern (`Judul` maks. 80 karakter, `Deskripsi` maks. 140 karakter, tag lowercase bebas duplikat, tanpa `alert()` atau `confirm()` bawaan browser).
- **Salin 1 Klik & Penghitung Pemakaian:** Salin perintah via `navigator.clipboard.writeText()` (dengan fallback `execCommand`), ubah tombol kartu menjadi `Copied!` dengan border aktif Emerald, naikkan `copyCount` secara persisten, dan tampilkan konfirmasi toast.
- **Pencarian Instan Global (`Ctrl/Cmd + K`):** Filter koleksi secara *real-time* dan *case-insensitive* pada judul, deskripsi, isi kode, bahasa, maupun `#tag`.
- **Navigasi Koleksi, 9 Kategori Bahasa & Tag Populer:** Akses cepat `Semua Snippet`, `Favorit`, 9 kategori (`Git`, `Docker`, `Bash`, `JavaScript`, `TypeScript`, `Python`, `SQL`, `CSS`, `Other`), strip filter cepat khusus layar kecil, hingga 12 tag terpopuler yang dapat diklik, serta pengurutan (*Terbaru diubah*, *Paling sering disalin*, *Judul A–Z*).
- **Syntax Highlighting Ringan Bebas XSS:** Tokenizer kode murni berbasis token (`keyword`, `string`, `comment`, `number`, `flag`, `command`) yang dirender sebagai `<span>` React aman tanpa `dangerouslySetInnerHTML`.
- **6 Starter Snippet & Portabilitas JSON:** Saat vault kosong, otomatis memuat 6 starter snippet siap pakai (`Bash`, `JavaScript`, `Git`, `Docker`, `Python`, `SQL`). Dilengkapi tombol **Export** (`snipvault-backup-YYYY-MM-DD.json`), **Import** tervalidasi, dan **Reset Data Contoh**.
- **OLED Dark & Crisp Light Mode:** Pergantian tema instan yang sinkron antar tab melalui `storage` event, terhubung dengan `<meta name="color-scheme">` dan skrip anti-FOUC sebelum *first paint*.

---

## Sistem Desain & Aksesibilitas

| Aspek | Spesifikasi |
| :--- | :--- |
| **Palet Dark Mode (Default)** | Kanvas OLED `#090D16` · Surface `#0F1523` · Code well `#070A12` · Aksen Emerald `#22C55E` |
| **Palet Light Mode** | Kanvas `#F8FAFC` · Surface `#FFFFFF` · Code well `#F1F5F9` · Aksen Emerald `#15803D` |
| **Tipografi** | `IBM Plex Sans` untuk UI/heading/copy · `JetBrains Mono` (tanpa ligature) untuk kode, tag, & `tabular-nums` |
| **Kontras WCAG 2.1 AA** | Teks utama `>= 15.7:1` · Teks muted `>= 6.4:1` · Elemen UI & badge bahasa `>= 4.5:1` / `>= 3.0:1` |
| **Ergonomi Mobile** | Target sentuh minimum `44×44px`, font input `16px` (cegah auto-zoom iOS), nol horizontal page overflow |

---

## Pintasan Keyboard

| Pintasan | Konteks | Aksi |
| :--- | :--- | :--- |
| `Ctrl + K` / `Cmd + K` | Global | Memfokuskan dan memilih teks pada kolom pencarian utama |
| `Ctrl + Enter` / `Cmd + Enter` | Editor kode di modal | Menyimpan dan menutup modal snippet secara langsung |
| `Escape` | Kolom pencarian fokus | Mengosongkan kueri pencarian aktif atau melepas fokus jika kosong |
| `Escape` | Modal atau mobile drawer | Menutup `<dialog>` / drawer dan mengembalikan fokus ke tombol pemicu |
| `Tab` / `Shift + Tab` | Global / Dialog | Berpindah fokus antar kontrol (terkunci rapi di dalam `<dialog>` / drawer `inert`) |

---

## Arsitektur & Kualitas

- **Persistensi Tangguh (`try/catch`):** Baca/tulis `localStorage` dan validasi JSON impor (`parseImportedSnippets`) terisolasi di [`src/utils/storage.ts`](src/utils/storage.ts) sehingga aplikasi tetap aman pada mode privasi ketat maupun kuota penuh.
- **Primitif Platform Web Modern:**
  - Native HTML `<dialog>` (`showModal()` / `close()`, `overscroll-behavior: contain`, focus restoration otomatis) untuk [`SnippetModal`](src/components/SnippetModal.tsx) dan [`ConfirmDeleteModal`](src/components/ConfirmDeleteModal.tsx).
  - Top-layer notification stack `popover="manual"` pada [`Toast`](src/components/Toast.tsx) (didukung `@oddbird/popover-polyfill` kondisional + fallback `aria-live="polite"` dan auto-pause saat hover/fokus).
  - Atribut `inert` pada workspace utama saat slide-over drawer mobile terbuka serta dukungan native `scrollbar-color` + fallback `@supports`.
- **CI/CD Otomatis GitHub Pages:** Pipeline [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) menjalankan `typecheck`, `test`, dan `build` secara otomatis sebelum deploy ke GitHub Pages setiap push ke `main`.

---

## Tech Stack

| Layer | Teknologi |
| :--- | :--- |
| **Frontend** | React 19, TypeScript (`strict: true`), Vite 8 (`base: './'`) |
| **Styling & Ikon** | Tailwind CSS v4 (`@tailwindcss/vite`), Semantic CSS Custom Properties, Lucide React (`1.75–2.25px` stroke) |
| **Tipografi** | `IBM Plex Sans` & `JetBrains Mono` |
| **Browser API** | Web Storage API (`localStorage`), Clipboard API, HTML `<dialog>`, Popover API (`@oddbird/popover-polyfill`) |
| **Testing** | Vitest 5, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom` |
| **CI/CD** | GitHub Actions & GitHub Pages |

---

## Struktur Proyek

```text
snipvault/
├── .github/workflows/
│   └── deploy.yml                  # Pipeline CI: typecheck, unit test, build, & GitHub Pages
├── docs/
│   ├── screenshots/                # 5 screenshot terverifikasi (desktop dark/light, modal, mobile, drawer)
│   ├── DESIGN_SYSTEM.md            # Token warna, tipografi IBM Plex Sans/JetBrains Mono, & aturan WCAG
│   ├── PRD.md                      # Product Requirements Document & skema data Snippet
│   ├── WORKFLOW.md                 # Diagram arsitektur dan alur interaksi pengguna
│   └── prototype-ui.html           # Prototipe referensi awal berbasis HTML
├── public/
│   └── icon.svg                    # Ikon vektor brand SnipVault (#22C55E + #090D16)
├── src/
│   ├── components/
│   │   ├── ConfirmDeleteModal.tsx  # Dialog konfirmasi hapus berbasis native <dialog>
│   │   ├── Sidebar.tsx             # Sidebar desktop 264px & mobile slide-over drawer 304px
│   │   ├── SnippetCard.tsx         # Kartu snippet dengan badge, code well, tag, & Copy CTA
│   │   ├── SnippetModal.tsx        # Modal tambah/edit 2-kolom + shortcut Ctrl/Cmd+Enter
│   │   ├── Toast.tsx               # Stack notifikasi top-layer popover="manual"
│   │   ├── TopBar.tsx              # Header sticky responsif, pencarian global Ctrl K, & theme toggle
│   │   └── languageStyles.ts       # Pemetaan token warna badge per bahasa pemrograman
│   ├── data/
│   │   └── starterSnippets.ts      # 6 starter snippet awal (Git, Docker, Bash, JS, Python, SQL)
│   ├── hooks/
│   │   ├── useSnippets.ts          # State CRUD, filter, pencarian, sorting, & backup JSON
│   │   └── useTheme.ts             # Manajemen tema dark/light & sinkronisasi antar tab
│   ├── types/
│   │   └── snippet.ts              # Definisi tipe TypeScript domain SnipVault
│   ├── utils/
│   │   ├── clipboard.ts            # Helper salin clipboard dengan fallback legacy
│   │   ├── highlight.ts            # Tokenizer sintaks ringan bebas XSS
│   │   └── storage.ts              # Helper localStorage & parser validasi JSON
│   ├── App.tsx                     # Orkestrasi layout, mobile quick-filter pills, & keyboard shortcuts
│   ├── index.css                   # Entry Tailwind v4, token tema semantik, & top-layer CSS
│   └── main.tsx                    # Bootstrap aplikasi & kondisional popover polyfill
├── LICENSE                         # Lisensi MIT
└── vite.config.ts                  # Konfigurasi Vite & Vitest (jsdom)
```

---

## Menjalankan di Lokal

1. Clone repositori dan install dependencies:
   ```bash
   git clone https://github.com/GregoriusStvn/snipvault.git
   cd snipvault
   npm install
   ```
2. Jalankan development server:
   ```bash
   npm run dev
   ```
3. Jalankan validasi tipe TypeScript, unit test, dan build produksi:
   ```bash
   npm run typecheck
   npm run test
   npm run build
   ```

---

## Dokumentasi & Lisensi

- [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md): Token warna Dark/Light, tipografi, kontras WCAG 2.1 AA, dan spesifikasi komponen.
- [`docs/PRD.md`](docs/PRD.md): Kebutuhan produk, ruang lingkup MVP, dan skema data `Snippet`.
- [`docs/WORKFLOW.md`](docs/WORKFLOW.md): Alur kerja pengembangan dan diagram interaksi data.
- Dirilis di bawah lisensi **MIT**. Lihat [`LICENSE`](LICENSE) untuk detail lengkapnya.
