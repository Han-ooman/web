import type { Place } from "@/domain/places";
import type { WordDetail, WordSummary } from "@/domain/entities/word.entity";
import { pickSafePrimaryImageUrl } from "@/domain/image-content-warnings";
import { env } from "@/infrastructure/config/env";
import { getFixedT } from "@/application/i18n/i18n-instance";
import { uniqueAlternateNames } from "@/application/utils/alternate-names";
import {
  endSentence,
  indonesianTranslations,
  pickWordSeoDefinition,
} from "./word-seo-text.ts";
import {
  DEFAULT_LOCALE,
  type AppLocale,
  getLocaleConfig,
  isAppLocale,
  localePath,
  seoLocales,
} from "@/application/i18n/locales";
import {
  lemmaAltFromLocalizedPath,
  resolveOgImageSize,
  wordOgCardUrl,
} from "./og-image-meta.ts";

export interface SeoMetaProps {
  title: string;
  description: string;
  /** Path sudah ber-prefix locale, mis. `/id/words/somet` */
  path?: string;
  image?: string;
  /**
   * Alt `og:image` / `twitter:image:alt`.
   * Kosong: lemma bila path halaman kata, selain itu judul halaman.
   */
  imageAlt?: string;
  /**
   * Ukuran piksel yang pasti. Kalau kosong, kartu `/og/words/` diumumkan
   * 1200x630 dan fallback logo 512x512. Foto yang hanya di-resize lebarnya
   * tidak dapat angka tinggi - unfurler mengukur sendiri daripada salah crop.
   */
  imageWidth?: number;
  imageHeight?: number;
  type?: "website" | "article";
  locale?: AppLocale | string;
  /**
   * Meta keywords - sinyal kecil (Google mengabaikan sejak 2009, Bing masih
   * membaca). Gratis untuk query exact-match; kosong = tag tidak dipancarkan.
   */
  keywords?: string;
  /**
   * Halaman hasil pencarian/thin-content: noindex di SEMUA environment
   * (panduan search engine untuk search results page).
   */
  noindexAlways?: boolean;
}

function resolveLocale(locale?: string): AppLocale {
  return isAppLocale(locale) ? locale : DEFAULT_LOCALE;
}

/** Path tanpa query, untuk pasangan hreflang. */
function pathWithoutQuery(path: string): string {
  return path.split("?")[0] || "/";
}

/**
 * Dari path ber-locale `/id/words/x` → path relatif tanpa locale `/words/x`.
 */
function barePathFromLocalized(path: string): string {
  const clean = pathWithoutQuery(path);
  const { path: bare } = (() => {
    const segments = clean.split("/").filter(Boolean);
    if (segments[0] && isAppLocale(segments[0])) {
      const rest = segments.slice(1);
      return { path: rest.length ? `/${rest.join("/")}` : "/" };
    }
    return { path: clean.startsWith("/") ? clean : `/${clean}` };
  })();
  return bare;
}

export function buildHreflangLinks(localizedPath: string) {
  if (!env.isProd) return [];
  const bare = barePathFromLocalized(localizedPath);
  const links: Array<{
    tagName: "link";
    rel: string;
    hrefLang: string;
    href: string;
  }> = seoLocales().map((l) => ({
    tagName: "link" as const,
    rel: "alternate",
    hrefLang: l.code,
    href: `${env.appUrl}${localePath(l.code, bare)}`,
  }));
  links.push({
    tagName: "link",
    rel: "alternate",
    hrefLang: "x-default",
    href: `${env.appUrl}${localePath(DEFAULT_LOCALE, bare)}`,
  });
  return links;
}

