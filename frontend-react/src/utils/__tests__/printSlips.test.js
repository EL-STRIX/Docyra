import { describe, it, expect } from 'vitest';
import { escapeHtml } from '../printSlips.js';

describe('printSlips.escapeHtml', () => {
  it('escapes HTML tags and quotes to prevent script execution', () => {
    const raw = '<script>alert("xss")</script> & \'test\'';
    expect(escapeHtml(raw)).toBe(
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;test&#39;'
    );
  });

  it('handles null, undefined, and numbers safely', () => {
    expect(escapeHtml(null)).toBe('');
    expect(escapeHtml(undefined)).toBe('');
    expect(escapeHtml(500)).toBe('500');
  });
});
