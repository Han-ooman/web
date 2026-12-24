import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  BackgroundRefreshGate,
  SITEMAP_PATH,
  SITEMAP_STALE_RETRY_S,
  cacheKeyUrl,
  cacheTtlSeconds,
  canonicalCachePath,
  freshSeconds,
  isCacheableRequest,
  isOgImagePath,
  isSitemapPath,
  serveExpiredSitemap,
  serveLastGood,
  withCanonicalPath,
} from './cache-policy.ts';

describe('canonicalCachePath (pentest BH-04)', () => {
  it('menyatukan slash ganda dan membuang trailing slash', () => {
    assert.equal(canonicalCachePath('/id//words//x'), '/id/words/x');
    assert.equal(canonicalCachePath('/id/words/x/'), '/id/words/x');
    assert.equal(canonicalCachePath('/id/words/x///'), '/id/words/x');
    assert.equal(canonicalCachePath('/id/'), '/id');
  });

  it('menyelesaikan segmen . dan ..', () => {
    assert.equal(canonicalCachePath('/id/./words/./x'), '/id/words/x');
    assert.equal(canonicalCachePath('/id/words/../words/x'), '/id/words/x');
    assert.equal(canonicalCachePath('/id/../../admin'), '/admin');
  });

  it('root tetap root dan path kosong tidak jadi undefined', () => {
    assert.equal(canonicalCachePath('/'), '/');
    assert.equal(canonicalCachePath('//'), '/');
    assert.equal(canonicalCachePath(''), '/');
  });

  // Men-decode %2F akan mengubah arti path (encoded slash = data, bukan separator).
  it('tidak men-decode persent-encoding non-unreserved', () => {
    assert.equal(canonicalCachePath('/id/words/a%2Fb'), '/id/words/a%2Fb');
    assert.equal(canonicalCachePath('/id/words/a%20b'), '/id/words/a%20b');
  });

  it('varian path dengan isi identik menghasilkan satu kunci cache', () => {
    const variants = [
      '/id/words/x',
      '/id/words/x/',
      '/id//words//x',
      '/id/./words/x',
    ];
    const keys = new Set(
      variants.map((p) => cacheKeyUrl('https://sambasku.com', p, 'v1')),
    );
    assert.equal(keys.size, 1);
  });
});

describe('canonicalCachePath normalisasi percent-encoding (anti varian key)', () => {
  it('varian encoding lemma sama jatuh ke SATU kunci cache', () => {
    const variants = [
      '/id/words/capal',
      '/id/words/cap%61l',
      '/id/words/%63apal',
      '/id/words/ca%70al',
      '/id/words/capal/',
    ];
    const keys = new Set(
      variants.map((p) => cacheKeyUrl('https://sambasku.com', p, 'v1')),
    );
    assert.equal(keys.size, 1);
    assert.equal([...keys][0], 'https://sambasku.com/id/words/capal?__build=v1');
  });

  it('huruf hex di-uppercase tapi %2F tidak menjadi separator', () => {
    assert.equal(canonicalCachePath('/id/words/a%2fb'), '/id/words/a%2Fb');
    assert.notEqual(
      canonicalCachePath('/id/words/a%2Fb'),
      canonicalCachePath('/id/words/a/b'),
    );
  });

  it('%2E%2E ikut terselesaikan sebagai dot-segment (konsisten URL WHATWG)', () => {
    assert.equal(canonicalCachePath('/id/words/%2e%2e/x'), '/id/x');
    assert.equal(canonicalCachePath('/id/words/%2E/x'), '/id/words/x');
  });

  it('apostrof mentah dan %27 menghasilkan kunci sama', () => {
    assert.equal(
      cacheKeyUrl('https://sambasku.com', "/id/words/ma'i", 'v1'),
      cacheKeyUrl('https://sambasku.com', '/id/words/ma%27i', 'v1'),
    );
  });

  it('karakter non-ASCII di-encode penuh (é = %C3%A9)', () => {
    assert.equal(
      canonicalCachePath('/id/words/café'),
      canonicalCachePath('/id/words/caf%C3%A9'),
    );
    assert.equal(canonicalCachePath('/id/words/caf%C3%A9'), '/id/words/caf%C3%A9');
    assert.equal(canonicalCachePath('/id/words/caf%c3%a9'), '/id/words/caf%C3%A9');
  });

  it('sequence % rusak di-encode jadi %25, tetap satu bentuk', () => {
    assert.equal(canonicalCachePath('/id/words/a%zz'), '/id/words/a%25zz');
  });
});