export function buildMetaTags({
  title,
  description,
  path = "",
  image,
  imageAlt,
  imageWidth,
  imageHeight,
  type = "website",
  locale: localeInput,
  keywords,
  noindexAlways = false,
}: SeoMetaProps) {
  const locale = resolveLocale(localeInput);
  const localeCfg = getLocaleConfig(locale);
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${env.appUrl}${normalizedPath}`;
  const canonical = `${env.appUrl}${pathWithoutQuery(normalizedPath) || "/"}`;
  const siteName = env.appName;
  const fullTitle = title.includes(siteName) ? title : `${title} | ${siteName}`;
  const finalImage = image ?? `${env.appUrl}/logo.png`;
  const imageAltText =
    imageAlt?.trim() || lemmaAltFromLocalizedPath(normalizedPath) || fullTitle;
  const ogSize = resolveOgImageSize(image, finalImage, imageWidth, imageHeight);
  const noindex = noindexAlways || !env.isProd;
  const twitterCard = image ? "summary_large_image" : "summary";

  const ogAlternates = seoLocales()
    .filter((l) => l.code !== locale)
    .map((l) => ({
      property: "og:locale:alternate" as const,
      content: l.ogLocale,
    }));

  return [
    { title: fullTitle },
    { name: "description", content: description },
    ...(keywords ? [{ name: "keywords", content: keywords }] : []),
    ...(noindex
      ? [
          {
            name: "robots",
            // Produksi: halaman tipis (search, kata belum diverifikasi) tidak
            // diindeks tapi tautannya tetap diikuti. Non-produksi: tutup total.
            content: env.isProd ? "noindex, follow" : "noindex, nofollow",
          },
        ]
      : [
          { tagName: "link" as const, rel: "canonical", href: canonical },
          ...buildHreflangLinks(normalizedPath),
        ]),
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:site_name", content: siteName },
    { property: "og:locale", content: localeCfg.ogLocale },
    ...ogAlternates,
    { property: "og:type", content: type },
    { property: "og:image", content: finalImage },
    ...(ogSize
      ? [
          { property: "og:image:width", content: String(ogSize.width) },
          { property: "og:image:height", content: String(ogSize.height) },
        ]
      : []),
    { property: "og:image:alt", content: imageAltText },
    { name: "twitter:card", content: twitterCard },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: finalImage },
    { name: "twitter:image:alt", content: imageAltText },
  ];
}

const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.iamutaki.sambasku";
const GITHUB_URL = "https://github.com/sambasku";

/** Hub yang ingin muncul sebagai sitelinks brand, bukan halaman lemma. */
/**
 * Hub utama untuk sitelinks Google. Urutan = prioritas: lima menu utama
 * (Ruang Diskusi, Eksplorasi, Kamus, FAQ, API publik) dulu, baru hub konten.
 * Dipakai header, footer, kartu beranda, dan JSON-LD SiteNavigationElement
 * supaya sinyal navigasinya konsisten.
 */
export const HOME_NAV_HUBS: ReadonlyArray<{ bare: string; labelKey: string }> = [
  { bare: "/ruang-diskusi", labelKey: "explore_cardDiskusi" },
  { bare: "/eksplorasi", labelKey: "explore_heading" },
  { bare: "/words", labelKey: "explore_cardWords" },
  { bare: "/faq", labelKey: "nav_faq" },
  { bare: "/api-publik", labelKey: "nav_apiPublik" },
  { bare: "/wisata", labelKey: "explore_cardWisata" },
  { bare: "/kuliner", labelKey: "explore_cardKuliner" },
];

export function buildHomeJsonLd(localeInput?: string) {
  const locale = resolveLocale(localeInput);
  const t = getFixedT(locale);
  // Brand sitelinks: selalu arahkan navigasi utama ke locale default (/id),
  // meskipun halaman yang dirender adalah /id-SBS. Mengurangi kanibal
  // homepage dialect untuk query "sambasku".
  const navLocale = DEFAULT_LOCALE;
  const homeUrl = `${env.appUrl}${localePath(locale, "/")}`;
  const defaultHomeUrl = `${env.appUrl}${localePath(DEFAULT_LOCALE, "/")}`;
  const websiteId = `${homeUrl}#website`;
  const organizationId = `${env.appUrl}/#organization`;
  const navId = `${defaultHomeUrl}#main-nav`;

  const navigation = {
    "@type": "ItemList" as const,
    "@id": navId,
    name: t("nav_menu"),
    numberOfItems: HOME_NAV_HUBS.length,
    itemListElement: HOME_NAV_HUBS.map((hub, index) => ({
      "@type": "SiteNavigationElement" as const,
      position: index + 1,
      name: t(hub.labelKey),
      url: `${env.appUrl}${localePath(navLocale, hub.bare)}`,
    })),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: t("seo_websiteName"),
        alternateName: uniqueAlternateNames(t("seo_websiteName"), [
          "SambasKu",
          env.appName,
          t("seo_websiteAlternateName"),
        ]),
        url: locale === DEFAULT_LOCALE ? defaultHomeUrl : homeUrl,
        description: t("seo_homeDescription"),
        inLanguage: locale,
        publisher: { "@id": organizationId },
        hasPart: { "@id": navId },
        // Tanpa SearchAction: /search selalu noindex (thin content), jadi
        // menunjuknya dari beranda hanya memberi sinyal ke URL yang tidak
        // boleh diindeks.
      },
      {
        "@type": "Organization",
        "@id": organizationId,
        name: "SambasKu",
        legalName: env.appName,
        url: env.appUrl,
        foundingDate: "2019",
        logo: {
          "@type": "ImageObject",
          url: `${env.appUrl}/favicon-192.png`,
        },
        sameAs: [PLAY_STORE_URL, GITHUB_URL],
      },
      navigation,
    ],
  };
}

