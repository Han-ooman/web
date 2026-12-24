import type { Resource } from 'i18next';
import id from './locales/id.json';

/**
 * Sementara: `id-SBS` memakai katalog `id` sama hingga `locales/id-SBS.json`
 * 1:1 lengkap. Balik: import idSbs dan `'id-SBS': { translation: idSbs }`.
 */
export const i18nResources = {
  id: { translation: id },
  'id-SBS': { translation: id },
} satisfies Resource;

export const I18N_DEFAULT_NS = 'translation' as const;