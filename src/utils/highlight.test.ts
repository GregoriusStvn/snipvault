import { describe, expect, it } from 'vitest';
import { SNIPPET_LANGUAGES } from '../types/snippet';
import { tokenizeCode } from './highlight';

describe('tokenizeCode', () => {
  it('returns an empty array for empty input', () => {
    expect(tokenizeCode('', 'Bash')).toEqual([]);
  });

  it('preserves exact source text across all supported languages', () => {
    const samples: Record<(typeof SNIPPET_LANGUAGES)[number], string> = {
      Git: 'git commit -m "feat: init" --amend # amend',
      Docker: 'FROM node:22-alpine\nRUN npm ci --omit=dev',
      Bash: 'lsof -ti:3000 | xargs -r kill -9 # cleanup',
      JavaScript: 'const x = 42; // answer\nconst s = "hi";',
      TypeScript: 'export function id<T>(v: T): T { return v; }',
      Python: 'def greet(name="world"):\n    # say hi\n    return f"hi {name}"',
      SQL: "SELECT count(*) FROM users WHERE active = 1 -- active users",
      CSS: '@media (min-width: 768px) { /* tablet */ color: red; }',
      Other: 'echo "hello" 123 --flag',
    };

    for (const language of SNIPPET_LANGUAGES) {
      const code = samples[language];
      const tokens = tokenizeCode(code, language);
      expect(tokens.map((t) => t.text).join('')).toBe(code);
    }
  });

  it('classifies commands, flags, strings, comments, keywords, and numbers', () => {
    const cliTokens = tokenizeCode('docker system prune -af --volumes # clean', 'Docker');
    expect(cliTokens).toContainEqual({ type: 'command', text: 'docker' });
    expect(cliTokens).toContainEqual({ type: 'flag', text: '-af' });
    expect(cliTokens).toContainEqual({ type: 'flag', text: '--volumes' });
    expect(cliTokens).toContainEqual({ type: 'comment', text: '# clean' });

    const jsTokens = tokenizeCode('const n = 100; // comment\nconst s = "ok";', 'JavaScript');
    expect(jsTokens).toContainEqual({ type: 'keyword', text: 'const' });
    expect(jsTokens).toContainEqual({ type: 'number', text: '100' });
    expect(jsTokens).toContainEqual({ type: 'comment', text: '// comment' });
    expect(jsTokens).toContainEqual({ type: 'string', text: '"ok"' });
  });
});