const SEO_DESCRIPTION_MAX = 158;

function truncateSeo(text: string, max = SEO_DESCRIPTION_MAX): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  const base = (lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trimEnd();
  return `${base}…`;
}

export function buildWordSeoCopy(
  word: WordDetail,
  localeInput?: string,
): { title: string; description: string } {
  const locale = resolveLocale(localeInput);
  const t = getFixedT(locale);
  const lemma = word.lemma;
  const rawDefinition = word.meanings[0]?.definition?.trim();
  const translations = indonesianTranslations(word);
  const translation = translations.join(", ");

  const title = t("word_seoTitleTemplate", { lemma });

  const { definition, showTranslation } = pickWordSeoDefinition(
    rawDefinition,
    translations,
    t("word_seoDescFallbackDefinition"),
  );

  const parts = [
    endSentence(t("word_seoDescDefinition", { lemma, definition })),
    showTranslation ? t("word_seoDescTranslation", { translation }) : null,
    t("word_seoDescSuffix"),
  ].filter(Boolean);

  return {
    title,
    description: truncateSeo(parts.join(" ")),
  };
}

export function buildFaqJsonLd(localeInput?: string) {
  const locale = resolveLocale(localeInput);
  const t = getFixedT(locale);
  const items = t("faq_items", { returnObjects: true }) as Array<{
    question: string;
    answer: string;
  }>;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    name: t("faq_jsonLdName"),
    url: `${env.appUrl}${localePath(locale, "/faq")}`,
    inLanguage: locale,
    mainEntity: (Array.isArray(items) ? items : []).map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

/**
 * FAQPage khusus Ruang Diskusi - menangkap query intent
 * "tanya terjemahan X bahasa sambas" / "cara bilang X bahasa Sambas"
 * dan mengarahkannya ke halaman Ruang Diskusi.
 */
export function buildDiscussionFaqJsonLd(localeInput?: string) {
  const locale = resolveLocale(localeInput);
  const t = getFixedT(locale);
  const discussUrl = `${env.appUrl}${localePath(locale, "/ruang-diskusi")}`;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${discussUrl}#faq`,
    url: discussUrl,
    inLanguage: locale,
    mainEntity: [
      {
        "@type": "Question",
        name: t("diskusi_faqQ1"),
        acceptedAnswer: { "@type": "Answer", text: t("diskusi_faqA1") },
      },
      {
        "@type": "Question",
        name: t("diskusi_faqQ2"),
        acceptedAnswer: { "@type": "Answer", text: t("diskusi_faqA2") },
      },
    ],
  };
}

/**
 * JSON-LD halaman huruf `/{locale}/huruf/:letter`: CollectionPage (dengan
 * ItemList dari halaman aktif) + BreadcrumbList, sejalan pola buildWordJsonLd.
 */
export function buildLetterJsonLd(
  letter: string,
  words: WordSummary[],
  localeInput?: string,
) {
  const locale = resolveLocale(localeInput);
  const t = getFixedT(locale);
  const letterUrl = `${env.appUrl}${localePath(locale, `/huruf/${letter}`)}`;
  const wordsIndexUrl = `${env.appUrl}${localePath(locale, "/words")}`;
  const homeUrl = `${env.appUrl}${localePath(locale, "/")}`;

  const collection = {
    "@type": "CollectionPage",
    "@id": `${letterUrl}#collection`,
    name: t("letter_heading", { letter: letter.toUpperCase() }),
    url: letterUrl,
    isPartOf: { "@id": `${homeUrl}#website` },
    inLanguage: locale,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: words.map((word, i) => {
        const sense = word.sense?.trim();
        const name = sense ? `${word.lemma} - ${sense}` : word.lemma;
        return {
          "@type": "ListItem",
          position: i + 1,
          name,
          ...(sense ? { description: sense } : {}),
          url: `${env.appUrl}${localePath(locale, `/words/${encodeURIComponent(word.lemma)}`)}`,
        };
      }),
    },
  };

  const breadcrumb = {
    "@type": "BreadcrumbList",
    "@id": `${letterUrl}#breadcrumb`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: t("word_homeCrumb"),
        item: homeUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: t("word_wordsCrumb"),
        item: wordsIndexUrl,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: t("letter_heading", { letter: letter.toUpperCase() }),
        item: letterUrl,
      },
    ],
  };

  return {
    "@context": "https://schema.org",
    "@graph": [collection, breadcrumb],
  };
}

