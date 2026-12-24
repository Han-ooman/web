import { listEncyclopediaArticles } from "../application/use-cases/encyclopedia.use-case";

export interface EncyclopediaArticleListItem {
  slug: string;
  updated_at?: string | null;
}

/** Daftar artikel ensiklopedia published untuk sitemap / eksplorasi. */
export async function fetchEncyclopediaArticles(
  signal?: AbortSignal,
): Promise<EncyclopediaArticleListItem[]> {
  try {
    const items: EncyclopediaArticleListItem[] = [];
    let cursor: string | undefined;
    for (let page = 0; page < 40; page++) {
      const res = await listEncyclopediaArticles({ limit: 50, cursor, signal });
      for (const item of res.data?.items ?? []) {
        items.push({ slug: item.slug, updated_at: item.published_at });
      }
      const next = res.data?.meta?.next_cursor ?? null;
      if (!res.data?.meta?.has_more || !next) return items;
      cursor = next;
    }
    return items;
  } catch {
    return [];
  }
}
