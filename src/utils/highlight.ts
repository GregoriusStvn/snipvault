import type { SnippetLanguage } from '../types/snippet';

export type TokenType = 'plain' | 'keyword' | 'string' | 'comment' | 'number' | 'flag' | 'command';

export interface CodeToken {
  type: TokenType;
  text: string;
}

const JS_TS_KEYWORDS = new Set([
  'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue',
  'default', 'delete', 'do', 'else', 'enum', 'export', 'extends', 'false',
  'finally', 'for', 'from', 'function', 'if', 'implements', 'import', 'in',
  'instanceof', 'interface', 'let', 'never', 'new', 'null', 'of', 'private',
  'protected', 'public', 'readonly', 'return', 'static', 'switch', 'this',
  'throw', 'true', 'try', 'type', 'typeof', 'undefined', 'var', 'void', 'while',
]);

const PYTHON_KEYWORDS = new Set([
  'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def',
  'del', 'elif', 'else', 'except', 'False', 'finally', 'for', 'from', 'global',
  'if', 'import', 'in', 'is', 'lambda', 'None', 'nonlocal', 'not', 'or', 'pass',
  'raise', 'return', 'True', 'try', 'while', 'with', 'yield',
]);

const SQL_KEYWORDS = new Set([
  'select', 'from', 'where', 'join', 'inner', 'left', 'right', 'outer', 'full',
  'on', 'group', 'by', 'order', 'asc', 'desc', 'limit', 'offset', 'insert',
  'into', 'values', 'update', 'set', 'delete', 'create', 'table', 'alter',
  'drop', 'as', 'and', 'or', 'not', 'null', 'is', 'in', 'having', 'distinct',
  'count', 'sum', 'avg', 'min', 'max', 'now', 'interval', 'case', 'when',
  'then', 'else', 'end', 'union', 'all', 'exists', 'like', 'ilike', 'between',
]);

const SHELL_KEYWORDS = new Set([
  'if', 'then', 'else', 'elif', 'fi', 'for', 'in', 'do', 'done', 'while',
  'case', 'esac', 'function', 'export', 'local', 'return', 'exit', 'source',
  'true', 'false',
]);

const DOCKER_KEYWORDS = new Set([
  'FROM', 'RUN', 'CMD', 'LABEL', 'EXPOSE', 'ENV', 'ADD', 'COPY',
  'ENTRYPOINT', 'VOLUME', 'USER', 'WORKDIR', 'ARG', 'ONBUILD', 'STOPSIGNAL',
  'HEALTHCHECK', 'SHELL', 'AS',
]);

const CSS_KEYWORDS = new Set([
  '@media', '@import', '@keyframes', '@layer', '@theme', '@supports',
  '@font-face', '!important', 'var', 'calc', 'clamp', 'rgb', 'rgba', 'hsl',
]);

const CLI_COMMANDS = new Set([
  'git', 'docker', 'docker-compose', 'kubectl', 'helm', 'terraform',
  'npm', 'npx', 'yarn', 'pnpm', 'bun', 'node', 'python', 'python3', 'pip',
  'pip3', 'uv', 'poetry', 'psql', 'mysql', 'sqlite3', 'redis-cli',
  'lsof', 'xargs', 'kill', 'pkill', 'pgrep', 'ps', 'grep', 'rg', 'awk', 'sed',
  'curl', 'wget', 'ssh', 'scp', 'rsync', 'chmod', 'chown', 'mkdir', 'rm',
  'cp', 'mv', 'cat', 'echo', 'find', 'tar', 'gzip', 'sudo', 'systemctl',
  'journalctl', 'brew', 'apt', 'apt-get', 'source',
]);

function isCliLanguage(language: SnippetLanguage): boolean {
  return language === 'Git' || language === 'Docker' || language === 'Bash';
}

function isHashCommentLanguage(language: SnippetLanguage): boolean {
  return (
    language === 'Bash' ||
    language === 'Python' ||
    language === 'Docker' ||
    language === 'Git' ||
    language === 'Other'
  );
}

function isSlashCommentLanguage(language: SnippetLanguage): boolean {
  return language === 'JavaScript' || language === 'TypeScript' || language === 'CSS' || language === 'Other';
}

function isWordStart(ch: string): boolean {
  return /[a-zA-Z_@$!]/.test(ch);
}

function isWordChar(ch: string): boolean {
  return /[a-zA-Z0-9_$-]/.test(ch);
}

function isDigit(ch: string): boolean {
  return ch >= '0' && ch <= '9';
}

function pushToken(tokens: CodeToken[], type: TokenType, text: string): void {
  if (!text) return;
  const last = tokens[tokens.length - 1];
  if (last && last.type === 'plain' && type === 'plain') {
    last.text += text;
    return;
  }
  tokens.push({ type, text });
}

function readQuotedString(code: string, start: number): number {
  const quote = code[start];
  let i = start + 1;
  while (i < code.length) {
    const ch = code[i];
    if (ch === '\\' && i + 1 < code.length) {
      i += 2;
      continue;
    }
    if (ch === quote) {
      return i + 1;
    }
    if (quote !== '`' && ch === '\n') {
      return i;
    }
    i += 1;
  }
  return code.length;
}