export function buildWordJsonLd(word: WordDetail, localeInput?: string) {
  const locale = resolveLocale(localeInput);
  const t = getFixedT(locale);
  const { description } = buildWordSeoCopy(word, locale);
  const translation = indonesianTranslations(word, 1)[0] ?? null;
  // Foto kata diutamakan; tanpa foto = kartu OG supaya Google Images punya
  // gambar yang terikat DefinedTerm (og:image meta saja tidak cukup).
  const primaryImage =
    pickSafePrimaryImageUrl(word.images) ??
    wordOgCardUrl(env.appUrl, word.lemma);
  const wordUrl = `${env.appUrl}${localePath(locale, `/words/${encodeURIComponent(word.lemma)}`)}`;
  const wordsIndexUrl = `${env.appUrl}${localePath(locale, "/words")}`;
  const homeUrl = `${env.appUrl}${localePath(locale, "/")}`;

  const definedTerm = {
    "@type": "DefinedTerm",
    "@id": `${wordUrl}#term`,
    name: word.lemma,
    alternateName: translation
      ? [t("word_alternateNameSuffix", { lemma: word.lemma }), translation]
      : [t("word_alternateNameSuffix", { lemma: word.lemma })],
    termCode: word.id,
    description,
    url: wordUrl,
    inLanguage: locale,
    image: primaryImage,
    inDefinedTermSet: {
      "@type": "DefinedTermSet",
      name: t("seo_websiteName"),
      alternateName: [env.appName, t("seo_websiteAlternateName")],
      url: homeUrl,
      inLanguage: locale,
    },
  };

  const breadcrumb = {
    "@type": "BreadcrumbList",
    "@id": `${wordUrl}#breadcrumb`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: t("word_homeCrumb"),
        item: homeUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: t("word_wordsCrumb"),
        item: wordsIndexUrl,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: word.lemma,
        item: wordUrl,
      },
    ],
  };

  return {
    "@context": "https://schema.org",
    "@graph": [definedTerm, breadcrumb],
  };
}

const SAMBAS_ADDRESS = {
  "@type": "PostalAddress",
  addressLocality: "Kabupaten Sambas",
  addressRegion: "Kalimantan Barat",
  addressCountry: "ID",
};

function placesBreadcrumb(
  locale: AppLocale,
  last?: { name: string; url: string },
) {
  const t = getFixedT(locale);
  const listUrl = `${env.appUrl}${localePath(locale, "/wisata")}`;
  const crumbs = [
    {
      name: t("word_homeCrumb"),
      item: `${env.appUrl}${localePath(locale, "/")}`,
    },
    { name: "Wisata Sambas", item: listUrl },
    ...(last ? [{ name: last.name, item: last.url }] : []),
  ];
  return {
    "@type": "BreadcrumbList",
    "@id": `${last?.url ?? listUrl}#breadcrumb`,
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      ...c,
    })),
  };
}

/** JSON-LD daftar `/wisata`: CollectionPage + ItemList tempat. */
export function buildPlaceListJsonLd(places: Place[], localeInput?: string) {
  const locale = resolveLocale(localeInput);
  const listUrl = `${env.appUrl}${localePath(locale, "/wisata")}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${listUrl}#collection`,
        name: "Wisata Sambas",
        url: listUrl,
        inLanguage: locale,
        isPartOf: { "@id": `${env.appUrl}${localePath(locale, "/")}#website` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: places.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: p.name,
            url: `${env.appUrl}${localePath(locale, `/wisata/${encodeURIComponent(p.slug)}`)}`,
          })),
        },
      },
      placesBreadcrumb(locale),
    ],
  };
}

