import type { Snippet } from '../types/snippet';

export const STARTER_SNIPPETS: Snippet[] = [
  {
    id: 'starter-git-undo',
    title: 'Git Undo Last Commit (Keep Changes)',
    language: 'Git',
    tags: ['git', 'undo', 'reset', 'commit'],
    description: 'Membatalkan commit terakhir tanpa menghapus perubahan file yang sudah ditulis.',
    code: 'git reset --soft HEAD~1',
    isFavorite: true,
    copyCount: 14,
    createdAt: '2026-01-10T09:00:00.000Z',
    updatedAt: '2026-01-15T10:30:00.000Z',
  },
  {
    id: 'starter-docker-prune',
    title: 'Docker Prune Unused Containers & Images',
    language: 'Docker',
    tags: ['docker', 'cleanup', 'prune', 'disk'],
    description: 'Membersihkan container mati, network tak terpakai, dan dangling images sekaligus.',
    code: 'docker system prune -af --volumes',
    isFavorite: false,
    copyCount: 9,
    createdAt: '2026-01-11T08:15:00.000Z',
    updatedAt: '2026-01-14T14:20:00.000Z',
  },
  {
    id: 'starter-js-fetch-retry',
    title: 'Fetch JSON dengan Retry & Timeout',
    language: 'JavaScript',
    tags: ['javascript', 'fetch', 'retry', 'timeout'],
    description: 'Helper dengan memanggil API dengan batas waktu dan percobaan ulang otomatis.',
    code: `async function fetchJsonWithRetry(url, retries = 3, timeoutMs = 5000) {
  for (let attempt = 0; attempt < retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
      return await res.json();
    } catch (err) {
      if (attempt === retries - 1) throw err;
      await new Promise((r) => setTimeout(r, 300 * 2 ** attempt));
    } finally {
      clearTimeout(timer);
    }
  }
}`,
    isFavorite: false,
    copyCount: 12,
    createdAt: '2026-01-12T11:00:00.000Z',
    updatedAt: '2026-01-16T09:45:00.000Z',
  },
  {
    id: 'starter-python-venv',
    title: 'Python Virtual Environment Quick Setup',
    language: 'Python',
    tags: ['python', 'venv', 'pip', 'setup'],
    description: 'Membuat, mengaktifkan, dan memperbarui pip di dalam virtual environment terisolasi.',
    code: `python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip`,
    isFavorite: false,
    copyCount: 11,
    createdAt: '2026-01-12T15:30:00.000Z',
    updatedAt: '2026-01-13T16:10:00.000Z',
  },
  {
    id: 'starter-sql-slow-queries',
    title: 'PostgreSQL Cek Query Aktif Paling Lambat',
    language: 'SQL',
    tags: ['sql', 'postgres', 'performance', 'debug'],
    description: 'Menampilkan query aktif yang berjalan paling lama di PostgreSQL untuk debugging.',
    code: `SELECT
  pid,
  now() - query_start AS duration,
  state,
  left(query, 120) AS query_preview
FROM pg_stat_activity
WHERE state <> 'idle'
ORDER BY duration DESC
LIMIT 10;`,
    isFavorite: false,
    copyCount: 7,
    createdAt: '2026-01-09T07:45:00.000Z',
    updatedAt: '2026-01-12T18:00:00.000Z',
  },
  {
    id: 'starter-bash-kill-port',
    title: 'Cari & Matikan Proses di Port Tertentu',
    language: 'Bash',
    tags: ['bash', 'port', 'kill', 'lsof'],
    description: 'Menghentikan paksa proses yang mengunci port lokal seperti 3000 atau 5173.',
    code: 'lsof -ti:3000 | xargs -r kill -9',
    isFavorite: true,
    copyCount: 21,
    createdAt: '2026-01-08T12:00:00.000Z',
    updatedAt: '2026-01-17T08:00:00.000Z',
  },
];
