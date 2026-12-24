/**
 * Bangun sitemap.xml di luar Worker, dari API publik dan CDN data.
 * Satu halaman gagal atau daftar terpotong: proses keluar non-zero dan
 * tidak menulis file, supaya unggahan R2 kemarin tetap hidup.
 *
 * Jeda antar halaman menjaga batas 100 permintaan/menit pada GET /words.
 *
 * Script ini dijalankan Node murni (`node --experimental-strip-types`),
 * tanpa Vite. Jangan impor modul yang memakai alias `@/` (mis. domain
 * yang menarik `apiClient`) - Node menganggap `@/…` sebagai nama paket.
 * Ambil data lewat `fetch` + parser relatif (`*-parse.ts`).
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { buildUrlsetXml } from '../app/application/utils/sitemap.ts';
import {
  buildSitemapItems,
  collectVerifiedWords,
  type SitemapSlugRef,
} from '../app/application/utils/sitemap-items.ts';
import {
  parseApiCuisine,
  parseCdnCuisines,
} from '../app/domain/cuisines-parse.ts';
import {
  mapPlace,
  type ApiPlace,
} from '../app/domain/places-parse.ts';
import { fetchSitemapJson } from './sitemap-http.ts';

const APP_URL = 'https://sambasku.com';
const CUISINES_CDN_URL =
  'https://cdn.jsdelivr.net/gh/sambasku/data@main/cuisines.json';
const PAGE_SIZE = 100;
/** Di luar anggaran subrequest Worker. 400 halaman = 40 ribu lemma. */
const MAX_PAGES = 400;
const PAGE_GAP_MS = 650;
/** Samakan dengan `fetchPlaces` di domain: batas halaman supaya request tidak meledak. */
const PLACES_PAGE_CAP = 5;
const PLACES_PAGE_SIZE = 500;

interface WordsPayload {
  success?: boolean;
  data?: { lemma?: string; updated_at?: string | null }[];
  meta?: { has_more?: boolean; next_cursor?: string | null };
}

interface PlacesPayload {
  success?: boolean;
  data?: { items?: ApiPlace[]; next_cursor?: string | null };
}

interface CuisinesApiPayload {
  success?: boolean;
  data?: { items?: unknown[] };
}

interface SlugListPayload {
  success?: boolean;
  data?: {
    items?: {
      slug?: string;
      updated_at?: string | null;
      published_at?: string | null;
    }[];
    next_cursor?: string | null;
    meta?: { next_cursor?: string | null; has_more?: boolean };
  };
}

const SLUG_PAGE_CAP = 40;

function nextListCursor(data: SlugListPayload['data']): string | null {
  if (!data) return null;
  if (data.meta?.has_more === false) return null;
  const cursor = data.next_cursor || data.meta?.next_cursor;
  return cursor && cursor.trim() !== '' ? cursor : null;
}

/**
 * Semua halaman slug. Masih ada cursor setelah batas = lempar, jangan
 * kembalikan daftar terpotong (R2 kemarin harus tetap hidup).
 */
async function fetchSlugPages(
  path: string,
  label: string,
  options: {
    /** Kosong = satu permintaan, tanpa query cursor (mis. GET /layanan). */
    cursorParam?: 'before' | 'cursor';
    /** Di bawah batas validator API. Kosong = jangan kirim limit. */
    limit?: number;
    dateField: 'updated_at' | 'published_at';
  },
): Promise<SitemapSlugRef[]> {
  const slugs: SitemapSlugRef[] = [];
  let cursor: string | undefined;
  const pageCap = options.cursorParam ? SLUG_PAGE_CAP : 1;
  for (let page = 0; page < pageCap; page++) {
    const url = apiListUrl(path);
    if (options.limit) url.searchParams.set('limit', String(options.limit));
    if (cursor && options.cursorParam) {
      url.searchParams.set(options.cursorParam, cursor);
    }
    const body = await fetchSitemapJson<SlugListPayload>(url, { label });
    const items = body.data?.items;
    if (!body.success || !Array.isArray(items)) {
      throw new Error(`${label} tidak mengembalikan daftar`);
    }
    for (const row of items) {
      if (typeof row.slug !== 'string' || row.slug.trim() === '') continue;
      slugs.push({
        slug: row.slug,
        updatedAt:
          options.dateField === 'published_at'
            ? row.published_at
            : row.updated_at,
      });
    }
    const next = nextListCursor(body.data);
    if (body.data?.meta?.has_more && !next) {
      throw new Error(`${label} terpotong: cursor hilang`);
    }
    if (!next) return slugs;
    if (page === SLUG_PAGE_CAP - 1) {
      throw new Error(`${label} terpotong: masih ada halaman`);
    }
    cursor = next;
  }
  throw new Error(`${label} terpotong: masih ada halaman`);
}

function apiListUrl(path: string): URL {
  return new URL(path, 'http://sitemap.local');
}

