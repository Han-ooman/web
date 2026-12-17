import { useEffect, type ReactNode } from 'react';
import { Link, useLoaderData } from 'react-router';
import {
  Anchor,
  Badge,
  Button,
  Container,
  Divider,
  Group,
  Image,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { ArrowLeft, CalendarDays, MapPin, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Route } from './+types/acara.$slug';
import { buildMetaTags } from '@/application/utils/seo';
import {
  buildEventJsonLd,
  buildEventSeoCopy,
} from '@/application/utils/event-seo';
import { eventSeoLabels } from '@/application/utils/event-seo-labels';
import {
  DEFAULT_LOCALE,
  isAppLocale,
  localePath,
} from '@/application/i18n/locales';
import { getFixedT } from '@/application/i18n/i18n-instance';
import { useLocalePath } from '@/application/i18n/use-locale';
import { fetchEventBySlug, fetchEventImages } from '@/domain/events';
import { RelatedSection } from '@/presentation/components/related-section';
import { formatDateTimeId } from '@/application/utils/formatters';
import { env } from '@/infrastructure/config/env';
import {
  AnalyticsEvents,
  trackEvent,
} from '@/infrastructure/analytics/analytics';
import {
  ImageLightbox,
  LightboxTrigger,
  useImageLightbox,
} from '@/presentation/components/image-lightbox';
import { safeExternalUrl } from '@/presentation/utils/safe-external-url';
import { displayImageUrl } from '@/presentation/utils/display-image-url';
import { EventStatusBadge } from '@/presentation/events/event-card';
import { OpenInAppBar } from '@/presentation/components/open-in-app-bar';
import { EventGoingSection } from '@/presentation/events/event-going-section';

export function meta({ params, loaderData }: Route.MetaArgs) {
  const locale = isAppLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const t = getFixedT(locale);
  const event = loaderData?.event;
  const path = localePath(locale, `/acara/${encodeURIComponent(params.slug)}`);
  if (!event) {
    return buildMetaTags({
      title: t('event_notFoundTitle'),
      description: t('event_notFoundBody'),
      path,
      locale,
      noindexAlways: true,
    });
  }
  const { title, description } = buildEventSeoCopy(event, eventSeoLabels(locale));
  const cover = event.posterUrls[0];
  const image = cover
    ? displayImageUrl(cover, { width: 1200 })
    : undefined;
  return [
    ...buildMetaTags({
      title,
      description,
      path,
      locale,
      image,
      imageAlt: event.name,
      imageWidth: image ? 1200 : undefined,
      type: 'article',
    }),
    ...(env.isProd
      ? [
          {
            'script:ld+json': buildEventJsonLd(
              event,
              eventSeoLabels(locale),
              locale,
            ),
          },
        ]
      : []),
  ];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const slug = params.slug?.trim();
  if (!slug) throw new Response('Slug tidak valid', { status: 400 });

  try {
    // Foto acara: halaman pertama untuk pratinjau 3 foto (pola wisata).
    const [event, imagePage] = await Promise.all([
      fetchEventBySlug(slug, request.signal),
      fetchEventImages(slug, 0, request.signal),
    ]);
    // Soft-200 + noindex → bucket GSC "Excluded by noindex". Pakai 404
    // seperti kuliner/ensiklopedia/kata.
    if (!event) {
      throw new Response('Acara tidak ditemukan', { status: 404 });
    }
    return {
      slug,
      event,
      images: imagePage?.items ?? [],
      imagesTotal: imagePage?.total ?? 0,
    };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw new Response('Gagal memuat data acara', { status: 503 });
  }
}

/** HR-01: href eksternal harus https; `safeExternalUrl` juga sisip UTM. */
function SafeExtLink({
  href,
  children,
  fw,
}: {
  href?: string | null;
  children: ReactNode;
  fw?: number;
}) {
  const safe = safeExternalUrl(href);
  if (!safe) return <>{children}</>;
  return (
    <Anchor
      href={safe}
      target="_blank"
      rel="noopener noreferrer"
      size="sm"
      fw={fw}
    >
      {children}
    </Anchor>
  );
}

export default function EventDetailPage() {
  const { event, images, imagesTotal } = useLoaderData<typeof loader>();
  const lp = useLocalePath();
  const { t } = useTranslation();
  const lightbox = useImageLightbox();
  const openAria = t('imageLightbox_openAria');

  useEffect(() => {
    if (!event) return;
    trackEvent(AnalyticsEvents.eventOpen, { slug: event.slug });
  }, [event]);

  if (!event) {
    return (
      <Container size="md" px="md" py={44}>
        <Stack gap="md">
          <Title order={1} fw={800} size="h3">
            {t('event_notFoundTitle')}
          </Title>
          <Text c="dimmed">{t('event_notFoundBody')}</Text>
          <Anchor component={Link} to={lp('/acara')}>
            {t('event_backLink')}
          </Anchor>
        </Stack>
      </Container>
    );
  }

  const posters = event.posterUrls
    .map((url) => displayImageUrl(url, { width: 960 }))
    .filter((url): url is string => Boolean(url));
  const posterLightbox = posters.map((src, i) => ({
    src,
    alt: `${event.name} - poster ${i + 1}`,
  }));
  const mapsUrl =
    event.mapsUrl ??
    (event.lat !== null && event.lng !== null
      ? `https://www.google.com/maps/search/?api=1&query=${event.lat},${event.lng}`
      : null);
  const sourceLabel = event.sourceType
    ? t(`event_sourceType${event.sourceType.charAt(0).toUpperCase()}${event.sourceType.slice(1)}` as 'event_sourceTypeFacebook')
    : null;

  return (
    <Container size="md" px={0} pb={32}>
      {posters.length === 1 ? (
        <LightboxTrigger
          label={openAria}
          onOpen={() => lightbox.open(posterLightbox, 0)}
        >
          <Image src={posters[0]} alt={event.name} style={{ aspectRatio: '16 / 9' }} fit="cover" />
        </LightboxTrigger>
      ) : posters.length > 1 ? (
        <SimpleGrid cols={2} spacing={4} p={4}>
          {posters.map((src, i) => (
            <LightboxTrigger
              key={src}
              label={openAria}
              onOpen={() => lightbox.open(posterLightbox, i)}
              style={{
                gridColumn: i === 0 ? 'span 2' : undefined,
              }}
            >
              <Image
                src={src}
                alt={`${event.name} - poster ${i + 1}`}
                style={{ aspectRatio: i === 0 ? '16 / 9' : '1 / 1' }}
                fit="cover"
              />
            </LightboxTrigger>
          ))}
        </SimpleGrid>
      ) : null}

      <Stack gap={0} px="md">
        <OpenInAppBar entity="acara" slug={event.slug} />
        <Group gap={6} wrap="wrap" pt={12}>
          <Anchor component={Link} to={lp('/')} size="xs" c="dimmed">
            {t('word_homeCrumb')}
          </Anchor>
          <Text size="xs" c="dimmed">
            /
          </Text>
          <Anchor component={Link} to={lp('/acara')} size="xs" c="dimmed">
            {t('event_heading')}
          </Anchor>
          <Text size="xs" c="dimmed">
            /
          </Text>
          <Text size="xs" fw={500}>
            {event.name}
          </Text>
        </Group>

        <Title order={1} fw={800} fz={{ base: 22, sm: 30 }} lh={1.25} mt={8}>
          {event.name}
        </Title>

        <Group gap={6} mt={8}>
          <EventStatusBadge status={event.occurrenceStatus} />
          {event.category ? (
            <Badge variant="light" color="gray">
              {event.category.name}
            </Badge>
          ) : null}
          {event.village ? (
            <Badge variant="light" color="gray">
              {event.village.name}
            </Badge>
          ) : null}
        </Group>

        <EventGoingSection event={event} />

        {event.occurrenceStatus === 'cancelled' ? (
          <Paper withBorder radius="md" p="sm" mt={12} bg="red.0">
            <Text size="sm" c="red.9">
              {t('event_cancelledNotice')}
            </Text>
          </Paper>
        ) : null}

        <Paper withBorder radius="md" p="md" mt={12}>
          <Stack gap="sm">
            <Group gap={8} wrap="nowrap" align="flex-start">
              <CalendarDays
                size={16}
                style={{ flexShrink: 0, color: 'var(--mantine-color-teal-6)' }}
                aria-hidden
              />
              <Stack gap={0}>
                <Text size="sm" fw={600} lh={1.3}>
                  {formatDateTimeId(event.startsAt)}
                </Text>
                <Text size="xs" c="dimmed">
                  {t('event_timeLabel')}
                </Text>
              </Stack>
            </Group>

            {event.locationText ? (
              <Group gap={8} wrap="nowrap" align="flex-start">
                <MapPin
                  size={16}
                  style={{ flexShrink: 0, color: 'var(--mantine-color-teal-6)' }}
                  aria-hidden
                />
                <Stack gap={0}>
                  <Text size="sm" fw={600} lh={1.3}>
                    {event.locationText}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {t('event_locationLabel')}
                    {event.village ? ` - ${event.village.name}` : ''}
                  </Text>
                </Stack>
              </Group>
            ) : null}

            {event.organizer ? (
              <Group gap={8} wrap="nowrap" align="flex-start">
                <Users
                  size={16}
                  style={{ flexShrink: 0, color: 'var(--mantine-color-teal-6)' }}
                  aria-hidden
                />
                <Stack gap={0}>
                  <Text size="sm" fw={600} lh={1.3}>
                    {event.organizer}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {t('event_organizerLabel')}
                  </Text>
                </Stack>
              </Group>
            ) : null}
          </Stack>
        </Paper>

        {images.length > 0 ? (
          <Stack gap={8} mt={20}>
            <Text fw={700}>{t('event_photosSectionTitle')}</Text>
            <SimpleGrid cols={3} spacing={4}>
              {images.slice(0, 3).map((img, i) => {
                const src = displayImageUrl(img.url, { width: 480 }) ?? img.url;
                const alt = img.attribution?.name ?? `${event.name} - foto ${i + 1}`;
                return (
                  <LightboxTrigger
                    key={img.id}
                    label={openAria}
                    onOpen={() =>
                      lightbox.open(
                        images.map((im) => ({
                          src: displayImageUrl(im.url, { width: 1200 }) ?? im.url,
                          alt: im.attribution?.name ?? event.name,
                        })),
                        i,
                      )
                    }
                  >
                    <img
                      src={src}
                      alt={alt}
                      loading="lazy"
                      style={{
                        width: '100%',
                        aspectRatio: '1',
                        objectFit: 'cover',
                        borderRadius: 8,
                        display: 'block',
                        cursor: 'pointer',
                      }}
                    />
                  </LightboxTrigger>
                );
              })}
            </SimpleGrid>
            {imagesTotal > 3 ? (
              <Anchor
                component={Link}
                to={lp(`/acara/${encodeURIComponent(event.slug)}/foto`)}
                size="sm"
                fw={600}
              >
                {t('event_seeMorePhotos', { count: imagesTotal })}
              </Anchor>
            ) : null}
          </Stack>
        ) : null}

        {event.description ? (
          <Text size="sm" lh={1.6} mt={14}>
            {event.description}
          </Text>
        ) : null}

        <RelatedSection items={event.related} fromKind="event" />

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
            {t('event_mapsButton')}
          </Button>
        ) : null}

        {event.sourceUrl ? (
          <Stack gap={4} mt={20}>
            <Divider />
            <Text size="xs" c="dimmed" fw={600} tt="uppercase">
              {t('event_sourceHeading')}
            </Text>
            <Group gap={8} align="center">
              <SafeExtLink href={event.sourceUrl} fw={600}>
                {t('event_sourceHeading')}
              </SafeExtLink>
              {sourceLabel ? (
                <Badge variant="light" color="gray" size="xs" tt="none">
                  {sourceLabel}
                </Badge>
              ) : null}
            </Group>
            {event.sourceAttribution ? (
              <Text size="xs" c="dimmed">
                {t('event_sourceAttribution', { name: event.sourceAttribution })}
              </Text>
            ) : null}
          </Stack>
        ) : null}

        {event.places.length > 0 ? (
          <Stack gap={8} mt={20}>
            <Text fw={700}>{t('event_placesHeading')}</Text>
            <SimpleGrid cols={{ base: 1, xs: 2, sm: 3 }} spacing="md">
              {event.places.map((place) => (
                <Anchor
                  key={place.id}
                  component={Link}
                  to={lp(`/wisata/${encodeURIComponent(place.slug)}`)}
                  underline="never"
                  c="inherit"
                >
                  <Text size="sm" fw={600} lineClamp={1}>
                    {place.name}
                  </Text>
                </Anchor>
              ))}
            </SimpleGrid>
          </Stack>
        ) : null}

        <Anchor
          component={Link}
          to={lp('/acara')}
          size="sm"
          mt={24}
          style={{ alignSelf: 'flex-start' }}
        >
          <Group gap={6} wrap="nowrap">
            <ArrowLeft size={14} aria-hidden />
            {t('event_backLink')}
          </Group>
        </Anchor>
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
