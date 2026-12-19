/**
 * Bersihkan URL halaman sebelum dikirim ke GA4 sebagai page_path/page_location.
 * Buang fragment (`#token=...` - pentest W-07: token reset password sengaja
 * dipindah ke hash supaya tidak masuk log server, jangan bocor lewat
 * analytics) dan query param sensitif (token sekali pakai, kode OAuth,
 * state, email). Tanpa akses DOM dan tanpa import lain supaya bisa diuji
 * `node --test` seperti gtag-stub.
 */
const SENSITIVE_QUERY_KEYS: readonly string[] = ['token', 'code', 'state', 'email'];

export function sanitizeGaPageUrl(href: string): {
  pagePath: string;
  pageLocation: string;
} {
  let raw: URL;
  try {
    raw = new URL(href);
  } catch {
    const noHash = href.split('#')[0]!;
    return { pagePath: noHash, pageLocation: noHash };
  }
  const params = new URLSearchParams(raw.search);
  for (const key of SENSITIVE_QUERY_KEYS) params.delete(key);
  const qs = params.toString();
  const suffix = qs ? `?${qs}` : '';
  return {
    pagePath: `${raw.pathname}${suffix}`,
    pageLocation: `${raw.origin}${raw.pathname}${suffix}`,
  };
}
