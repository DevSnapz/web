import { describe, expect, it } from 'vitest';
import { parseExternalGitUsername, sanitizeUsername, validateUsername } from './db';

describe('builder usernames', () => {
  it('normalizes and bounds editable Patch Club usernames', () => {
    expect(sanitizeUsername(' @Example.User-99!')).toBe('exampleuser-99');
    expect(sanitizeUsername('a'.repeat(40))).toHaveLength(24);
    expect(validateUsername('admin')).toBeTruthy();
    expect(validateUsername('ab')).toBeTruthy();
    expect(validateUsername('example-user')).toBeNull();
  });

  it('extracts provider-specific handles without interpreting another Git host', () => {
    expect(parseExternalGitUsername('https://github.com/builder/repo', 'github')).toBe('builder');
    expect(parseExternalGitUsername('@builder', 'gitlab')).toBe('builder');
    expect(parseExternalGitUsername('https://gitlab.com/builder', 'github')).toBe('');
  });
});
