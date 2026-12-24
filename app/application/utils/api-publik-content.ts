/**
 * Konten halaman dokumentasi API publik (baca kamus).
 * Contoh curl memakai host produksi supaya bisa disalin apa adanya.
 */

export const API_PUBLIK_BASE = 'https://api.sambasku.com/api/v1';

export const API_PUBLIK_DOCS_URL = 'https://api.sambasku.com/docs';

export const API_PUBLIK_OPENAPI_URL = 'https://api.sambasku.com/openapi.json';

/** Subset empat GET baca kamus, dilayani situs ini. */
export const API_PUBLIK_OPENAPI_PUBLIC_URL = '/openapi-public.json';

export const API_PUBLIK_INTRO = [
  'API publik SambasKu untuk membaca kamus Melayu Sambas. Tanpa login. Respons memakai envelope JSON standar: success, data, dan meta (pagination bila ada).',
  'Batas: 100 permintaan per menit per IP. Saat terlampaui, respons 429 dengan header Retry-After (detik). Hanya kata berstatus published. Draf dan kata belum tayang tidak tersedia di endpoint ini.',
  'CORS: permintaan baca dari origin mana pun diizinkan (Access-Control-Allow-Origin). Permintaan ber-credentials (cookie/Authorization) hanya dari origin yang diizinkan situs dan konsol.',
];

export const API_PUBLIK_ATTRIBUTION =
  'Konten kata (lemma, makna, terjemahan, contoh) bebas dikutip dengan tautan ke halaman katanya di https://sambasku.com. Cantumkan sumber bila data dipakai ulang di produk atau dataset.';

export const API_PUBLIK_OUT_OF_SCOPE =
  'Endpoint lain (kata hari ini, feed terbaru, admin) tidak dibahas di halaman ini. Fokus halaman: baca kamus untuk aplikasi, agen, dan peneliti. Dump korpus terverifikasi untuk agen: https://sambasku.com/llms-full.txt';