describe('withCanonicalPath (pentest BH-04)', () => {
  it('rewrite slash ganda / trailing slash / segmen . ke path kanonik', () => {
    const cases = [
      ['/id//words//x', '/id/words/x'],
      ['/id/words/x/', '/id/words/x'],
      ['/id/./words/x', '/id/words/x'],
    ] as const;
    for (const [raw, want] of cases) {
      const rewritten = withCanonicalPath(
        new Request(`https://sambasku.com${raw}`),
      );
      assert.equal(new URL(rewritten.url).pathname, want);
    }
  });

  it('mengembalikan request yang sama jika path sudah kanonik', () => {
    const original = new Request('https://sambasku.com/id/words/x');
    assert.equal(withCanonicalPath(original), original);
  });

  it('mempertahankan method, header, dan query string', () => {
    const original = new Request('https://sambasku.com/id//words//x?utm=1', {
      method: 'HEAD',
      headers: { 'x-test': '1' },
    });
    const rewritten = withCanonicalPath(original);
    assert.equal(rewritten.method, 'HEAD');
    assert.equal(rewritten.headers.get('x-test'), '1');
    assert.equal(new URL(rewritten.url).search, '?utm=1');
    assert.equal(new URL(rewritten.url).pathname, '/id/words/x');
  });
});

describe('cacheKeyUrl', () => {
  it('membuang query string masukan dan mengunci versi deploy', () => {
    assert.equal(
      cacheKeyUrl('https://sambasku.com', '/id/words/x', 'abc123'),
      'https://sambasku.com/id/words/x?__build=abc123',
    );
  });

  it('sitemap tidak ikut id deploy', () => {
    assert.equal(
      cacheKeyUrl('https://sambasku.com', '/sitemap.xml', 'v1'),
      'https://sambasku.com/sitemap.xml',
    );
    assert.equal(
      cacheKeyUrl('https://sambasku.com', '/sitemap.xml/', 'v1'),
      cacheKeyUrl('https://sambasku.com', '/sitemap.xml', 'v2'),
    );
  });

  it('prefix locale berbeda tidak berbagi entry', () => {
    const id = cacheKeyUrl('https://sambasku.com', '/id/words/x', 'v1');
    const sbs = cacheKeyUrl('https://sambasku.com', '/id-SBS/words/x', 'v1');
    assert.notEqual(id, sbs);
  });
});

