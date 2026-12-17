import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useLoaderData } from 'react-router';
import {
  Anchor,
  Badge,
  Box,
  Button,
  Container,
  Group,
  Image,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { Clock, MapPin, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Route } from './+types/wisata.$slug';
import { buildMetaTags, buildPlaceJsonLd } from '@/application/utils/seo';
import {
  DEFAULT_LOCALE,
  isAppLocale,
  localePath,
} from '@/application/i18n/locales';
import { useLocalePath } from '@/application/i18n/use-locale';
import {
  fetchPlaceBySlug,
  fetchPlaceImages,
  PLACE_COVER_PLACEHOLDER,
  placeCategoryLabel,
  placeCover,
  placeDetailTypeBadgeLabel,
  sendPlaceView,
  type Place,
  type PlaceImage,
} from '@/domain/places';
import { fetchEvents } from '@/domain/events';
import { recordPlaceViewOnce } from '@/domain/place-view-beacon';
import { env } from '@/infrastructure/config/env';
import {
  AnalyticsEvents,
  trackEvent,
} from '@/infrastructure/analytics/analytics';
import {
  ImageLightbox,
  LightboxTrigger,
  useImageLightbox,
  type ImageLightboxItem,
} from '@/presentation/components/image-lightbox';
import { OpenInAppBar } from '@/presentation/components/open-in-app-bar';
import { safeExternalUrl } from '@/presentation/utils/safe-external-url';
import { displayImageUrl } from '@/presentation/utils/display-image-url';
import { EventMiniList } from '@/presentation/events/event-card';
import { RelatedSection } from '@/presentation/components/related-section';

/**
 * Fallback web untuk link share tempat (`/wisata/:slug`) bila aplikasi belum
 * terpasang: hero, kredit foto, judul, badge, info, deskripsi, peta, dekat
 * sini, sumber, lalu ajakan buka aplikasi. Responsif: Container md di desktop,
 * tetap satu kolom di HP.
 */

const capitalize = (s: string) => (s ? `${s[0].toUpperCase()}${s.slice(1)}` : s);

export function meta({ loaderData, params }: Route.MetaArgs) {
  const locale = isAppLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const place = loaderData?.place;
  const path = localePath(locale, `/wisata/${encodeURIComponent(params.slug)}`);
  if (!place) {
    return buildMetaTags({
      title: 'Tempat tidak ditemukan',
      description: 'Tempat wisata ini belum tersedia di SambasKu.',
      path,
      locale,
      noindexAlways: true,
    });
  }
  const cover = placeCover(place);
  const image = cover ? displayImageUrl(cover.url, { width: 1200 }) : undefined;
  return [
    ...buildMetaTags({
      title: `${place.name} - Wisata Sambas`,
      description: place.shortDescription || `Tempat ${place.category} di Kabupaten Sambas.`,
      path,
      locale,
      image,
      imageAlt: place.name,
    }),
    ...(env.isProd
      ? [{ 'script:ld+json': buildPlaceJsonLd(place, image, locale) }]
      : []),
  ];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const slug = params.slug?.trim();
  if (!slug) throw new Response('Slug tidak valid', { status: 400 });

  let place: Place | null;
  try {
    place = await fetchPlaceBySlug(slug, request.signal);
  } catch {
    throw new Response('Gagal memuat data wisata', { status: 503 });
  }
  // Soft-200 + noindex membuat GSC menghitung slug mati sebagai
  // "Excluded by noindex". Samakan dengan kuliner/ensiklopedia/kata: 404.
  if (!place) {
    throw new Response('Tempat tidak ditemukan', { status: 404 });
  }

  // Agenda terkait: acara yang menunjuk tempat ini. Query terpisah dari
  // detail tempat (bukan N+1 - satu request per relasi).
  const events = (await fetchEvents({ place_id: place.id }, request.signal)) ?? [];
  return { slug, place, events };
}

function CreditLine({
  label,
  name,
  nameUrl,
  suffix,
  license,
  licenseUrl,
}: {
  label: string;
  name: string;
  nameUrl?: string;
  suffix?: string;
  license?: string;
  licenseUrl?: string;
}) {
  return (
    <Text size="xs" c="dimmed" lineClamp={1}>
      {label}:{' '}
      {/* HR-01: URL dari JSON CDN pihak ketiga; non-https render teks polos. */}
      <SafeAnchor href={nameUrl} fw={600}>
        {name}
        {suffix}
      </SafeAnchor>
      {license ? (
        <>
          {' · '}
          <SafeAnchor href={licenseUrl} c="dimmed" underline="always">
            {license}
          </SafeAnchor>
        </>
      ) : null}
    </Text>
  );
}

/** HR-01: href dari JSON CDN; non-https/URL rusak render anak sebagai teks. */
function SafeAnchor({
  href,
  children,
  fw,
  c,
  underline,
}: {
  href?: string;
  children: ReactNode;
  fw?: number;
  c?: string;
  underline?: 'always' | 'never' | 'hover';
}) {
  const safe = safeExternalUrl(href);
  if (!safe) return <>{children}</>;
  return (
    <Anchor
      href={safe}
      target="_blank"
      rel="noopener noreferrer"
      size="xs"
      fw={fw}
      c={c}
      underline={underline}
    >
      {children}
    </Anchor>
  );
}

function placeLightboxItems(
  images: PlaceImage[],
  alt: string,
): ImageLightboxItem[] {
  const items: ImageLightboxItem[] = [];
  for (const img of images) {
    const src = displayImageUrl(img.url, { width: 1600 });
    if (!src) continue;
    items.push({
      src,
      alt,
      caption: img.attribution?.name,
    });
  }
  return items;
}

export default function PlaceSharePage() {
  const lp = useLocalePath();
  const { t } = useTranslation();
  const { slug, place, events } = useLoaderData<typeof loader>();
  const [gallery, setGallery] = useState<PlaceImage[]>(place?.images ?? []);
  const [nextOffset, setNextOffset] = useState<number | null>(
    place && place.imageCount > place.images.length ? place.images.length : null,
  );
  const lightbox = useImageLightbox();
  // Metrik popularitas (docs/api/45): beacon sekali per sesi per slug,
  // best-effort, tidak boleh ganggu render.
  useEffect(() => {
    if (!place) return;
    trackEvent(AnalyticsEvents.poiOpen, {
      slug: place.slug,
      category: place.category,
      entry: 'web',
    });
    recordPlaceViewOnce(slug, sendPlaceView);
  }, [slug, place]);

  const lightboxItems = useMemo(
    () => (place ? placeLightboxItems(gallery, place.name) : []),
    [gallery, place],
  );

  if (!place) {
    return (
      <Container size="md" px="md" py={44}>
        <Stack gap="md">
          <Title order={1} fw={800} size="h3">
            Tempat tidak ditemukan
          </Title>
          <Text c="dimmed">
            Tempat ini belum ada di SambasKu, atau tautannya salah.
          </Text>
          <Anchor component={Link} to={lp('/wisata')}>
            Lihat semua wisata Sambas
          </Anchor>
        </Stack>
      </Container>
    );
  }

  const cover = placeCover(place);
  const credit = cover?.attribution;
  const mapsUrl =
    place.lat !== null && place.lng !== null
      ? `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`
      : null;
  const info = [
    place.hours ? { icon: Clock, value: place.hours, caption: 'Jam buka' } : null,
    place.contact ? { icon: Phone, value: place.contact, caption: 'Kontak' } : null,
  ].filter((i) => i !== null);
  const typeBadge = placeDetailTypeBadgeLabel(place.category, place.type);
  const coverLightboxIndex = cover
    ? Math.max(
        0,
        gallery.findIndex((img) => img.url === cover.url),
      )
    : 0;
  const openAria = t('imageLightbox_openAria');

  const heroSrc = displayImageUrl(cover?.url ?? PLACE_COVER_PLACEHOLDER, {
    width: 960,
  });
  const heroImage = (
    <Image
      src={heroSrc}
      alt={place.name}
      style={{ aspectRatio: '16 / 10' }}
      fit="cover"
    />
  );

  return (
    <Container size="md" px={0} pb={32}>
      {cover ? (
        <LightboxTrigger
          label={openAria}
          onOpen={() => lightbox.open(lightboxItems, coverLightboxIndex)}
        >
          {heroImage}
        </LightboxTrigger>
      ) : (
        heroImage
      )}

      <Stack gap={0} px="md">
        <Box py="sm">
          <OpenInAppBar entity="wisata" slug={place.slug} />
        </Box>
        {credit ? (
          <Box pt={6}>
            <CreditLine
              label="Foto"
              name={credit.name}
              nameUrl={credit.url}
              suffix={credit.provider ? ` / ${capitalize(credit.provider)}` : undefined}
              license={credit.license}
              licenseUrl={credit.license_url}
            />
          </Box>
        ) : null}

        <Anchor component={Link} to={lp('/wisata')} size="xs" fw={600} mt={14} style={{ alignSelf: 'flex-start' }}>
          Wisata Sambas
        </Anchor>
        <Title order={1} fw={800} fz={{ base: 22, sm: 30 }} lh={1.25} mt={2}>
          {place.name}
        </Title>
        <Group gap={6} mt={8}>
          <Badge variant="light" color="gray">
            {placeCategoryLabel(place.category)}
          </Badge>
          {typeBadge ? (
            <Badge variant="light" color="gray">
              {typeBadge}
            </Badge>
          ) : null}
        </Group>

        {info.length > 0 ? (
          <Paper withBorder radius="md" py={10} mt={12}>
            <Group gap={0} wrap="nowrap" align="stretch">
              {info.map(({ icon: Icon, value, caption }, i) => (
                <Group
                  key={caption}
                  gap={8}
                  px={12}
                  wrap="nowrap"
                  align="flex-start"
                  style={{
                    flex: 1,
                    borderLeft:
                      i > 0 ? '1px solid var(--mantine-color-default-border)' : undefined,
                  }}
                >
                  <Icon size={16} color="var(--mantine-color-teal-6)" />
                  <Stack gap={0}>
                    <Text size="sm" fw={600} lh={1.3}>
                      {value}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {caption}
                    </Text>
                  </Stack>
                </Group>
              ))}
            </Group>
          </Paper>
        ) : null}

        {place.shortDescription ? (
          <Text size="sm" lh={1.5} mt={12}>
            {place.shortDescription}
          </Text>
        ) : null}

        {mapsUrl ? (
          <Button
            component="a"
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            color="teal"
            leftSection={<MapPin size={18} />}
            mt={16}
          >
            Lihat di peta
          </Button>
        ) : null}

        {gallery.length > 1 ? (
          <>
            <Text fw={700} mt={20}>
              Foto
            </Text>
            <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="sm" mt={8}>
              {gallery.map((img, i) => (
                <Stack key={img.url} gap={4}>
                  <LightboxTrigger
                    label={openAria}
                    onOpen={() => lightbox.open(lightboxItems, i)}
                  >
                    <Image
                      src={displayImageUrl(img.url, { width: 400 })}
                      alt={place.name}
                      radius="md"
                      style={{ aspectRatio: '16 / 10' }}
                      fit="cover"
                    />
                  </LightboxTrigger>
                  {img.attribution?.name ? (
                    <Text size="xs" c="dimmed" lineClamp={1}>
                      {img.attribution.name}
                    </Text>
                  ) : null}
                </Stack>
              ))}
            </SimpleGrid>
            {nextOffset != null ? (
              <Button
                variant="default"
                mt={8}
                onClick={() => {
                  void fetchPlaceImages(slug, nextOffset).then((page) => {
                    if (!page) return;
                    setGallery((cur) => [...cur, ...page.items]);
                    setNextOffset(page.nextOffset);
                  });
                }}
              >
                Foto berikutnya
              </Button>
            ) : null}
          </>
        ) : null}

        <Group mt={16}>
          <Button component={Link} to={lp(`/wisata/${encodeURIComponent(slug)}/foto`)} variant="light">
            Tambah foto
          </Button>
          <Button component={Link} to={lp(`/wisata/${encodeURIComponent(slug)}/sunting`)} variant="default">
            Usulkan suntingan
          </Button>
        </Group>

        <RelatedSection
          items={place.contentRelated}
          fromKind="place"
        />

        {events.length > 0 ? (
          <Box mt={20}>
            <EventMiniList events={events} />
          </Box>
        ) : null}

        {(place.sources ?? []).length > 0 ? (
          <Stack gap={4} mt={20}>
            {(place.sources ?? []).map((s) => (
              <CreditLine
                key={s.address}
                label="Sumber"
                name={s.name}
                nameUrl={s.address}
                license={s.license}
                licenseUrl={s.licenseUrl}
              />
            ))}
          </Stack>
        ) : null}
      </Stack>

      <ImageLightbox
        opened={lightbox.opened}
        onClose={lightbox.close}
        images={lightbox.images}
        index={lightbox.index}
        onIndexChange={lightbox.setIndex}
      />
    </Container>
  );
}
