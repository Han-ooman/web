import { env } from "@/infrastructure/config/env";
import { createGtag } from "./gtag-stub";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Nama event kanonik web - selaras docs/mobile/mobile-base-stack.md
 * Section 15 untuk event yang fiturnya ada di web. snake_case, tanpa PII.
 */
export const AnalyticsEvents = {
  pageView: "page_view",
  searchSubmit: "search_submit",
  /** Tukar arah cari di bawah kolom pencarian. */
  searchDirectionSwap: "search_direction_swap",
  wotdTap: "wotd_tap",
  wordOpen: "word_open",
  audioPlay: "audio_play",
  contributeStart: "contribute_start",
  contributeSubmit: "contribute_submit",
  contributeSuccess: "contribute_success",
  contributeFail: "contribute_fail",
  /** Klik CTA "kirim banyak kata" di halaman /kontribusi. */
  contributeMassalCta: "contribute_massal_cta",
  letterBrowse: "letter_browse",
  themeChange: "theme_change",
  localeChange: "locale_change",
  discussionView: "discussion_view",

  /** Detail dibuka - selaras mobile AnalyticsEvents. */
  poiOpen: "poi_open",
  cuisineOpen: "cuisine_open",
  usahaOpen: "usaha_open",
  eventOpen: "event_open",

  /** Daftar usulan milik user (web: wisata + acara; usaha/kuliner belum punya halaman). */
  usulanWisataOpen: "usulan_wisata_open",
  usulanAcaraOpen: "usulan_acara_open",

  /** Form kontribusi dibuka / dikirim. */
  wisataContributeOpen: "wisata_contribute_open",
  usahaContributeOpen: "usaha_contribute_open",
  acaraContributeOpen: "acara_contribute_open",
  wisataContributeSubmit: "wisata_contribute_submit",
  usahaContributeSubmit: "usaha_contribute_submit",
  acaraContributeSubmit: "acara_contribute_submit",

  /** Ensiklopedia / layanan / profil / silsilah publik (web). */
  encyclopediaOpen: "encyclopedia_open",
  encyclopediaListOpen: "encyclopedia_list_open",
  encyclopediaContributeOpen: "encyclopedia_contribute_open",
  encyclopediaContributeSubmit: "encyclopedia_contribute_submit",
  layananOpen: "layanan_open",
  layananListOpen: "layanan_list_open",
  layananContributeOpen: "layanan_contribute_open",
  layananContributeSubmit: "layanan_contribute_submit",
  userProfileOpen: "user_profile_open",
  bejelujorPublicOpen: "bejelujor_public_open",
  /** Landing undangan silsilah (deeplink share). */
  bejelujorInviteOpen: "bejelujor_invite_open",
  /** Playground Scalar di /api-publik selesai dimuat di klien. */
  apiPublikPlaygroundOpen: "api_publik_playground_open",

  /** Tap kartu Terkait lintas fitur - selaras mobile. */
  contentRelatedOpen: "content_related_open",
} as const;

export type AnalyticsEventName =
  (typeof AnalyticsEvents)[keyof typeof AnalyticsEvents];

export type AnalyticsParams = Record<
  string,
  string | number | boolean | undefined
>;

const GA_SCRIPT_ID = "ga4-gtag";

function measurementId(): string {
  return env.gaMeasurementId.trim();
}

/** Prod + Measurement ID. Non-prod selalu no-op (kecuali uji manual di prod). */
export function isGaEnabled(): boolean {
  return env.isProd && measurementId() !== "";
}

/** `?ga_debug=1` di prod mengaktifkan DebugView GA4. */
export function isGaDebugMode(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return new URLSearchParams(window.location.search).get("ga_debug") === "1";
  } catch {
    return false;
  }
}

function withDebug(params?: AnalyticsParams): AnalyticsParams | undefined {
  if (!isGaDebugMode()) return params;
  return { ...params, debug_mode: true };
}

let gtagScriptScheduled = false;

/** Stub dulu supaya page_view masuk dataLayer. File gtag.js menyusul setelah load + idle. */
function scheduleGtagScript(id: string): void {
  if (gtagScriptScheduled || document.getElementById(GA_SCRIPT_ID)) return;
  gtagScriptScheduled = true;

  const inject = () => {
    if (document.getElementById(GA_SCRIPT_ID)) return;
    const script = document.createElement("script");
    script.id = GA_SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
  };

  const idle = () => {
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(inject, { timeout: 2000 });
    } else {
      window.setTimeout(inject, 200);
    }
  };

  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle, { once: true });
}

/**
 * Pastikan stub dataLayer + gtag ada (idempotent).
 * Script gtag.js ditunda sampai halaman selesai dimuat, lalu idle.
 * Dipanggil dari GoogleAnalytics mount dan sebelum event bila perlu.
 */
export function ensureGtagLoaded(): void {
  if (!isGaEnabled() || typeof window === "undefined") return;

  const id = measurementId();
  window.dataLayer = window.dataLayer ?? [];
  if (typeof window.gtag !== "function") {
    window.gtag = createGtag(window.dataLayer);
    window.gtag("js", new Date());
  }

  window.gtag("config", id, {
    send_page_view: false,
    ...(isGaDebugMode() ? { debug_mode: true } : {}),
  });

  scheduleGtagScript(id);
}

export function trackPageView(opts: {
  pagePath: string;
  pageTitle?: string;
  pageLocation?: string;
}): void {
  if (!isGaEnabled() || typeof window === "undefined") return;
  if (typeof window.gtag !== "function") return;

  window.gtag(
    "event",
    AnalyticsEvents.pageView,
    withDebug({
      page_path: opts.pagePath,
      page_title: opts.pageTitle ?? document.title,
      page_location: opts.pageLocation ?? window.location.href,
    }),
  );
}

/**
 * Kirim event kustom. No-op di non-prod / tanpa Measurement ID.
 * Jangan kirim email, nomor HP, atau isi form mentah di params.
 */
export function trackEvent(
  name: AnalyticsEventName | string,
  params?: AnalyticsParams,
): void {
  if (!isGaEnabled() || typeof window === "undefined") return;
  if (typeof window.gtag !== "function") {
    ensureGtagLoaded();
  }
  if (typeof window.gtag !== "function") return;

  const payload = withDebug(params);
  if (payload) {
    window.gtag("event", name, payload);
  } else {
    window.gtag("event", name);
  }
}