function classifyWord(word: string, language: SnippetLanguage): TokenType {
  if (language === 'SQL' && SQL_KEYWORDS.has(word.toLowerCase())) {
    return 'keyword';
  }
  if ((language === 'JavaScript' || language === 'TypeScript') && JS_TS_KEYWORDS.has(word)) {
    return 'keyword';
  }
  if (language === 'Python' && PYTHON_KEYWORDS.has(word)) {
    return 'keyword';
  }
  if (language === 'CSS' && CSS_KEYWORDS.has(word)) {
    return 'keyword';
  }
  if (language === 'Docker' && DOCKER_KEYWORDS.has(word)) {
    return 'keyword';
  }
  if (isCliLanguage(language)) {
    if (SHELL_KEYWORDS.has(word)) return 'keyword';
    if (CLI_COMMANDS.has(word)) return 'command';
  }
  if (language === 'Python' && (word === 'python' || word === 'python3' || word === 'pip')) {
    return 'command';
  }
  if (language === 'Other') {
    if (JS_TS_KEYWORDS.has(word) || PYTHON_KEYWORDS.has(word)) return 'keyword';
    if (CLI_COMMANDS.has(word)) return 'command';
  }
  return 'plain';
}

/**
 * Pure, zero-dependency syntax tokenizer returning typed token spans.
 * Guarantees concatenated token text equals the input `code`.
 */
export function tokenizeCode(code: string, language: SnippetLanguage): CodeToken[] {
  if (!code) return [];

  const tokens: CodeToken[] = [];
  let i = 0;

  while (i < code.length) {
    const ch = code[i];
    const next = code[i + 1];

    // Line comments: # ... (Bash, Python, Docker, Git, Other)
    if (ch === '#' && isHashCommentLanguage(language)) {
      const end = code.indexOf('\n', i);
      const sliceEnd = end === -1 ? code.length : end;
      pushToken(tokens, 'comment', code.slice(i, sliceEnd));
      i = sliceEnd;
      continue;
    }

    // Line comments: -- ... (SQL)
    if (ch === '-' && next === '-' && language === 'SQL') {
      const end = code.indexOf('\n', i);
      const sliceEnd = end === -1 ? code.length : end;
      pushToken(tokens, 'comment', code.slice(i, sliceEnd));
      i = sliceEnd;
      continue;
    }

    // Line comments: // ... (JS, TS, CSS, Other)
    if (ch === '/' && next === '/' && isSlashCommentLanguage(language)) {
      const end = code.indexOf('\n', i);
      const sliceEnd = end === -1 ? code.length : end;
      pushToken(tokens, 'comment', code.slice(i, sliceEnd));
      i = sliceEnd;
      continue;
    }

    // Block comments: /* ... */ (JS, TS, CSS, SQL, Other)
    if (ch === '/' && next === '*' && (isSlashCommentLanguage(language) || language === 'SQL')) {
      const end = code.indexOf('*/', i + 2);
      const sliceEnd = end === -1 ? code.length : end + 2;
      pushToken(tokens, 'comment', code.slice(i, sliceEnd));
      i = sliceEnd;
      continue;
    }

    // Strings: '...', "...", `...`
    if (ch === '\'' || ch === '"' || ch === '`') {
      const sliceEnd = readQuotedString(code, i);
      pushToken(tokens, 'string', code.slice(i, sliceEnd));
      i = sliceEnd;
      continue;
    }

    // CLI flags: --flag or -f (preceded by start or whitespace)
    if (
      ch === '-' &&
      (i === 0 || /\s/.test(code[i - 1])) &&
      (isCliLanguage(language) || language === 'Python' || language === 'Other')
    ) {
      let j = i + 1;
      if (code[j] === '-') j += 1;
      if (j < code.length && /[a-zA-Z0-9]/.test(code[j])) {
        while (j < code.length && /[a-zA-Z0-9_-]/.test(code[j])) {
          j += 1;
        }
        pushToken(tokens, 'flag', code.slice(i, j));
        i = j;
        continue;
      }
    }

    // Numbers: standalone numeric literals
    if (isDigit(ch) && (i === 0 || !isWordChar(code[i - 1]))) {
      let j = i + 1;
      while (j < code.length && isDigit(code[j])) {
        j += 1;
      }
      if (code[j] === '.' && j + 1 < code.length && isDigit(code[j + 1])) {
        j += 1;
        while (j < code.length && isDigit(code[j])) {
          j += 1;
        }
      }
      if (j === code.length || !isWordChar(code[j])) {
        pushToken(tokens, 'number', code.slice(i, j));
        i = j;
        continue;
      }
    }

    // Words / identifiers / keywords / commands
    if (isWordStart(ch)) {
      let j = i + 1;
      while (j < code.length && isWordChar(code[j])) {
        j += 1;
      }
      const word = code.slice(i, j);
      const tokenType = classifyWord(word, language);
      pushToken(tokens, tokenType, word);
      i = j;
      continue;
    }

    // Plain single character
    pushToken(tokens, 'plain', ch);
    i += 1;
  }

  return tokens;
}