/** JSON-LD detail tempat: TouristAttraction (kuliner: FoodEstablishment). */
export function buildPlaceJsonLd(
  place: Place,
  image: string | undefined,
  localeInput?: string,
) {
  const locale = resolveLocale(localeInput);
  const url = `${env.appUrl}${localePath(locale, `/wisata/${encodeURIComponent(place.slug)}`)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type":
          place.category === "kuliner"
            ? "FoodEstablishment"
            : "TouristAttraction",
        "@id": `${url}#place`,
        name: place.name,
        description:
          place.shortDescription ||
          `Tempat ${place.category} di Kabupaten Sambas.`,
        url,
        ...(image ? { image } : {}),
        address: SAMBAS_ADDRESS,
        // geo/hasMap hanya saat koordinat ada - null/null jangan dipancarkan.
        ...(place.lat !== null && place.lng !== null
          ? {
              geo: {
                "@type": "GeoCoordinates",
                latitude: place.lat,
                longitude: place.lng,
              },
              hasMap: `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`,
            }
          : {}),
        // `hours` teks bebas, bukan format schema `Mo-Fr 08:00-17:00`;
        // dipancarkan malah jadi warning Rich Results.
        ...(place.contact ? { telephone: place.contact } : {}),
      },
      placesBreadcrumb(locale, { name: place.name, url }),
    ],
  };
}

/** JSON-LD halaman dokumentasi API publik. */
export function buildApiPublikJsonLd(localeInput?: string) {
  const locale = resolveLocale(localeInput);
  const t = getFixedT(locale);
  const pageUrl = `${env.appUrl}${localePath(locale, "/api-publik")}`;

  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "@id": `${pageUrl}#article`,
    headline: t("seo_apiPublikTitle"),
    description: t("seo_apiPublikDescription"),
    url: pageUrl,
    inLanguage: locale,
    about: {
      "@type": "WebAPI",
      name: "SambasKu Words API",
      description: t("seo_apiPublikDescription"),
      documentation: pageUrl,
      url: "https://api.sambasku.com/api/v1",
    },
    isPartOf: {
      "@type": "WebSite",
      name: t("seo_websiteName"),
      url: `${env.appUrl}${localePath(locale, "/")}`,
    },
  };
}

export interface EncyclopediaArticleSeoInput {
  slug: string;
  title: string;
  excerpt: string;
  coverUrl?: string | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
  authorName?: string | null;
}

/** JSON-LD Article untuk detail artikel ensiklopedia. */
export function buildEncyclopediaArticleJsonLd(
  article: EncyclopediaArticleSeoInput,
  localeInput?: string,
) {
  const locale = resolveLocale(localeInput);
  const t = getFixedT(locale);
  const url = `${env.appUrl}${localePath(locale, `/ensiklopedia/${encodeURIComponent(article.slug)}`)}`;
  const listUrl = `${env.appUrl}${localePath(locale, "/ensiklopedia")}`;
  const homeUrl = `${env.appUrl}${localePath(locale, "/")}`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        isPartOf: { "@id": `${homeUrl}#website` },
        headline: article.title,
        description: article.excerpt,
        url,
        inLanguage: locale,
        mainEntityOfPage: url,
        ...(article.coverUrl ? { image: article.coverUrl } : {}),
        ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
        dateModified: article.updatedAt ?? article.publishedAt ?? undefined,
        author: {
          "@type": "Person",
          name: article.authorName || "Kontributor SambasKu",
        },
        publisher: {
          "@type": "Organization",
          name: "SambasKu",
          url: env.appUrl,
          logo: {
            "@type": "ImageObject",
            url: `${env.appUrl}/favicon-192.png`,
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: t("word_homeCrumb"),
            item: homeUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Ensiklopedia Sambas",
            item: listUrl,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: article.title,
            item: url,
          },
        ],
      },
    ],
  };
}

/** ItemList halaman daftar ensiklopedia. Hanya judul + URL. */
export function buildEncyclopediaListJsonLd(
  articles: readonly { slug: string; title: string }[],
  localeInput?: string,
) {
  const locale = resolveLocale(localeInput);
  const t = getFixedT(locale);
  const listUrl = `${env.appUrl}${localePath(locale, "/ensiklopedia")}`;
  const homeUrl = `${env.appUrl}${localePath(locale, "/")}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${listUrl}#collection`,
        name: t("encyclopedia_heading"),
        url: listUrl,
        inLanguage: locale,
        isPartOf: { "@id": `${homeUrl}#website` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: articles.map((article, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: article.title,
            url: `${env.appUrl}${localePath(locale, `/ensiklopedia/${encodeURIComponent(article.slug)}`)}`,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${listUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: t("word_homeCrumb"),
            item: homeUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: t("encyclopedia_heading"),
            item: listUrl,
          },
        ],
      },
    ],
  };
}
