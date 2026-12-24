/**
 * Deep link ke app SambasKu (custom scheme + deteksi mobile / in-app browser).
 * Universal Link dari WhatsApp sering gagal; CTA ini memakai `sambasku://app/...`.
 */

const MOBILE_RE = /iPhone|iPod|iPad|Android/i;
/** Browser dalam chat (WhatsApp, FB, IG, dll.) - Universal Link jarang jalan. */
const IN_APP_BROWSER_RE =
  /WhatsApp|FBAN|FBAV|Instagram|Line\/|MicroMessenger|Twitter|Telegram|Snapchat/i;

export function isMobileUserAgent(userAgent: string): boolean {
  return MOBILE_RE.test(userAgent);
}

export function isInAppBrowserUserAgent(userAgent: string): boolean {
  return IN_APP_BROWSER_RE.test(userAgent);
}

export function shouldShowOpenInAppBar(userAgent: string | undefined): boolean {
  if (!userAgent) return false;
  return isMobileUserAgent(userAgent);
}

/** Path native app (tanpa locale web), mis. `/words/Abad`. */
export function sambaskuAppDeepLink(appPath: string): string {
  const path = appPath.startsWith('/') ? appPath : `/${appPath}`;
  return `sambasku://app${path}`;
}

export type PublicWebDeepEntity =
  | 'words'
  | 'wisata'
  | 'kuliner'
  | 'usaha'
  | 'acara'
  | 'users';

/** Segment URL web → path rute app (selaras `public_web_link.dart`). */
export function sambaskuAppPathForPublicEntity(
  entity: PublicWebDeepEntity,
  slug: string,
): string {
  const id = encodeURIComponent(slug);
  switch (entity) {
    case 'wisata':
      return `/explore/place/${id}?entry=link`;
    case 'kuliner':
      return `/explore/cuisine/${id}`;
    case 'words':
      return `/words/${id}`;
    default:
      return `/${entity}/${id}`;
  }
}