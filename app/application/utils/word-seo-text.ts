import type { WordDetail } from '../../domain/entities/word.entity';

/** Definisi placeholder seperti "-" atau "..." tidak punya huruf/angka. */
export function hasMeaningfulText(
  text: string | null | undefined,
): text is string {
  return !!text && /[\p{L}\p{N}]/u.test(text);
}

export function endSentence(text: string): string {
  return /[.!?…]$/.test(text) ? text : `${text}.`;
}

/** Terjemahan Indonesia unik dari semua makna (maks `max`), urut kemunculan. */
export function indonesianTranslations(
  word: Pick<WordDetail, 'meanings'>,
  max = 3,
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const meaning of word.meanings) {
    for (const tr of meaning.translations ?? []) {
      const text = tr.translation_text.trim();
      const key = text.toLowerCase();
      if (!hasMeaningfulText(text) || seen.has(key)) continue;
      seen.add(key);
      out.push(text);
      if (out.length >= max) return out;
    }
  }
  return out;
}

/**
 * Definisi untuk meta description kata. Definisi kosong/placeholder ("-")
 * diganti terjemahan supaya Google tidak mengambil teks lain di halaman
 * (mis. banner "Buka di aplikasi") sebagai snippet.
 */
export function pickWordSeoDefinition(
  rawDefinition: string | null | undefined,
  translations: string[],
  fallback: string,
): { definition: string; showTranslation: boolean } {
  const definition = rawDefinition?.trim();
  if (hasMeaningfulText(definition)) {
    return { definition, showTranslation: translations.length > 0 };
  }
  if (translations.length > 0) {
    return { definition: translations.join(', '), showTranslation: false };
  }
  return { definition: fallback, showTranslation: false };
}
