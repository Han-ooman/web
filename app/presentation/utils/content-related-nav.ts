import type { ContentRelatedLink } from '@/domain/content-related-link';

const SLUG_KINDS = new Set([
  'article',
  'place',
  'event',
  'usaha',
  'karya',
  'kreator',
  'cuisine',
  'layanan',
]);

/** Label jenis entitas (Indonesia) untuk subtitle kartu Terkait. */
export function contentRelatedKindLabel(kind: string): string {
  switch (kind) {
    case 'place':
      return 'Wisata';
    case 'word':
      return 'Kata';
    case 'article':
      return 'Ensiklopedia';
    case 'event':
      return 'Acara';
    case 'usaha':
      return 'Usaha';
    case 'kreator':
      return 'Kreator';
    case 'karya':
      return 'Karya';
    case 'cuisine':
      return 'Kuliner';
    case 'layanan':
      return 'Layanan';
    default:
      return kind;
  }
}

/**
 * Path in-app tanpa prefix locale. Null = tidak bisa ditautkan di web.
 */
export function contentRelatedInternalPath(item: ContentRelatedLink): string | null {
  const slug = item.slug;
  switch (item.kind) {
    case 'word': {
      const lemma = slug ?? item.id;
      return `/words/${encodeURIComponent(lemma)}`;
    }
    case 'article':
      return slug ? `/ensiklopedia/${encodeURIComponent(slug)}` : null;
    case 'place':
      return slug ? `/wisata/${encodeURIComponent(slug)}` : null;
    case 'event':
      return slug ? `/acara/${encodeURIComponent(slug)}` : null;
    case 'usaha':
      return slug ? `/usaha/${encodeURIComponent(slug)}` : null;
    case 'karya':
      return slug ? `/karya/${encodeURIComponent(slug)}` : null;
    case 'kreator':
      return slug ? `/kreator/${encodeURIComponent(slug)}` : null;
    case 'cuisine':
      return slug ? `/kuliner/${encodeURIComponent(slug)}` : null;
    case 'layanan':
      return slug ? `/layanan/${encodeURIComponent(slug)}` : null;
    default:
      if (SLUG_KINDS.has(item.kind) && slug) {
        return `/${item.kind}/${encodeURIComponent(slug)}`;
      }
      return null;
  }
}