/**
 * `alternateName` schema.org tanpa duplikat: nilai kosong, nilai yang sama
 * dengan `name`, dan pengulangan (mis. `env.appName` = "SambasKu") dibuang.
 * Pembanding case-insensitive setelah trim; ejaan pertama yang menang.
 */
export function uniqueAlternateNames(
  name: string,
  candidates: readonly (string | null | undefined)[],
): string[] {
  const seen = new Set([name.trim().toLowerCase()]);
  const out: string[] = [];
  for (const raw of candidates) {
    const value = raw?.trim();
    if (!value) continue;
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(value);
  }
  return out;
}
