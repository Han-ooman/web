/**
 * Kebijakan cache edge untuk respons SSR.
 *
 * Dipisah dari `worker.ts` supaya pure dan bisa diuji tanpa runtime
 * Cloudflare (pentest BH-07): `worker.ts` mengimpor `virtual:react-router/
 * server-build` yang mustahil di-import di test runner.
 */
// Ekstensi `.ts` eksplisit: modul ini diimpor langsung oleh test yang jalan
// di `node --experimental-strip-types`, yang butuh specifier lengkap (ESM).
// Semua import relatif di repo tetap tanpa ekstensi.
import { stripLocalePrefix } from '../application/i18n/locales.ts';

/**
 * Bentuk kanonik pathname untuk kunci cache: satu slash pemisah, tanpa
 * segmen `.`/`..`, tanpa trailing slash (kecuali root), dan persent-encoding
 * dinormalkan (RFC 3986 §6.2.2: `%61` = `a`, huruf hex di-uppercase,
 * karakter non-unreserved di-encode).
 *
 * `new URL()` sudah menyelesaikan `.` dan `..`, tapi TIDAK menyatukan slash
 * ganda dan tidak membuang trailing slash - sehingga `/id/words/x`,
 * `/id/words/x/`, dan `/id//words//x` menjadi tiga entry cache berbeda untuk
 * konten yang identik (pentest BH-04). Tanpa kanonikalisasi ini, penyerang
 * bisa memperbanyak entry cache hanya dengan vary path.
 *
 * Normalisasi persent-encoding menutup varian encoding dari path yang sama
 * (`/id/words/capal` vs `/id/words/cap%61l` vs `/id/words/%63apal`): tanpa
 * itu tiap varian = entry cache + render SSR sendiri (cache flooding) dan
 * hit ratio terpecah. `%2F` TETAP ter-encode: di dalam segmen itu adalah
 * data, bukan separator, dan decode-otomatis akan mengubah arti path.
 */
const UNRESERVED_RE = /[A-Za-z0-9\-._~]/;

/// Kanonikalisasi persent-encoding satu segmen (RFC 3986 §6.2.2.2), satu
/// pass di ruang byte (TextEncoder) supaya karakter non-ASCII mentah
/// (é) dan triplet multi-byte (%C3%A9) jatuh ke bentuk yang sama:
/// - `%XX` untuk karakter unreserved didecode (`%61` → `a`, `%2E` → `.`).
/// - Triplet lain hanya di-uppercase hex-nya (`%2f` → `%2F`, `%2F` tetap
///   ter-encode: encoded slash adalah data, bukan separator).
/// - Byte mentah non-unreserved di-encode (`'` → `%27`); `%` literal
///   (sequence rusak) ikut jadi `%25`.
function normalizePctSegment(segment: string): string {
  let out = '';
  const bytes = new TextEncoder().encode(segment);
  for (let i = 0; i < bytes.length; i += 1) {
    const ch = String.fromCharCode(bytes[i]!);
    if (ch === '%' && i + 2 < bytes.length) {
      const hex = String.fromCharCode(bytes[i + 1]!, bytes[i + 2]!);
      if (/^[0-9A-Fa-f]{2}$/.test(hex)) {
        const code = Number.parseInt(hex, 16);
        if (UNRESERVED_RE.test(String.fromCharCode(code))) {
          out += String.fromCharCode(code);
        } else {
          out += `%${hex.toUpperCase()}`;
        }
        i += 2;
        continue;
      }
    }
    out += UNRESERVED_RE.test(ch)
      ? ch
      : `%${bytes[i]!.toString(16).toUpperCase().padStart(2, '0')}`;
  }
  return out;
}

export function canonicalCachePath(pathname: string): string {
  const out: string[] = [];
  for (const segment of pathname.split('/')) {
    // Normalkan SEBELUM cek dot-segment: `%2E%2E` harus ikut terselesaikan
    // sebagai `..` (konsisten dengan resolver URL WHATWG).
    const seg = normalizePctSegment(segment);
    if (seg === '' || seg === '.') continue;
    if (seg === '..') {
      out.pop();
      continue;
    }
    out.push(seg);
  }
  return `/${out.join('/')}`;
}

/**
 * Samakan pathname request dengan kunci cache sebelum lookup/render.
 *
 * Kunci cache saja tidak cukup: React Router melihat path mentah, jadi
 * `/id//words//x` (segmen kosong) tidak match `words/:lemma` dan merender
 * 404. Negative cache lalu menulis 404 di bawah kunci kanonik yang sama
 * dengan halaman 200 - meracuni entry (BH-04). Rewrite internal (bukan
 * redirect) supaya varian path tetap bisa `x-cache: hit` berbagi entry.
 */
