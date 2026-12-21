import type { SitemapItem } from "./sitemap.ts";
import { wordOgCardPath } from "./og-image-meta.ts";

/** Kunci objek di bucket R2 `sambasku-web-sitemap`. */
export const SITEMAP_OBJECT_KEY = "sitemap.xml";

export interface SitemapWord {
  lemma: string;
  updatedAt?: string | null;
}

export interface SitemapSourceWord {
  lemma: string;
  updated_at?: string | null;
}

export interface SitemapWordPage {
  data: SitemapSourceWord[];
  hasMore: boolean;
  nextCursor: string | null;
}

/** YYYY-MM-DD dari ISO. Bentuk lain diabaikan supaya lastmod tidak bohong. */
export function lastmodOf(
  updatedAt: string | null | undefined,
): string | undefined {
  if (!updatedAt) return undefined;
  const day = updatedAt.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : undefined;
}

/** Tanggal (YYYY-MM-DD) terbaru dari daftar; kosong bila tak ada yang valid. */
function latestLastmod(
  days: Iterable<string | undefined>,
): string | undefined {
  let latest: string | undefined;
  for (const day of days) {
    if (day && (!latest || day > latest)) latest = day;
  }
  return latest;
}

function letterOf(lemma: string): string | null {
  const c = lemma.trim().charAt(0).toLowerCase();
  return c >= "a" && c <= "z" ? c : null;
}

/** Lemma yang sama di dua baris API hanya satu URL. lastmod yang lebih baru menang. */
function uniqueWords(words: readonly SitemapWord[]): SitemapWord[] {
  const byLemma = new Map<string, SitemapWord>();
  for (const word of words) {
    const prev = byLemma.get(word.lemma);
    if (!prev) {
      byLemma.set(word.lemma, word);
      continue;
    }
    const prevDay = lastmodOf(prev.updatedAt) ?? "";
    const nextDay = lastmodOf(word.updatedAt) ?? "";
    if (nextDay > prevDay) byLemma.set(word.lemma, word);
  }
  return [...byLemma.values()];
}

/** String slug, atau slug plus tanggal sumber untuk `lastmod`. */
export type SitemapSlugRef =
  | string
  | { slug: string; updatedAt?: string | null };

function slugDetails(
  slugs: readonly SitemapSlugRef[] | undefined,
  prefix: string,
  priority: string,
  changefreq: string,
): SitemapItem[] {
  const bySlug = new Map<string, string | null | undefined>();
  for (const raw of slugs ?? []) {
    const slug = (typeof raw === "string" ? raw : raw.slug).trim();
    if (!slug) continue;
    const updatedAt = typeof raw === "string" ? undefined : raw.updatedAt;
    if (!bySlug.has(slug)) {
      bySlug.set(slug, updatedAt);
      continue;
    }
    const prevDay = lastmodOf(bySlug.get(slug)) ?? "";
    const nextDay = lastmodOf(updatedAt) ?? "";
    if (nextDay > prevDay) bySlug.set(slug, updatedAt);
  }
  return [...bySlug.entries()].map(([slug, updatedAt]) => ({
    bare: `${prefix}/${encodeURIComponent(slug)}`,
    priority,
    changefreq,
    lastmod: lastmodOf(updatedAt),
  }));
}

/**
 * Satu urlset: rute statis, tiap slug tempat dari API (halaman /wisata/:slug
 * menerima semua kategori), kuliner, acara, usaha, ensiklopedia, layanan,
 * halaman huruf, lemma. Slug ganda di sumber hanya ditulis sekali.
 * `lastmod` hanya bila sumber membawa tanggal ISO; halaman huruf dan hub
 * memakai tanggal terbaru item turunannya.
 */