describe('isCacheableRequest', () => {
  it('menyala untuk beranda per-locale dan detail kata', () => {
    assert.equal(isCacheableRequest('GET', '/id'), true);
    assert.equal(isCacheableRequest('GET', '/id-SBS'), true);
    assert.equal(isCacheableRequest('GET', '/id/words/capal'), true);
    assert.equal(isCacheableRequest('HEAD', '/id/words/capal'), true);
    assert.equal(isCacheableRequest('GET', SITEMAP_PATH), true);
  });

  // BH-08: setiap path tanpa prefix locale adalah redirect (routes.ts), jadi
  // tidak pernah 200 dan tidak pernah punya TTL > 0.
  it('path redirect legacy tidak di-cache (BH-08)', () => {
    assert.equal(isCacheableRequest('GET', '/'), false);
    assert.equal(isCacheableRequest('GET', '/words/capal'), false);
    assert.equal(isCacheableRequest('GET', '/search'), false);
  });

  it('daftar kata dan halaman dengan filter query tidak di-cache', () => {
    assert.equal(isCacheableRequest('GET', '/id/words'), false);
    assert.equal(isCacheableRequest('GET', '/id/words?page=2'), false);
    assert.equal(isCacheableRequest('GET', '/id/search'), false);
  });

  it('metode selain GET/HEAD tidak di-cache', () => {
    assert.equal(isCacheableRequest('POST', '/id/words/capal'), false);
    assert.equal(isCacheableRequest('TRACE', '/id'), false);
  });

  it('varian trailing slash / slash ganda tidak mengubah cacheability', () => {
    assert.equal(isCacheableRequest('GET', '/id/words/capal/'), true);
    assert.equal(isCacheableRequest('GET', '/id//words//capal'), true);
  });

  it('halaman huruf satu karakter di-cache, varian liar tidak (anti flooding)', () => {
    assert.equal(isCacheableRequest('GET', '/id/huruf/k'), true);
    assert.equal(isCacheableRequest('GET', '/id-SBS/huruf/a'), true);
    assert.equal(isCacheableRequest('GET', '/id/huruf/k/'), true);
    // Huruf ganda/panjang/campuran tidak pernah 200 (loader 404) dan tidak
    // boleh bisa memperbanyak entry cache.
    assert.equal(isCacheableRequest('GET', '/id/huruf/kk'), false);
    assert.equal(isCacheableRequest('GET', '/id/huruf/k1'), false);
    assert.equal(isCacheableRequest('GET', '/id/huruf/k/x'), false);
    // Uppercase adalah 301 ke bentuk lowercase, bukan 200.
    assert.equal(isCacheableRequest('GET', '/id/huruf/K'), false);
  });

  it('URL ber-query tidak di-cache: kunci cache membuang query', () => {
    // '?cursor=' halaman 2+ harus render segar, bukan entry halaman 1.
    assert.equal(isCacheableRequest('GET', '/id/huruf/k', '?cursor=abc'), false);
    assert.equal(isCacheableRequest('GET', '/id/words/capal', '?utm=x'), false);
    assert.equal(isCacheableRequest('GET', '/id/huruf/k', ''), true);
  });

  it('hub publik statis per-locale di-cache, tanpa locale tidak', () => {
    for (const hub of [
      '/eksplorasi',
      '/faq',
      '/api-publik',
      '/privacy-policy',
      '/wisata',
      '/kuliner',
      '/ensiklopedia',
      '/usaha',
      '/layanan',
      '/acara',
    ]) {
      assert.equal(isCacheableRequest('GET', `/id${hub}`), true, hub);
      assert.equal(isCacheableRequest('GET', `/id${hub}/`), true, hub);
      // Tanpa prefix locale = redirect legacy (BH-08).
      assert.equal(isCacheableRequest('GET', hub), false, hub);
    }
    // Hub ber-query (filter, cursor, region) render segar.
    assert.equal(isCacheableRequest('GET', '/id/ensiklopedia', '?q=adat'), false);
    assert.equal(isCacheableRequest('GET', '/id/layanan', '?region=x'), false);
  });

  it('halaman per-user / form / redirect tetap tidak di-cache', () => {
    assert.equal(isCacheableRequest('GET', '/id/kontribusi'), false);
    assert.equal(isCacheableRequest('GET', '/id/ruang-diskusi'), false);
    assert.equal(isCacheableRequest('GET', '/id/users/budi'), false);
    assert.equal(isCacheableRequest('GET', '/id/encyclopedia'), false);
    assert.equal(isCacheableRequest('GET', '/id/syarat-ketentuan/x'), false);
  });

  it('detail slug publik di-cache, satu segmen slug kanonik saja', () => {
    for (const section of ['wisata', 'kuliner', 'ensiklopedia', 'usaha', 'layanan', 'acara']) {
      assert.equal(
        isCacheableRequest('GET', `/id/${section}/danau-sebedang-2`),
        true,
        section,
      );
      assert.equal(isCacheableRequest('HEAD', `/id-SBS/${section}/x`), true, section);
    }
  });

  it('sub-route dan halaman form detail tidak ikut di-cache', () => {
    assert.equal(isCacheableRequest('GET', '/id/wisata/danau/foto'), false);
    assert.equal(isCacheableRequest('GET', '/id/wisata/danau/sunting'), false);
    assert.equal(isCacheableRequest('GET', '/id/acara/festival/foto'), false);
    assert.equal(isCacheableRequest('GET', '/id/wisata/usulan'), false);
    assert.equal(isCacheableRequest('GET', '/id/wisata/kontribusi'), false);
    assert.equal(isCacheableRequest('GET', '/id/usaha/kontribusi'), false);
    assert.equal(isCacheableRequest('GET', '/id/ensiklopedia/usulan'), false);
  });

  it('slug liar tidak bisa membanjiri cache', () => {
    assert.equal(isCacheableRequest('GET', '/id/wisata/Danau'), false);
    assert.equal(isCacheableRequest('GET', '/id/wisata/danau_x'), false);
    assert.equal(isCacheableRequest('GET', '/id/wisata/-danau'), false);
    assert.equal(isCacheableRequest('GET', '/id/wisata/danau--x'), false);
    assert.equal(isCacheableRequest('GET', '/id/wisata/danau%20x'), false);
    assert.equal(isCacheableRequest('GET', `/id/wisata/${'a'.repeat(121)}`), false);
    assert.equal(isCacheableRequest('GET', `/id/wisata/${'a'.repeat(120)}`), true);
  });
});