export function withCanonicalPath(request: Request): Request {
  const url = new URL(request.url);
  const canonical = canonicalCachePath(url.pathname);
  if (canonical === url.pathname) return request;
  url.pathname = canonical;
  return new Request(url, request);
}

/// HTML SSR memuat URL chunk ber-hash. Cache tanpa id deploy tetap
/// menyajikan HTML lama setelah wrangler deploy menghapus file itu (404).
///
/// Key dinormalisasi ke origin+pathname KANONIKLAL (prefix locale
/// dipertahankan: /id/words/x dan /id-SBS/words/x kontennya beda bahasa -
/// tidak boleh berbagi entry) dan query string masukan DIABUANG: halaman
/// cacheable tidak bergantung query, dan tanpa normalisasi tiap URL unik
/// membuat entry cache baru = cache flooding (pentest W-03/B-03).
export function cacheKeyUrl(
  origin: string,
  pathname: string,
  versionId: string,
): string {
  const path = canonicalCachePath(pathname);
  // Sitemap tidak memuat URL chunk ber-hash. Id deploy di kunci ini
  // memaksa bangun ulang (satu halaman API per 100 lemma) tiap wrangler deploy.
  if (isSitemapPath(path)) return `${origin}${path}`;
  return `${origin}${path}?__build=${versionId}`;
}

/// Cache API hanya menerima GET; HEAD di-cache sebagai GET (pentest B-12).
export function cacheKeyRequest(request: Request, versionId: string): Request {
  const url = new URL(request.url);
  return new Request(cacheKeyUrl(url.origin, url.pathname, versionId), {
    method: 'GET',
  });
}

const FRESH_S = 60;
export const STALE_MAX_S = 86400;

/// Negative cache pendek untuk 404 halaman kata: tanpa ini /words/<random>
/// selalu memicu render SSR + subrequest API (pentest W-04).
const NEGATIVE_TTL_S = 60;

/// Sitemap jauh lebih mahal daripada satu halaman HTML (satu subrequest API per
/// halaman kata), dan isinya berubah lambat. Jendela segarnya sehari, bukan 60
/// detik, supaya crawler tidak memicu pembangunan ulang terus-menerus.
///
/// Hanya `/sitemap.xml` yang berisi urlset. `/sitemap-static.xml` dan
/// `/sitemap-words/:letter` adalah redirect 301 ke index (lokasi lama) - jangan
/// tandai cacheable (BH-08: path redirect tidak boleh lookup cache).
export const SITEMAP_PATH = '/sitemap.xml';
const SITEMAP_FRESH_S = 86400;

/// Setelah rebuild sitemap gagal, entry basi ini menahan percobaan ulang
/// supaya tiap hit crawler tidak mengulang puluhan panggilan API.
export const SITEMAP_STALE_RETRY_S = 600;

/// Render latar (SWR) yang tidak menghasilkan entry baru (mis. loader 500:
/// `cacheTtlSeconds` = 0) menahan percobaan ulang selama ini. Tanpa ini,
/// halaman yang render-nya gagal dihajar render + subrequest API penuh di
/// TIAP request selama sisa jendela stale (hingga 24 jam).
export const SWR_RETRY_S = 300;

/**
 * Gerbang single-flight untuk render latar (SWR + rebuild sitemap/RSS yang
 * kedaluwarsa). N request konkuren untuk satu kunci hanya memicu SATU render;
 * request lain memakai salinan cache basi yang sama seperti sebelumnya.
 *
 * `done(key, false)` = render tidak menghasilkan entry (status tak
 * ter-cache): kunci ditahan `retryS` sebelum boleh dicoba lagi - pola yang
 * sama dengan SITEMAP_STALE_RETRY_S, sekarang untuk semua path cacheable.
 *
 * State per-isolate (module scope di worker.ts): Workers menjalankan beberapa
 * isolate per colo, jadi gerbang ini MEMANGKAS amplifikasi sebesar jumlah
 * isolate, bukan meniadakannya. Dedupe lintas isolate butuh Durable Object -
 * belum sebanding dengan biayanya untuk halaman kamus.
 */
export class BackgroundRefreshGate {
  readonly #retryMs: number;
  readonly #inFlight = new Set<string>();
  readonly #blockedUntil = new Map<string, number>();

  constructor(retryS: number) {
    this.#retryMs = retryS * 1000;
  }

