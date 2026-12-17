import { env } from "../../infrastructure/config/env.ts";
import {
  DEFAULT_LOCALE,
  type AppLocale,
  isAppLocale,
  localePath,
} from "../i18n/locales.ts";

/**
 * SEO detail layanan publik. Modul pure (tanpa i18next) supaya `node --test`
 * bisa menjalankannya. Telepon ikut schema: nomor itu isi halaman, bukan PII akun.
 */

export interface LayananSeoInput {
  slug: string;
  name: string;
  note: string | null;
  addressText: string | null;
  regionName: string | null;
  logoUrl: string | null;
  phones: readonly { phone: string }[];
}

export interface LayananSeoLabels {
  homeCrumb: string;
  listHeading: string;
  /** Dipakai bila catatan, alamat, dan wilayah kosong. */
  descriptionFallback: string;
}

const SEO_DESCRIPTION_MAX = 158;

function resolveLocale(locale?: string): AppLocale {
  return isAppLocale(locale) ? locale : DEFAULT_LOCALE;
}

function truncateSeo(text: string, max = SEO_DESCRIPTION_MAX): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

/** Deskripsi unik per slug. Catatan menang, lalu alamat dan wilayah. */
export function buildLayananDescription(
  item: Pick<LayananSeoInput, "note" | "addressText" | "regionName">,
  fallback: string,
): string {
  const parts = [item.note, item.addressText, item.regionName]
    .map((part) => part?.trim() ?? "")
    .filter((part) => part !== "");
  return truncateSeo(parts.length > 0 ? parts.join(" ") : fallback);
}

/**
 * JSON-LD detail: `GovernmentService` + `BreadcrumbList`.
 * Nomor publik masuk `telephone` / `contactPoint`.
 */
export function buildLayananJsonLd(
  item: LayananSeoInput,
  labels: LayananSeoLabels,
  localeInput?: string,
) {
  const locale = resolveLocale(localeInput);
  const url = `${env.appUrl}${localePath(locale, `/layanan/${encodeURIComponent(item.slug)}`)}`;
  const listUrl = `${env.appUrl}${localePath(locale, "/layanan")}`;
  const homeUrl = `${env.appUrl}${localePath(locale, "/")}`;
  const phones = item.phones
    .map((phone) => phone.phone.trim())
    .filter((phone) => phone !== "");
  const description = buildLayananDescription(item, labels.descriptionFallback);

  const service: Record<string, unknown> = {
    "@type": "GovernmentService",
    "@id": `${url}#service`,
    name: item.name,
    serviceType: labels.listHeading,
    description,
    url,
    inLanguage: locale,
    areaServed: item.regionName?.trim() || "Kabupaten Sambas",
    ...(item.logoUrl ? { image: item.logoUrl } : {}),
    ...(item.addressText
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: item.addressText,
            addressLocality: item.regionName?.trim() || "Kabupaten Sambas",
            addressRegion: "Kalimantan Barat",
            addressCountry: "ID",
          },
        }
      : {}),
    ...(phones[0] ? { telephone: phones[0] } : {}),
    ...(phones.length > 1
      ? {
          contactPoint: phones.slice(1).map((telephone) => ({
            "@type": "ContactPoint",
            telephone,
            contactType: "customer service",
            areaServed: "ID",
          })),
        }
      : {}),
  };

  const breadcrumb = {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: labels.homeCrumb, item: homeUrl },
      { "@type": "ListItem", position: 2, name: labels.listHeading, item: listUrl },
      { "@type": "ListItem", position: 3, name: item.name, item: url },
    ],
  };

  return {
    "@context": "https://schema.org",
    "@graph": [service, breadcrumb],
  };
}