describe('cacheTtlSeconds', () => {
  it('200 dapat TTL penuh dan 404 kata dapat negative cache (G-02)', () => {
    assert.ok(cacheTtlSeconds('/id/words/capal', 200) > 0);
    assert.ok(cacheTtlSeconds('/id/words/capal', 404) > 0);
  });

  it('status lain tidak di-cache', () => {
    assert.equal(cacheTtlSeconds('/id/words/capal', 301), 0);
    assert.equal(cacheTtlSeconds('/id/words/capal', 500), 0);
    assert.equal(cacheTtlSeconds('/id', 404), 0);
    assert.equal(cacheTtlSeconds('/', 301), 0);
  });

  it('negative cache tetap aktif untuk varian path', () => {
    assert.ok(cacheTtlSeconds('/id/words/capal/', 404) > 0);
    assert.ok(cacheTtlSeconds('/id//words//capal', 404) > 0);
  });

  it('detail slug publik dapat negative cache 404, hub tidak', () => {
    assert.ok(cacheTtlSeconds('/id/wisata/danau', 404) > 0);
    assert.ok(cacheTtlSeconds('/id/kuliner/bubur-pedas', 404) > 0);
    assert.ok(cacheTtlSeconds('/id/wisata', 200) > 0);
    assert.equal(cacheTtlSeconds('/id/wisata', 404), 0);
    assert.equal(cacheTtlSeconds('/id/wisata/danau', 503), 0);
    assert.equal(cacheTtlSeconds('/id/wisata/danau/foto', 404), 0);
  });
});

describe('freshSeconds', () => {
  it('sitemap punya jendela segar jauh lebih panjang', () => {
    assert.ok(freshSeconds(SITEMAP_PATH) > freshSeconds('/id/words/capal'));
  });

  it('varian trailing slash sitemap tetap sama', () => {
    assert.equal(freshSeconds(`${SITEMAP_PATH}/`), freshSeconds(SITEMAP_PATH));
  });

  it('lokasi lama sitemap (redirect) tidak ikut jendela segar panjang', () => {
    assert.equal(freshSeconds('/sitemap-static.xml'), freshSeconds('/id/words/capal'));
    assert.equal(freshSeconds('/sitemap-words/k'), freshSeconds('/id/words/capal'));
  });
});

describe('isSitemapPath', () => {
  it('hanya index kanonik; lokasi lama dan varian liar ditolak', () => {
    assert.equal(isSitemapPath('/sitemap.xml'), true);
    assert.equal(isSitemapPath('/sitemap.xml/'), true);
    assert.equal(isSitemapPath('/sitemap-static.xml'), false);
    assert.equal(isSitemapPath('/sitemap-words/a'), false);
    assert.equal(isSitemapPath('/sitemap-words/z'), false);
    assert.equal(isSitemapPath('/sitemap-words/aa'), false);
  });

  it('salinan 200 tetap disajikan setelah TTL habis', () => {
    assert.equal(serveExpiredSitemap('/sitemap.xml', 200), true);
    assert.equal(serveExpiredSitemap('/sitemap.xml/', 200), true);
    assert.equal(serveExpiredSitemap('/sitemap.xml', 503), false);
    assert.equal(serveExpiredSitemap('/id/words/capal', 200), false);
    assert.equal(SITEMAP_STALE_RETRY_S, 600);
  });

  it('lokasi lama sitemap tidak cacheable (redirect 301 → bypass)', () => {
    assert.equal(isCacheableRequest('GET', '/sitemap.xml'), true);
    assert.equal(isCacheableRequest('GET', '/sitemap-static.xml'), false);
    assert.equal(isCacheableRequest('GET', '/sitemap-words/k'), false);
    assert.equal(isCacheableRequest('GET', '/sitemap-words/kk'), false);
  });
});

