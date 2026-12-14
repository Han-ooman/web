/**
 * Kartu tautan lintas fitur dari `content_links` (wire `related[]`).
 * Selaras mobile `ContentRelatedLink`.
 */

export interface ContentRelatedLink {
  kind: string;
  id: string;
  title: string;
  slug: string | null;
  coverUrl: string | null;
}

function str(v: unknown): string | null {
  return typeof v === 'string' && v.trim() ? v.trim() : null;
}

/** Satu item wire API; null jika kind/id/title tidak valid. */
export function parseContentRelatedLink(raw: unknown): ContentRelatedLink | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const kind = str(r.kind) ?? '';
  const id = str(r.id) ?? '';
  const title =
    str(r.title) ??
    str(r.name) ??
    '';
  if (!kind || !id || !title) return null;
  const slug = str(r.slug);
  const cover = str(r.cover_url) ?? str(r.coverUrl);
  return {
    kind,
    id,
    title,
    slug,
    coverUrl: cover,
  };
}

export function parseContentRelatedList(raw: unknown): ContentRelatedLink[] {
  if (!Array.isArray(raw)) return [];
  const out: ContentRelatedLink[] = [];
  for (const item of raw) {
    const parsed = parseContentRelatedLink(item);
    if (parsed) out.push(parsed);
  }
  return out;
}

/** Gabung beberapa sumber `related` tanpa duplikat kind:id. */
export function mergeContentRelatedLinks(
  ...lists: ContentRelatedLink[][]
): ContentRelatedLink[] {
  const seen = new Set<string>();
  const out: ContentRelatedLink[] = [];
  for (const list of lists) {
    for (const item of list) {
      const key = `${item.kind}:${item.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(item);
    }
  }
  return out;
}