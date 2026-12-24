import { redirect, type LoaderFunctionArgs } from 'react-router';
import {
  DEFAULT_LOCALE,
  isAppLocale,
  localePath,
  stripLocalePrefix,
} from '@/application/i18n/locales';
import { env } from '@/infrastructure/config/env';

/**
 * Path lama berbahasa Inggris `/encyclopedia` → `/ensiklopedia` (dengan locale).
 * Cover: tanpa locale, `/:locale/encyclopedia`, `.../usulan`, dan `.../:slug`.
 */
export async function loader({ request, params }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const { path, locale: strippedLocale } = stripLocalePrefix(url.pathname);
  const locale =
    (params.locale && isAppLocale(params.locale) ? params.locale : null) ??
    strippedLocale ??
    DEFAULT_LOCALE;

  const match = path.match(/^\/encyclopedia(?:\/(usulan)|\/([^/]+))?$/);
  const usulan = match?.[1] === 'usulan';
  const slug = match?.[2];

  let targetPath = '/ensiklopedia';
  if (usulan) {
    targetPath = '/ensiklopedia/usulan';
  } else if (slug) {
    targetPath = `/ensiklopedia/${encodeURIComponent(slug)}`;
  }

  throw redirect(
    localePath(locale, targetPath, url.search),
    env.isProd ? 301 : 302,
  );
}

export default function EncyclopediaRedirect() {
  return null;
}
