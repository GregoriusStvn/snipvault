<div align="center">

<img src="public/icon.svg" alt="SnipVault Logo" width="72" height="72" />

# SnipVault

Manajer snippet kode dan perintah CLI *local-first* untuk developer dengan pencarian instan `Ctrl/Cmd + K`, salin 1 klik, *syntax highlighting* ringan, backup JSON, serta mode gelap & terang tanpa perlu akun atau server.

[![Web App](https://img.shields.io/badge/Web_App-GitHub_Pages-090D16?style=flat-square&logo=githubpages&logoColor=white)](https://GregoriusStvn.github.io/snipvault/)
[![React 19](https://img.shields.io/badge/React-19-18181B?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-2563EB?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-0F766E?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Vitest-25_Tests_Passing-15803D?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-52525B?style=flat-square)](LICENSE)

<br />

[**Buka Web App**](https://GregoriusStvn.github.io/snipvault/) · [**Sistem Desain**](docs/DESIGN_SYSTEM.md) · [**PRD & Spesifikasi**](docs/PRD.md)

<br />

<img src="docs/screenshots/desktop-dark.png" alt="Pratinjau Workbench Desktop SnipVault Dark Mode 1440x900" width="100%" />

<sub>Pratinjau workbench desktop Dark Mode (1440x900) dengan 6 starter snippet siap pakai.</sub>

</div>

---

## Akses Cepat

| Mode | Tautan / Perintah | Keterangan |
| :--- | :--- | :--- |
| **Web App (GitHub Pages)** | [**GregoriusStvn.github.io/snipvault**](https://GregoriusStvn.github.io/snipvault/) | Langsung pakai di browser desktop maupun HP tanpa login atau instalasi |
| **Backup & Portabilitas** | `Export / Import (.json)` | Cadangkan dan pulihkan koleksi snippet lintas perangkat melalui file JSON tervalidasi |
| **Mode Lokal** | `npm run dev` | Jalankan penuh secara lokal dengan Vite dev server |

> **Local-First & Tanpa Akun:** Seluruh snippet dan preferensi tema tersimpan langsung di `localStorage` browser (`snipvault_snippets_v1` dan `snipvault_theme_v1`) dengan perlindungan `try/catch`, sehingga data tetap privat, instan, dan bisa dipakai offline.

---

## Pratinjau Antarmuka

<table>
  <tr>
    <td width="68%" align="center">
      <img src="docs/screenshots/desktop-light.png" alt="Pratinjau SnipVault Light Mode Desktop 1440x900" width="100%" />
      <br />
      <sub><b>Light Mode (Desktop 1440x900)</b> — Kontras WCAG AA &ge; 4.5:1 dengan blok kode terang yang tetap nyaman dibaca.</sub>
    </td>
    <td width="32%" align="center">
      <img src="docs/screenshots/mobile-dark.png" alt="Pratinjau SnipVault Responsif Mobile 390x844" width="230" />
      <br />
      <sub><b>Responsif Mobile (390x844)</b> — Grid 1 kolom, slide-over drawer, dan target sentuh &ge; 44px.</sub>
    </td>
  </tr>
</table>

---

## Fitur Utama

- **Manajemen Snippet (CRUD) & Validasi Inline:** Buat, edit, tandai favorit, dan hapus snippet melalui modal in-page yang aksesibel (`Title` maks. 80 karakter, `Description` maks. 140 karakter, tag lowercase bebas duplikat, serta tanpa `alert()` atau `confirm()` bawaan browser).
- **Pencarian Instan (`Ctrl/Cmd + K`):** Filter daftar snippet secara *real-time* berdasarkan kecocokan *case-insensitive* pada judul, deskripsi, isi kode, bahasa, maupun `#tag`.
- **Salin 1 Klik & Penghitung Pemakaian:** Salin potongan kode ke clipboard lewat `navigator.clipboard.writeText()` (dengan fallback `execCommand`), ubah status tombol menjadi `Copied!`, tambah `copyCount` secara persisten, dan tampilkan notifikasi toast.
- **Filter Bahasa, Favorit, Tag Populer & Pengurutan:** Navigasi cepat untuk `Semua Snippet`, `Favorit`, 9 kategori bahasa (`Git`, `Docker`, `Bash`, `JavaScript`, `TypeScript`, `Python`, `SQL`, `CSS`, `Other`), 12 tag teratas yang bisa diklik, serta pengurutan berdasarkan *Terbaru diubah*, *Paling sering disalin*, atau *Judul (A–Z)*.
- **Syntax Highlighting Ringan & Aman:** Pewarnaan sintaks berbasis token (`keyword`, `string`, `comment`, `number`, `flag`, `command`) menggunakan elemen `<span>` React murni tanpa `dangerouslySetInnerHTML`.
- **Persistensi Lokal, Starter Pack & Backup JSON:** Saat pertama kali dibuka dengan penyimpanan kosong, aplikasi otomatis memuat 6 starter snippet (`Git`, `Docker`, `JavaScript`, `Python`, `SQL`, `Bash`). Dilengkapi ekspor ke `snipvault-backup-YYYY-MM-DD.json`, impor JSON dengan validasi skema & merge aman, serta tombol reset data contoh.
- **Dark Mode & Light Mode:** Toggle tema instan yang tersinkronisasi antar tab melalui `storage` event, terhubung ke `<meta name="color-scheme">` dan skrip anti-FOUC agar tidak berkedip saat halaman dimuat.

---

## Pintasan Keyboard

| Pintasan | Konteks | Aksi |
| :--- | :--- | :--- |
| `Ctrl + K` / `Cmd + K` | Global | Memfokuskan dan memilih teks pada kolom pencarian |
| `Escape` | Kolom pencarian fokus | Mengosongkan kueri aktif atau melepas fokus jika kosong |
| `Escape` | Modal atau mobile drawer terbuka | Menutup `<dialog>` / drawer aktif dan mengembalikan fokus ke pemicu |
| `Tab` / `Shift + Tab` | Global / Dialog | Berpindah fokus antar kontrol interaktif (terkunci rapi di dalam `<dialog>`) |
| `Enter` | Form modal / tombol | Menyimpan form snippet (di luar `<textarea>`) atau mengaktifkan kontrol fokus |

---

## Arsitektur & Kualitas

- **Persistensi Aman (`try/catch`):** Seluruh operasi baca/tulis `localStorage` dan validasi JSON impor (`parseImportedSnippets`) terisolasi di [`src/utils/storage.ts`](./src/utils/storage.ts) sehingga aplikasi tetap stabil pada mode privasi ketat atau kuota penyimpanan penuh.
- **Tokenizer Bebas XSS (`tokenizeCode`):** Pemrosesan kode pada [`src/utils/highlight.ts`](./src/utils/highlight.ts) merender setiap token sebagai teks React biasa tanpa injeksi HTML mentah.
- **Primitif Web Modern & Aksesibilitas:** Menggunakan elemen native HTML `<dialog>` (`showModal()` / `close()` + `overscroll-behavior: contain`), region notifikasi `popover="manual"` (dengan `@oddbird/popover-polyfill` kondisional & fallback `aria-live="polite"`), *skip link* ke konten utama, atribut `inert` saat drawer mobile terbuka, dan target sentuh minimum `44×44px` di layar kecil.
- **CI/CD Otomatis GitHub Pages:** Workflow [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) menjalankan `typecheck`, `test`, dan `build` secara otomatis sebelum melakukan *deploy* ke GitHub Pages pada setiap push ke branch `main`.

---

## Tech Stack

- **Framework:** React 19, TypeScript (`strict: true`), Vite (`base: './'`)
- **Styling & UI:** Tailwind CSS v4 (`@tailwindcss/vite`), Semantic CSS Custom Properties, Lucide React Icons, `Inter` & `JetBrains Mono`
- **Utilitas & Persistensi:** Web Storage API (`localStorage`), Clipboard API, `@oddbird/popover-polyfill`
- **Testing:** Vitest, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`
- **CI/CD & Hosting:** GitHub Actions, GitHub Pages

---

## Struktur Proyek

```text
snipvault/
├── .github/workflows/
│   └── deploy.yml                  # CI typecheck, unit test, build, & deploy GitHub Pages
├── docs/
│   ├── screenshots/                # Screenshot terverifikasi (desktop dark/light & mobile)
│   ├── DESIGN_SYSTEM.md            # Spesifikasi token warna, tipografi, & kontras WCAG AA
│   ├── PRD.md                      # Product Requirements Document & skema data
│   ├── WORKFLOW.md                 # Alur pengembangan & interaksi sistem
│   └── prototype-ui.html           # Prototipe referensi awal berbasis HTML
├── public/
│   └── icon.svg                    # Ikon vektor SnipVault
├── src/
│   ├── components/
│   │   ├── ConfirmDeleteModal.tsx  # Modal konfirmasi hapus berbasis native <dialog>
│   │   ├── Sidebar.tsx             # Sidebar desktop 264px & slide-over drawer mobile
│   │   ├── SnippetCard.tsx         # Kartu snippet dengan syntax token & tombol copy 1 klik
│   │   ├── SnippetModal.tsx        # Modal tambah/edit snippet dengan validasi inline
│   │   ├── Toast.tsx               # Stack notifikasi top-layer popover="manual"
│   │   ├── TopBar.tsx              # Header pencarian sticky, toggle tema, & CTA utama
│   │   └── languageStyles.ts       # Pemetaan warna badge per bahasa pemrograman
│   ├── data/
│   │   └── starterSnippets.ts      # 6 starter snippet awal (Git, Docker, JS, Python, SQL, Bash)
│   ├── hooks/
│   │   ├── useSnippets.ts          # State CRUD, filter, pencarian, sorting, & backup JSON
│   │   └── useTheme.ts             # Manajemen tema dark/light & sinkronisasi antar tab
│   ├── types/
│   │   └── snippet.ts              # Definisi tipe TypeScript domain SnipVault
│   ├── utils/
│   │   ├── clipboard.ts            # Helper salin clipboard dengan fallback legacy
│   │   ├── highlight.ts            # Tokenizer sintaks ringan tanpa dependensi eksternal
│   │   └── storage.ts              # Helper localStorage & parser validasi JSON
│   ├── App.tsx                     # Orkestrasi layout utama & pintasan keyboard global
│   ├── index.css                   # Entry Tailwind v4 & token tema semantik
│   └── main.tsx                    # Bootstrap aplikasi & polyfill popover kondisional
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
2. Jalankan server development:
   ```bash
   npm run dev
   ```
3. Jalankan pemeriksaan tipe, unit test, dan build produksi:
   ```bash
   npm run typecheck
   npm run test
   npm run build
   ```

---

## Dokumentasi & Lisensi

- [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md): Spesifikasi sistem desain visual, token warna, dan standar aksesibilitas SnipVault.
- [`docs/PRD.md`](./docs/PRD.md): Dokumen kebutuhan produk, ruang lingkup MVP, dan skema data `Snippet`.
- [`docs/WORKFLOW.md`](./docs/WORKFLOW.md): Alur kerja pengembangan dan diagram interaksi data aplikasi.
- Dirilis di bawah lisensi **MIT**. Lihat [`LICENSE`](./LICENSE) untuk detail lengkapnya.
