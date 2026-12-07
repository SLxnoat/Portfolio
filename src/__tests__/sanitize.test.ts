import { describe, expect, it } from 'vitest';
import { normalizeError, sanitizeHtml, validateUrl } from '../utils/sanitize';

describe('sanitize utilities', () => {
  it('strips XSS script tags and inline event handlers', () => {
    const dirty = '<p>Safe</p><script>alert(1)</script><img src="x" onerror="alert(2)">';
    const clean = sanitizeHtml(dirty);

    expect(clean).toContain('<p>Safe</p>');
    expect(clean).not.toContain('<script>');
    expect(clean).not.toContain('onerror');
  });

  it('allows only http and https protocols in validateUrl', () => {
    expect(validateUrl('https://github.com/SLxnoat')).toBe('https://github.com/SLxnoat');
    expect(validateUrl('http://localhost:5173/demo')).toBe('http://localhost:5173/demo');
    expect(validateUrl('javascript:alert(1)')).toBeNull();
    expect(validateUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(validateUrl('')).toBeNull();
  });

  it('normalizes unknown error types safely', () => {
    expect(normalizeError(new Error('DB failure'))).toBe('DB failure');
    expect(normalizeError({ message: 'RLS denied' })).toBe('RLS denied');
    expect(normalizeError(null, 'Fallback')).toBe('Fallback');
  });
});