async function fetchWordPage(cursor?: string) {
  if (cursor) await new Promise((resolve) => setTimeout(resolve, PAGE_GAP_MS));
  const url = apiListUrl('/words');
  url.searchParams.set('is_verified', 'true');
  url.searchParams.set('limit', String(PAGE_SIZE));
  if (cursor) url.searchParams.set('cursor', cursor);
  const body = await fetchSitemapJson<WordsPayload>(url, { label: 'GET /words' });
  if (!body.success || !Array.isArray(body.data)) {
    throw new Error('GET /words tidak mengembalikan daftar kata');
  }
  return {
    data: body.data
      .filter((word): word is { lemma: string; updated_at?: string | null } =>
        typeof word.lemma === 'string' && word.lemma.trim() !== '',
      )
      .map((word) => ({ lemma: word.lemma, updated_at: word.updated_at })),
    hasMore: Boolean(body.meta?.has_more),
    nextCursor: body.meta?.next_cursor ?? null,
  };
}

/** Slug tempat dari API produksi (+ updated_at untuk lastmod). Null = API gagal. */
async function fetchPlaceSlugs(): Promise<SitemapSlugRef[] | null> {
  try {
    const slugs: SitemapSlugRef[] = [];
    let before: string | undefined;
    for (let page = 0; page < PLACES_PAGE_CAP; page++) {
      const url = apiListUrl('/places');
      url.searchParams.set('limit', String(PLACES_PAGE_SIZE));
      if (before) url.searchParams.set('before', before);
      const body = await fetchSitemapJson<PlacesPayload>(url, {
        label: 'GET /places',
      });
      if (!body.success || !Array.isArray(body.data?.items)) return null;
      for (const row of body.data.items) {
        const place = mapPlace(row);
        if (place.slug) slugs.push({ slug: place.slug, updatedAt: place.updatedAt });
      }
      const next = body.data.next_cursor;
      if (!next) break;
      before = next;
    }
    return slugs;
  } catch {
    return null;
  }
}

/** Slug kuliner: API dulu, CDN cadangan (sama pola domain). Null = keduanya gagal. */
async function fetchCuisineSlugs(): Promise<SitemapSlugRef[] | null> {
  try {
    const url = apiListUrl('/culinary/cuisines');
    url.searchParams.set('limit', '100');
    const body = await fetchSitemapJson<CuisinesApiPayload>(url, {
      label: 'GET /culinary/cuisines',
    });
    const items = body.data?.items;
    if (body.success && Array.isArray(items)) {
      const parsed = items
        .map(parseApiCuisine)
        .filter((c): c is NonNullable<typeof c> => c !== null)
        .map((c) => ({ slug: c.slug, updatedAt: c.updatedAt }));
      if (parsed.length > 0) return parsed;
    }
  } catch {
    // jatuh ke CDN
  }

  try {
    const res = await fetch(CUISINES_CDN_URL);
    if (!res.ok) return null;
    const parsed = parseCdnCuisines(await res.json());
    return parsed?.map((c) => ({ slug: c.slug, updatedAt: c.updatedAt })) ?? null;
  } catch {
    return null;
  }
}

async function main(): Promise<void> {
  const out = process.argv[2];
  if (!out) {
    throw new Error('pakai: generate-sitemap.ts <path-keluaran>');
  }

  const [words, placeSlugs, cuisineSlugs, acara, usaha, encyclopedia, layanan] =
    await Promise.all([
      collectVerifiedWords(fetchWordPage, MAX_PAGES),
      fetchPlaceSlugs(),
      fetchCuisineSlugs(),
      fetchSlugPages('/events', 'GET /events', {
        cursorParam: 'before',
        limit: 100,
        dateField: 'updated_at',
      }),
      fetchSlugPages('/usaha', 'GET /usaha', {
        cursorParam: 'before',
        limit: 100,
        dateField: 'updated_at',
      }),
      fetchSlugPages('/encyclopedia/articles', 'GET /encyclopedia/articles', {
        cursorParam: 'cursor',
        limit: 50,
        dateField: 'published_at',
      }),
      fetchSlugPages('/layanan', 'GET /layanan', {
        dateField: 'updated_at',
      }),
    ]);
  if (!placeSlugs) throw new Error('daftar tempat gagal dimuat');
  if (!cuisineSlugs) throw new Error('daftar kuliner gagal dimuat');

  const xml = buildUrlsetXml(
    APP_URL,
    buildSitemapItems({
      words,
      wisataSlugs: placeSlugs,
      kulinerSlugs: cuisineSlugs,
      acaraSlugs: acara,
      usahaSlugs: usaha,
      encyclopediaSlugs: encyclopedia,
      layananSlugs: layanan,
    }),
  );

  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, xml, 'utf8');
  console.log(
    `sitemap ${words.length} lemma, ${acara.length} acara, ${usaha.length} usaha, ${encyclopedia.length} ensiklopedia, ${layanan.length} layanan, ${Buffer.byteLength(xml)} byte -> ${out}`,
  );
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
