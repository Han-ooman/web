import { useEffect } from 'react';
import { useLocation } from 'react-router';
import {
  ensureGtagLoaded,
  isGaEnabled,
  trackPageView,
} from '@/infrastructure/analytics/analytics';
import { sanitizeGaPageUrl } from '@/infrastructure/analytics/ga-page-sanitize';

/**
 * GA4 gtag: load sekali, pageview tiap navigasi SPA.
 * No-op di non-prod atau jika VITE_GA_MEASUREMENT_ID kosong.
 * Event interaksi lewat `trackEvent` di call site (bukan di sini).
 */
export function GoogleAnalytics() {
  const location = useLocation();
  const enabled = isGaEnabled();

  useEffect(() => {
    if (!enabled) return;
    ensureGtagLoaded();
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;

    // Token sekali pakai (reset password, undangan silsilah), kode OAuth,
    // dan email jangan pernah sampai ke GA4 lewat page_path/page_location.
    // `sanitizeGaPageUrl` buang fragment #token dan param sensitif.
    const { pagePath, pageLocation } = sanitizeGaPageUrl(window.location.href);

    // Token undangan ada di pathname (bukan query), jadi tidak bisa
    // dibersihkan lewat param stripping. Skip pageView di rute ini;
    // event bejelujorInviteOpen sudah menghitung pembukaan tautan.
    if (location.pathname.startsWith('/bejelujur/invite/')) return;

    trackPageView({
      pagePath,
      pageTitle: document.title,
      pageLocation,
    });
  }, [enabled, location.pathname, location.search]);

  return null;
}