export function buildSitemapItems(input: {
  words: readonly SitemapWord[];
  wisataSlugs: readonly SitemapSlugRef[];
  kulinerSlugs: readonly SitemapSlugRef[];
  acaraSlugs?: readonly SitemapSlugRef[];
  usahaSlugs?: readonly SitemapSlugRef[];
  encyclopediaSlugs?: readonly SitemapSlugRef[];
  layananSlugs?: readonly SitemapSlugRef[];
}): SitemapItem[] {
  const words = uniqueWords(input.words);
  // Huruf -> lastmod terbaru lemma huruf itu (undefined = tak ada tanggal).
  const letterLastmod = new Map<string, string | undefined>();
  for (const word of words) {
    const letter = letterOf(word.lemma);
    if (letter === null) continue;
    const day = lastmodOf(word.updatedAt);
    letterLastmod.set(letter, latestLastmod([letterLastmod.get(letter), day]));
  }
  const letters = [...letterLastmod.keys()].sort();

  const wisata = slugDetails(input.wisataSlugs, "/wisata", "0.55", "monthly");
  const kuliner = slugDetails(input.kulinerSlugs, "/kuliner", "0.55", "monthly");
  const acara = slugDetails(input.acaraSlugs, "/acara", "0.55", "weekly");
  const usaha = slugDetails(input.usahaSlugs, "/usaha", "0.55", "monthly");
  const encyclopedia = slugDetails(
    input.encyclopediaSlugs,
    "/ensiklopedia",
    "0.6",
    "monthly",
  );
  const layanan = slugDetails(input.layananSlugs, "/layanan", "0.55", "monthly");
  // Hub = tanggal terbaru item turunannya. Halaman tanpa sumber tanggal
  // (beranda, eksplorasi, faq, statis) sengaja tanpa lastmod: tanggal build
  // bukan tanggal perubahan konten.
  const hubLastmod = (items: readonly SitemapItem[]) =>
    latestLastmod(items.map((item) => item.lastmod));

  // Urutan: hub brand dulu, detail domain, baru lemma di paling belakang
  // dengan priority rendah. Google sitelinks branded query sering mengangkat
  // URL yang dominan di sitemap + internal link; lemma tinggi = sitelinks
  // berisi kata-kata acak, bukan menu situs.
  return [
    { bare: "/", priority: "1.0", changefreq: "daily" },
    { bare: "/eksplorasi", priority: "0.9", changefreq: "weekly" },
    {
      bare: "/words",
      priority: "0.9",
      changefreq: "daily",
      lastmod: latestLastmod(letterLastmod.values()),
    },
    { bare: "/wisata", priority: "0.9", changefreq: "weekly", lastmod: hubLastmod(wisata) },
    { bare: "/kuliner", priority: "0.9", changefreq: "weekly", lastmod: hubLastmod(kuliner) },
    {
      bare: "/ensiklopedia",
      priority: "0.9",
      changefreq: "weekly",
      lastmod: hubLastmod(encyclopedia),
    },
    { bare: "/acara", priority: "0.85", changefreq: "weekly", lastmod: hubLastmod(acara) },
    { bare: "/usaha", priority: "0.85", changefreq: "weekly", lastmod: hubLastmod(usaha) },
    { bare: "/layanan", priority: "0.85", changefreq: "weekly", lastmod: hubLastmod(layanan) },
    { bare: "/faq", priority: "0.85", changefreq: "monthly" },
    { bare: "/api-publik", priority: "0.8", changefreq: "monthly" },
    { bare: "/ruang-diskusi", priority: "0.75", changefreq: "daily" },
    { bare: "/privacy-policy", priority: "0.3", changefreq: "yearly" },
    ...letters.map(
      (letter) =>
        ({
          bare: `/huruf/${letter}`,
          priority: "0.5",
          changefreq: "weekly",
          lastmod: letterLastmod.get(letter),
        }) satisfies SitemapItem,
    ),
    ...wisata,
    ...kuliner,
    ...acara,
    ...usaha,
    ...layanan,
    ...encyclopedia,
    ...words.map(
      (word) =>
        ({
          bare: `/words/${encodeURIComponent(word.lemma)}`,
          // Di bawah hub; cukup untuk discovery long-tail, lemah untuk sitelinks.
          priority: "0.35",
          changefreq: "weekly",
          lastmod: lastmodOf(word.updatedAt),
          // Kartu OG per lemma - sinyal Google Images (og:image meta saja lemah).
          images: [
            {
              path: wordOgCardPath(word.lemma),
              title: word.lemma,
            },
          ],
        }) satisfies SitemapItem,
    ),
  ];
}

/**
 * Halaman kata sampai habis. Masih ada cursor setelah `maxPages` = lempar,
 * jangan kembalikan daftar terpotong (urlset yang diam-diam pendek).
 */
export async function collectVerifiedWords(
  fetchPage: (cursor?: string) => Promise<SitemapWordPage>,
  maxPages: number,
): Promise<SitemapWord[]> {
  const words: SitemapWord[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < maxPages; page++) {
    const res = await fetchPage(cursor);
    for (const word of res.data) {
      words.push({ lemma: word.lemma, updatedAt: word.updated_at });
    }
    if (!res.hasMore || !res.nextCursor) return words;
    if (page === maxPages - 1) {
      throw new Error("sitemap terpotong: masih ada halaman kata");
    }
    cursor = res.nextCursor;
  }
  throw new Error("sitemap terpotong: masih ada halaman kata");
}