describe('rss', () => {
  it('cacheable dengan jendela segar satu jam (bukan 60 detik)', () => {
    assert.equal(isCacheableRequest('GET', '/rss.xml'), true);
    assert.ok(freshSeconds('/rss.xml') > freshSeconds('/id/words/capal'));
    assert.ok(freshSeconds('/rss.xml') < freshSeconds(SITEMAP_PATH));
    // Varian dengan query atau trailing slash ekstra tidak lewat.
    assert.equal(isCacheableRequest('GET', '/rss.xml', '?x=1'), false);
    assert.equal(serveLastGood('/rss.xml', 200), true);
    assert.equal(serveLastGood('/rss.xml', 503), false);
  });
});

describe('og image', () => {
  it('path /og/words/{lemma} cacheable dengan jendela segar sehari', () => {
    assert.equal(isOgImagePath('/og/words/capal'), true);
    assert.equal(isOgImagePath('/og/words/a%20b'), true);
    assert.equal(isCacheableRequest('GET', '/og/words/capal'), true);
    assert.equal(freshSeconds('/og/words/capal'), 86400);
    // Varian lier (multi segmen, query, terlalu panjang) tidak di-cache.
    assert.equal(isCacheableRequest('GET', '/og/words/a/b'), false);
    assert.equal(isCacheableRequest('GET', '/og/words/x', '?v=2'), false);
  });

  it('path /og/home cacheable dengan jendela segar sehari', () => {
    assert.equal(isOgImagePath('/og/home'), true);
    assert.equal(isCacheableRequest('GET', '/og/home'), true);
    assert.equal(freshSeconds('/og/home'), 86400);
    assert.equal(isCacheableRequest('GET', '/og/home', '?v=2'), false);
    assert.equal(isOgImagePath('/og/home/extra'), false);
  });

  it('404 kartu OG ikut negative cache pendek', () => {
    assert.ok(cacheTtlSeconds('/og/words/tidak-ada', 404) > 0);
    assert.equal(cacheTtlSeconds('/og/words/capal', 200) > 0, true);
    assert.equal(cacheTtlSeconds('/og/words/a/b', 404), 0);
    assert.ok(cacheTtlSeconds('/og/home', 404) > 0);
  });
});

describe('BackgroundRefreshGate (anti thundering herd SWR)', () => {
  const KEY = 'https://sambasku.com/id/words/capal?__build=v1';

  it('request konkuren untuk kunci sama hanya memicu satu job', () => {
    const gate = new BackgroundRefreshGate(300);
    assert.equal(gate.start(KEY, 0), true);
    assert.equal(gate.start(KEY, 0), false);
    assert.equal(gate.start(KEY, 5000), false);
    // Kunci lain tidak terpengaruh.
    assert.equal(gate.start('kunci-lain', 0), true);
  });

  it('job yang menghasilkan entry langsung membebaskan kunci', () => {
    const gate = new BackgroundRefreshGate(300);
    assert.equal(gate.start(KEY, 0), true);
    gate.done(KEY, true, 1000);
    assert.equal(gate.start(KEY, 2000), true);
  });

  it('render tanpa entry (mis. 500) menahan retry selama retryS', () => {
    const gate = new BackgroundRefreshGate(300);
    gate.start(KEY, 0);
    gate.done(KEY, false, 0);
    assert.equal(gate.start(KEY, 299_999), false);
    assert.equal(gate.start(KEY, 300_000), true);
  });

  it('satu kunci macet tidak memblokir kunci lain', () => {
    const gate = new BackgroundRefreshGate(300);
    gate.start(KEY, 0);
    gate.done(KEY, false, 0);
    assert.equal(gate.start('https://sambasku.com/id?__build=v1', 1), true);
  });
});
