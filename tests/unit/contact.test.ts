import { describe, expect, it } from 'vitest';
import { contactSchema, fieldErrors, isTooFast, topicFromParam } from '@/lib/contact';
import { memoryLimit } from '@/lib/rate-limit';

const valid = {
  topic: 'project',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  organization: '',
  message: 'I would like to talk about a data project next month.',
  website: '',
  startedAt: Date.now() - 10_000,
};

describe('contact validation', () => {
  it('accepts a complete message', () => {
    expect(contactSchema.safeParse(valid).success).toBe(true);
  });

  it('reports field errors in plain language', () => {
    const result = contactSchema.safeParse({ ...valid, email: 'not-an-email', message: 'short' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = fieldErrors(result.error);
      expect(errors.email).toBe('Enter a valid email address.');
      expect(errors.message).toMatch(/at least 20 characters/);
    }
  });

  it('rejects a filled honeypot', () => {
    expect(contactSchema.safeParse({ ...valid, website: 'http://spam.example' }).success).toBe(false);
  });

  it('flags instant submissions and maps topic links', () => {
    expect(isTooFast(Date.now())).toBe(true);
    expect(isTooFast(Date.now() - 5000)).toBe(false);
    expect(topicFromParam('collaboration')).toBe('project');
    expect(topicFromParam('research')).toBe('research');
    expect(topicFromParam('unknown')).toBe('general');
  });
});

describe('rate limiting', () => {
  it('allows up to the limit within a window, then blocks', () => {
    const now = 1_000_000;
    const key = `test-${Math.random()}`;
    expect(memoryLimit(key, 2, 60, now).ok).toBe(true);
    expect(memoryLimit(key, 2, 60, now + 1).ok).toBe(true);
    expect(memoryLimit(key, 2, 60, now + 2).ok).toBe(false);
    expect(memoryLimit(key, 2, 60, now + 61_000).ok).toBe(true);
  });
});