  /** true = boleh mulai job untuk kunci ini (belum ada yang berjalan). */
  start(key: string, nowMs = Date.now()): boolean {
    if (this.#inFlight.has(key)) return false;
    const until = this.#blockedUntil.get(key);
    if (until !== undefined) {
      if (nowMs < until) return false;
      this.#blockedUntil.delete(key);
    }
    this.#inFlight.add(key);
    return true;
  }

  /**
   * Job selesai. `producedEntry` = render menghasilkan entry cache baru
   * (ttl > 0) - kunci langsung bebas. false = tahan dulu `retryS`.
   */
  done(key: string, producedEntry: boolean, nowMs = Date.now()): void {
    this.#inFlight.delete(key);
    if (producedEntry) {
      this.#blockedUntil.delete(key);
      return;
    }
    this.#blockedUntil.set(key, nowMs + this.#retryMs);
    this.#prune(nowMs);
  }

  /// Jaga #blockedUntil tidak tumbuh tanpa batas di isolate berumur panjang.
  #prune(nowMs: number): void {
    if (this.#blockedUntil.size < 512) return;
    for (const [key, until] of this.#blockedUntil) {
      if (nowMs >= until) this.#blockedUntil.delete(key);
    }
  }
}

/** Ada salinan 200: sajikan meski TTL habis. Rebuild berjalan di belakang. */
export function serveExpiredSitemap(pathname: string, cachedStatus: number): boolean {
  return isSitemapPath(pathname) && cachedStatus === 200;
}

/// Struktur sitemap: hanya index kanonik yang di-cache.
export function isSitemapPath(pathname: string): boolean {
  return canonicalCachePath(pathname) === SITEMAP_PATH;
}

/// RSS dibangun dari satu subrequest API dan dibaca ulang pembaca feed tiap
/// jam; jendela segar 1 jam seimbang antara beban API dan kesegaran feed.
export const RSS_PATH = '/rss.xml';
const RSS_FRESH_S = 3600;

/**
 * Sitemap dan RSS menolak menerbitkan isi kosong (503). Kalau salinan 200
 * masih ada, sajikan itu. Rebuild berjalan di belakang.
 */
export function serveLastGood(pathname: string, cachedStatus: number): boolean {
  if (cachedStatus !== 200) return false;
  const path = canonicalCachePath(pathname);
  return path === SITEMAP_PATH || path === RSS_PATH;
}

export const LLMS_FULL_PATH = '/llms-full.txt';
const LLMS_FULL_FRESH_S = 86400;

/// Kartu OG (/og/home, /og/words/:lemma): mahal dirender (resvg) dan isinya
/// stabil per deploy, jadi jendela segar sehari penuh.
/** Regex cache-policy untuk route OG kata.
 * Charset sama dengan isValidLemma + '%' untuk bentuk ter-encode
 * (canonicalCachePath sengaja tidak mem-decode: %2F dalam segmen
 * adalah data, bukan separator). '/' TIDAK termasuk: di pathname itu
 * separator segmen - slash dalam lemma selalu tampil sebagai %2F.
 * Lemma nyata: spasi, apostrof lurus/curly, hyphen, titik.
 */
const OG_HOME_PATH = '/og/home';
const OG_WORDS_RE = /^\/og\/words\/[\p{L}\p{N}% '’\-.]{1,100}$/u;
const OG_FRESH_S = 86400;

export function isOgImagePath(pathname: string): boolean {
  const canonical = canonicalCachePath(pathname);
  return canonical === OG_HOME_PATH || OG_WORDS_RE.test(canonical);
}

export function freshSeconds(pathname: string): number {
  if (isSitemapPath(pathname)) return SITEMAP_FRESH_S;
  const canonical = canonicalCachePath(pathname);
  if (canonical === RSS_PATH) return RSS_FRESH_S;
  if (canonical === LLMS_FULL_PATH) return LLMS_FULL_FRESH_S;
  if (isOgImagePath(canonical)) return OG_FRESH_S;
  return FRESH_S;
}

/// Halaman huruf `/{locale}/huruf/:letter`: satu huruf a-z persis. Regex ketat
/// supaya `/huruf/<apapun>` tidak bisa memperbanyak entry cache.
const HURUF_PATH_RE = /^\/huruf\/[a-z]$/;

/// Hub publik statis (daftar tanpa query, konten sama untuk semua visitor).
/// Loader hub yang menerima query (`/ensiklopedia?q=`, `/layanan?region=`)
/// tetap aman: request ber-query ditolak sebelum sampai sini, dan render
/// tanpa query tidak membaca state per-user (pilihan wilayah di localStorage
/// diterapkan setelah hidrasi).
const PUBLIC_HUB_PATHS: ReadonlySet<string> = new Set([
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
]);

/// Halaman detail publik bertipe slug: tepat SATU segmen slug kanonik API
/// (`slugifyUsaha`/`slugifyArticle`: [a-z0-9] dipisah hyphen). Regex ketat
/// supaya `/wisata/<apapun>` tidak bisa memperbanyak entry cache, dan
/// sub-route (`/foto`, `/sunting`) serta halaman form statis (`/usulan`,
/// `/kontribusi`) tidak ikut ter-cache.
const DETAIL_SLUG_PATH_RE =
  /^\/(?:wisata|kuliner|ensiklopedia|usaha|layanan|acara)\/([a-z0-9]+(?:-[a-z0-9]+)*)$/;
const DETAIL_SLUG_MAX_LENGTH = 120;
const DETAIL_RESERVED_SLUGS: ReadonlySet<string> = new Set(['usulan', 'kontribusi']);

function isPublicDetailPath(bare: string): boolean {
  const match = DETAIL_SLUG_PATH_RE.exec(bare);
  if (!match) return false;
  const slug = match[1]!;
  return slug.length <= DETAIL_SLUG_MAX_LENGTH && !DETAIL_RESERVED_SLUGS.has(slug);
}

export function isCacheableRequest(
  method: string,
  pathname: string,
  search = '',
): boolean {
  // URL publik nyata berprefix /:locale (routes.ts) - '/words/…' polos hanyalah
  // redirect legacy yang tak pernah 200. Pengecekan memakai path TANPA prefix
  // locale (pentest B-02: selama ini cache tidak pernah menyala untuk
  // /id/words/…). HEAD ikut di-cache (pentest B-12): render HEAD dilakukan
  // sebagai GET sehingga entry berisi body penuh.
  // '/words' (daftar, ada filter query) dan '/search' sengaja tidak di-cache;
  // yang di-cache: beranda per-locale, detail '/words/<lemma>', huruf, hub
  // publik statis, detail slug publik (wisata, kuliner, dst.), dan sitemap.
  //
  // Syarat locale WAJIB ada (pentest BH-08). Setiap path tanpa prefix locale
  // adalah redirect (routes.ts: `index` → root-redirect, `words/:lemma` →
  // legacy-redirect), jadi statusnya 301/302 dan `cacheTtlSeconds` selalu 0.
  // Sebelumnya isCacheable tetap menerima path itu, sehingga tiap request
  // melakukan lookup cache yang dijamin kosong lalu render SSR penuh - dan
  // path redirect adalah target termurah yang ada (tanpa subrequest API).
  // Perhatikan `stripLocalePrefix('/id')` juga mengembalikan path '/', jadi
  // sekadar menghapus `bare === '/'` akan mematikan cache beranda /id dan
  // /id-SBS yang memang 200 dan layak di-cache.
  const canonical = canonicalCachePath(pathname);
  const { locale, path: bare } = stripLocalePrefix(canonical);
  if (method !== 'GET' && method !== 'HEAD') return false;
  // Kunci cache membuang query string, jadi URL ber-query tidak boleh
  // di-cache: '?cursor=' halaman huruf akan menyajikan halaman 1 selamanya.
  // Sitemap/robots tidak punya query yang bermakna.
  if (search !== '') return false;
  if (isSitemapPath(canonical)) return true;
  if (canonical === RSS_PATH) return true;
  if (canonical === LLMS_FULL_PATH) return true;
  if (isOgImagePath(canonical)) return true;
  if (locale === null) return false;
  return (
    bare === '/' ||
    bare.startsWith('/words/') ||
    HURUF_PATH_RE.test(bare) ||
    PUBLIC_HUB_PATHS.has(bare) ||
    isPublicDetailPath(bare)
  );
}

/** TTL entry cache menurut status respons; 0 = jangan di-cache. */
export function cacheTtlSeconds(pathname: string, status: number): number {
  if (status === 200) return STALE_MAX_S;
  // Path nyata selalu berprefix /:locale - cek path BARE, bukan mentah
  // (pentest G-02: '/id/words/…' tak pernah match '/words/' sehingga
  // negative cache 404 tidak pernah aktif).
  const { path: bare } = stripLocalePrefix(canonicalCachePath(pathname));
  // path selalu berprefix locale, jadi `/` dan `/words/<lemma>` polos tidak
  // akan pernah sampai ke sini (lihat isCacheableRequest). Bulk request ke
  // path redirect itu hanya lookup cache yang dijamin kosong (pentest BH-08).
  if (
    status === 404 &&
    (bare.startsWith('/words/') || isOgImagePath(bare) || isPublicDetailPath(bare))
  ) {
    return NEGATIVE_TTL_S;
  }
  return 0;
}
