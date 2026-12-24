import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { sanitizeGaPageUrl } from './ga-page-sanitize.ts';

describe('sanitizeGaPageUrl', () => {
  it('buang fragment #token (reset password, pentest W-07)', () => {
    const { pagePath, pageLocation } = sanitizeGaPageUrl(
      'https://sambasku.com/reset-password#token=abc123',
    );
    assert.equal(pagePath, '/reset-password');
    assert.equal(pageLocation, 'https://sambasku.com/reset-password');
  });

  it('buang param token/email dari query link reset password lama', () => {
    const { pagePath, pageLocation } = sanitizeGaPageUrl(
      'https://sambasku.com/reset-password?token=abc&email=u%40x.com',
    );
    assert.equal(pagePath, '/reset-password');
    assert.equal(pageLocation, 'https://sambasku.com/reset-password');
  });

  it('buang code & state OAuth callback, pertahankan param lain', () => {
    const { pagePath, pageLocation } = sanitizeGaPageUrl(
      'https://sambasku.com/oauth/github?code=xyz&state=s1&from=share',
    );
    assert.equal(pagePath, '/oauth/github?from=share');
    assert.equal(pageLocation, 'https://sambasku.com/oauth/github?from=share');
  });

  it('URL tanpa token dan tanpa hash tidak berubah', () => {
    const { pagePath, pageLocation } = sanitizeGaPageUrl(
      'https://sambasku.com/id/search?q=makan',
    );
    assert.equal(pagePath, '/id/search?q=makan');
    assert.equal(pageLocation, 'https://sambasku.com/id/search?q=makan');
  });

  it('URL rusak: fallback tanpa hash', () => {
    const { pagePath } = sanitizeGaPageUrl('bukan-url#token=abc');
    assert.equal(pagePath, 'bukan-url');
  });
});
