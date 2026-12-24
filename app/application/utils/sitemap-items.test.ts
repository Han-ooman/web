import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildSitemapItems,
  collectVerifiedWords,
  lastmodOf,
} from './sitemap-items.ts';

describe('lastmodOf', () => {
  it('mengambil tanggal dari ISO dan menolak bentuk lain', () => {
    assert.equal(lastmodOf('2026-10-05T06:52:03.000Z'), '2026-10-05');
    assert.equal(lastmodOf('bukan-tanggal'), undefined);
    assert.equal(lastmodOf(null), undefined);
  });
});

describe('buildSitemapItems', () => {
  it('menulis tiap slug wisata sekali, plus kuliner dan huruf', () => {
    const items = buildSitemapItems({
      words: [{ lemma: 'capal', updatedAt: '2026-10-05T00:00:00.000Z' }],
      wisataSlugs: ['pantai-temajuk', 'pantai-temajuk', 'alun-alun'],
      kulinerSlugs: ['bubur-pedas'],
    });
    const wisata = items.filter((item) => item.bare.startsWith('/wisata/'));
    assert.deepEqual(
      wisata.map((item) => item.bare),
      ['/wisata/pantai-temajuk', '/wisata/alun-alun'],
    );
    assert.equal(items.filter((item) => item.bare === '/wisata').length, 1);
    assert.ok(items.some((item) => item.bare === '/kuliner/bubur-pedas'));
    assert.ok(items.some((item) => item.bare === '/huruf/c'));
    assert.equal(items.find((item) => item.bare === '/words/capal')?.lastmod, '2026-10-05');
    assert.equal(items.find((item) => item.bare === '/words/capal')?.priority, '0.35');
    assert.deepEqual(items.find((item) => item.bare === '/words/capal')?.images, [
      { path: '/og/words/capal', title: 'capal' },
    ]);
    assert.ok(Number(items.find((item) => item.bare === '/')?.priority) >
      Number(items.find((item) => item.bare === '/words/capal')?.priority));
    assert.equal(items.some((item) => item.bare === '/hapus-akun'), false);
    // Hub sebelum lemma: sitelinks brand cenderung mengangkat URL awal.
    const homeIdx = items.findIndex((item) => item.bare === '/');
    const wordsHubIdx = items.findIndex((item) => item.bare === '/words');
    const lemmaIdx = items.findIndex((item) => item.bare === '/words/capal');
    assert.ok(homeIdx < wordsHubIdx && wordsHubIdx < lemmaIdx);
  });

  it('lemma ganda satu URL, lastmod yang lebih baru', () => {
    const items = buildSitemapItems({
      words: [
        { lemma: 'lajjang', updatedAt: '2026-01-01T00:00:00.000Z' },
        { lemma: 'lajjang', updatedAt: '2026-10-05T00:00:00.000Z' },
      ],
      wisataSlugs: [],
      kulinerSlugs: [],
    });
    const hits = items.filter((item) => item.bare === '/words/lajjang');
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.lastmod, '2026-10-05');
  });

  it('acara published masuk sitemap, slug dobel ditulis sekali', () => {
    const items = buildSitemapItems({
      words: [],
      wisataSlugs: [],
      kulinerSlugs: [],
      acaraSlugs: ['pawai-blok-keywords', 'pawai-blok-keywords'],
    });
    assert.equal(items.filter((item) => item.bare === '/acara').length, 1);
    const acara = items.filter((item) => item.bare.startsWith('/acara/'));
    assert.deepEqual(
      acara.map((item) => item.bare),
      ['/acara/pawai-blok-keywords'],
    );
  });

  it('layanan masuk sekali, lastmod dari tanggal yang lebih baru', () => {
    const items = buildSitemapItems({
      words: [],
      wisataSlugs: [],
      kulinerSlugs: [],
      layananSlugs: [
        { slug: 'ambulans-semparuk', updatedAt: '2026-01-01T00:00:00.000Z' },
        { slug: 'ambulans-semparuk', updatedAt: '2026-11-15T00:00:00.000Z' },
      ],
    });
    const layanan = items.filter((item) => item.bare.startsWith('/layanan/'));
    assert.deepEqual(
      layanan.map((item) => item.bare),
      ['/layanan/ambulans-semparuk'],
    );
    assert.equal(layanan[0]?.lastmod, '2026-11-15');
    assert.equal(items.filter((item) => item.bare === '/layanan').length, 1);
  });

  it('wisata dan kuliner membawa lastmod dari updatedAt', () => {
    const items = buildSitemapItems({
      words: [],
      wisataSlugs: [{ slug: 'pantai-temajuk', updatedAt: '2026-11-20T10:00:00.000Z' }],
      kulinerSlugs: [
        { slug: 'bubur-pedas', updatedAt: '2026-09-01T00:00:00.000Z' },
        { slug: 'tanpa-tanggal', updatedAt: null },
      ],
    });
    const lastmod = (bare: string) => items.find((item) => item.bare === bare)?.lastmod;
    assert.equal(lastmod('/wisata/pantai-temajuk'), '2026-11-20');
    assert.equal(lastmod('/kuliner/bubur-pedas'), '2026-09-01');
    assert.equal(lastmod('/kuliner/tanpa-tanggal'), undefined);
  });

  it('huruf dan hub memakai tanggal terbaru item turunannya', () => {
    const items = buildSitemapItems({
      words: [
        { lemma: 'capal', updatedAt: '2026-03-01T00:00:00.000Z' },
        { lemma: 'cuke', updatedAt: '2026-08-09T00:00:00.000Z' },
        { lemma: 'ade', updatedAt: null },
      ],
      wisataSlugs: [
        { slug: 'a', updatedAt: '2026-05-01T00:00:00.000Z' },
        { slug: 'b', updatedAt: '2026-07-01T00:00:00.000Z' },
      ],
      kulinerSlugs: ['tanpa-tanggal'],
      acaraSlugs: [{ slug: 'pawai', updatedAt: '2026-12-01T00:00:00.000Z' }],
    });
    const lastmod = (bare: string) => items.find((item) => item.bare === bare)?.lastmod;
    assert.equal(lastmod('/huruf/c'), '2026-08-09');
    // Huruf tanpa satu pun tanggal: tanpa lastmod, bukan tanggal karangan.
    assert.equal(lastmod('/huruf/a'), undefined);
    assert.equal(lastmod('/words'), '2026-08-09');
    assert.equal(lastmod('/wisata'), '2026-07-01');
    assert.equal(lastmod('/acara'), '2026-12-01');
    assert.equal(lastmod('/kuliner'), undefined);
    assert.equal(lastmod('/usaha'), undefined);
    // Halaman statis tanpa sumber tanggal tidak diberi tanggal build.
    for (const bare of ['/', '/eksplorasi', '/faq', '/api-publik', '/privacy-policy']) {
      assert.equal(lastmod(bare), undefined, bare);
    }
  });
});

describe('collectVerifiedWords', () => {
  it('menggabungkan halaman sampai cursor habis', async () => {
    let calls = 0;
    const words = await collectVerifiedWords(async () => {
      calls += 1;
      if (calls === 1) {
        return {
          data: [{ lemma: 'Ade', updated_at: '2026-10-05T06:52:03.000Z' }],
          hasMore: true,
          nextCursor: 'c',
        };
      }
      return { data: [{ lemma: 'Ba' }], hasMore: false, nextCursor: null };
    }, 40);
    assert.equal(calls, 2);
    assert.equal(words[0]?.updatedAt, '2026-10-05T06:52:03.000Z');
    assert.deepEqual(
      words.map((word) => word.lemma),
      ['Ade', 'Ba'],
    );
  });

  it('melempar bila masih ada halaman setelah batas, tanpa daftar parsial', async () => {
    await assert.rejects(
      () =>
        collectVerifiedWords(
          async () => ({
            data: [{ lemma: 'a' }],
            hasMore: true,
            nextCursor: 'n',
          }),
          1,
        ),
      /terpotong/,
    );
  });
});
