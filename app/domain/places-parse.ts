import {
  mergeContentRelatedLinks,
  parseContentRelatedList,
  type ContentRelatedLink,
} from './content-related-link.ts';

export interface PlaceImage {
  url: string;
  isMain: boolean;
  attribution?: {
    name: string;
    provider?: string;
    url?: string;
    license?: string;
    license_url?: string;
  };
}

export interface PlaceSource {
  name: string;
  address: string;
  license?: string;
  licenseUrl?: string;
}

export interface PlaceRelated {
  kind: string;
  slug: string;
  name: string | null;
  category: string | null;
  type: string | null;
  coverUrl: string | null;
}

export type PlaceCategory = string;
export type PlaceType =
  | 'sejarah'
  | 'alam'
  | 'religi'
  | 'tirta'
  | 'agro'
  | 'bahari'
  | 'budaya';

export interface Place {
  id: string;
  slug: string;
  name: string;
  category: PlaceCategory;
  type: PlaceType | null;
  lat: number | null;
  lng: number | null;
  mapsUrl: string | null;
  shortDescription: string;
  images: PlaceImage[];
  imageCount: number;
  hours?: string;
  contact?: string;
  related: PlaceRelated[];
  /** Tautan lintas fitur dari `content_links` (+ kartu geo di `related` wire). */
  contentRelated: ContentRelatedLink[];
  sources: PlaceSource[];
  /** ISO 8601 (wire API: unix detik). Kosong bila API tidak mengirim. */
  updatedAt?: string | null;
}

export interface ApiImage {
  url: string;
  is_main?: boolean;
  attribution?: {
    name?: string;
    provider?: string;
    url?: string | null;
    license?: string | null;
    license_url?: string | null;
  } | null;
}

export interface ApiPlace {
  id: string;
  slug: string;
  name: string;
  category: string;
  type: PlaceType | null;
  lat: number | null;
  lng: number | null;
  maps_url?: string | null;
  short_description: string;
  hours?: string | null;
  contact?: string | null;
  image_count?: number;
  images?: ApiImage[];
  content_related?: unknown;
  related?: Array<{
    kind: string;
    id?: string;
    slug?: string;
    name?: string | null;
    title?: string | null;
    category?: string | null;
    type?: string | null;
    cover_url?: string | null;
  }>;
  sources?: Array<{
    name: string;
    address: string;
    license?: string | null;
    license_url?: string | null;
  }>;
  /** Unix detik (place.controller `serializePlace`). */
  updated_at?: number | string | null;
}

/**
 * `updated_at` tempat dikirim API sebagai unix detik; ISO tetap diterima.
 * Nilai rusak -> null supaya `lastmod` sitemap tidak bohong.
 */
export function placeUpdatedAtIso(raw: number | string | null | undefined): string | null {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw <= 0) return null;
    return new Date(raw * 1000).toISOString();
  }
  if (typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}/.test(raw)) return raw;
  return null;
}

export function mapPlace(row: ApiPlace): Place {
  const images = (row.images ?? []).map((img) => ({
    url: img.url,
    isMain: img.is_main === true,
    attribution: img.attribution?.name
      ? {
          name: img.attribution.name,
          provider: img.attribution.provider,
          url: img.attribution.url ?? undefined,
          license: img.attribution.license ?? undefined,
          license_url: img.attribution.license_url ?? undefined,
        }
      : undefined,
  }));
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    type: row.type,
    lat: row.lat,
    lng: row.lng,
    mapsUrl: row.maps_url ?? null,
    shortDescription: row.short_description ?? '',
    images,
    imageCount: row.image_count ?? images.length,
    hours: row.hours ?? undefined,
    contact: row.contact ?? undefined,
    related: (row.related ?? [])
      .filter((r) => r.kind === 'place' && r.slug)
      .map((r) => ({
        kind: r.kind,
        slug: r.slug!,
        name: r.name ?? r.title ?? null,
        category: r.category ?? null,
        type: r.type ?? null,
        coverUrl: r.cover_url ?? null,
      })),
    contentRelated: mergeContentRelatedLinks(
      parseContentRelatedList(row.related),
      parseContentRelatedList(row.content_related),
    ),
    sources: (row.sources ?? []).map((s) => ({
      name: s.name,
      address: s.address,
      license: s.license ?? undefined,
      licenseUrl: s.license_url ?? undefined,
    })),
    updatedAt: placeUpdatedAtIso(row.updated_at),
  };
}

export function placeCover(p: Place): PlaceImage | null {
  return p.images.find((i) => i.isMain) ?? p.images[0] ?? null;
}

/** Cover fallback UI saat tempat belum punya foto (web#132). */
export const PLACE_COVER_PLACEHOLDER =
  'https://cdn.jsdelivr.net/gh/sambasku/images@main/assets/places/placeholder.webp';

export const placeTypeLabels: Record<PlaceType, string> = {
  sejarah: 'Sejarah',
  alam: 'Alam',
  religi: 'Religi',
  tirta: 'Tirta',
  agro: 'Agro',
  bahari: 'Bahari',
  budaya: 'Budaya',
};

/** Label kategori saja (badge detail). Bukan type - supaya tidak dobel dengan placeTypeLabels. */
export const placeCategoryLabel = (category: string): string =>
  category === 'kuliner' ? 'Kuliner' : category === 'budaya' ? 'Budaya' : 'Wisata';

/**
 * Label type untuk badge detail kedua, atau null bila tidak perlu ditampilkan.
 * Kuliner tidak punya type chip; label yang sama dengan kategori (mis. budaya|budaya) dihilangkan.
 */
export const placeDetailTypeBadgeLabel = (
  category: string,
  type: PlaceType | null,
): string | null => {
  if (category === 'kuliner' || type === null) return null;
  const typeLabel = placeTypeLabels[type];
  if (!typeLabel) return null;
  if (typeLabel === placeCategoryLabel(category)) return null;
  return typeLabel;
};

/** Label singkat untuk list/kartu: type wisata, atau kategori. */
export const placeLabel = (p: { category: string; type: PlaceType | null }): string =>
  p.category === 'kuliner'
    ? 'Kuliner'
    : p.type !== null
      ? (placeTypeLabels[p.type] ?? 'Wisata')
      : 'Wisata';
