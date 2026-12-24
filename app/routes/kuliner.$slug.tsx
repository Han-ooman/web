import { useEffect, useMemo, type ReactNode } from 'react';
import { Link, useLoaderData } from 'react-router';
import {
  Anchor,
  Badge,
  Container,
  Divider,
  Group,
  Image,
  List,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { ArrowLeft, ChefHat, UtensilsCrossed } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Route } from './+types/kuliner.$slug';
import { OpenInAppBar } from '@/presentation/components/open-in-app-bar';
import {
  fetchCuisineBySlug,
  cuisineCover,
  sendCuisineView,
} from '@/domain/cuisines';
import {
  recordSlugViewOnce,
  SLUG_VIEW_PREFIX,
} from '@/domain/slug-view-beacon';
import { buildCuisineJsonLd } from '@/application/utils/cuisine-seo';
import { buildMetaTags } from '@/application/utils/seo';
import { env } from '@/infrastructure/config/env';
import {
  AnalyticsEvents,
  trackEvent,
} from '@/infrastructure/analytics/analytics';
import { safeExternalUrl } from '@/presentation/utils/safe-external-url';
import {
  DEFAULT_LOCALE,
  isAppLocale,
  localePath,
} from '@/application/i18n/locales';
import { getFixedT } from '@/application/i18n/i18n-instance';
import { useLocalePath } from '@/application/i18n/use-locale';
import { RelatedSection } from '@/presentation/components/related-section';
import {
  ImageLightbox,
  LightboxTrigger,
  useImageLightbox,
  type ImageLightboxItem,
} from '@/presentation/components/image-lightbox';
import { displayImageUrl } from '@/presentation/utils/display-image-url';

export function meta({ params, loaderData }: Route.MetaArgs) {
  const locale = isAppLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const t = getFixedT(locale);
  const c = loaderData?.cuisine;
  if (!c) {
    return buildMetaTags({
      title: t('kuliner_notFoundTitle'),
      description: t('kuliner_notFoundBody'),
      path: localePath(locale, '/kuliner'),
      locale,
    });
  }
  const cover = cuisineCover(c);
  const desc = c.servingSuggestion
    ? `${c.description} ${c.servingSuggestion}`
    : c.description;
  return [
    ...buildMetaTags({
      title: t('kuliner_seoDetailTitle', { name: c.name }),
      description: desc.length > 158 ? `${desc.slice(0, 157)}…` : desc,
      keywords: c.tags.length ? c.tags.join(', ') : undefined,
      path: localePath(locale, `/kuliner/${encodeURIComponent(c.slug)}`),
      image: cover ? displayImageUrl(cover.url, { width: 1200 }) : undefined,
      imageAlt: cover?.attribution
        ? `${c.name} - ${cover.attribution.name}`
        : c.name,
      imageWidth: cover ? 1200 : undefined,
      type: 'article',
      locale,
    }),
    ...(env.isProd
      ? [{ 'script:ld+json': buildCuisineJsonLd(c, locale) }]
      : []),
  ];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const slug = params.slug ?? '';
  const cuisine = await fetchCuisineBySlug(slug, request.signal);
  if (!cuisine) {
    throw new Response('Not Found', { status: 404 });
  }
  return { cuisine };
}

/** HR-01: href dari JSON CDN; non-https/URL rusak render anak sebagai teks. */
function SafeExtLink({
  href,
  children,
  rel,
}: {
  href?: string;
  children: ReactNode;
  rel?: string;
}) {
  const safe = safeExternalUrl(href);
  if (!safe) return <>{children}</>;
  return (
    <Anchor
      href={safe}
      target="_blank"
      rel={rel ?? 'noopener noreferrer'}
      size="xs"
      c="inherit"
    >
      {children}
    </Anchor>
  );
}

export default function KulinerDetailPage() {
  const { cuisine: c } = useLoaderData<typeof loader>();
  const { t } = useTranslation();
  const lp = useLocalePath();
  const lightbox = useImageLightbox();
  const openAria = t('imageLightbox_openAria');
  const cover = cuisineCover(c);
  const heroUrl = cover ? displayImageUrl(cover.url, { width: 1200 }) : undefined;
  const lightboxItems = useMemo((): ImageLightboxItem[] => {
    const items: ImageLightboxItem[] = [];
    for (const img of c.images) {
      const src = displayImageUrl(img.url, { width: 1600 });
      if (!src) continue;
      items.push({
        src,
        alt: img.attribution
          ? `${c.name} - foto oleh ${img.attribution.name}`
          : c.name,
        caption: img.attribution?.name,
      });
    }
    return items;
  }, [c.images, c.name]);
  const coverIndex = cover
    ? Math.max(
        0,
        c.images.findIndex((img) => img.url === cover.url),
      )
    : 0;

  useEffect(() => {
    trackEvent(AnalyticsEvents.cuisineOpen, { slug: c.slug });
    recordSlugViewOnce(SLUG_VIEW_PREFIX.cuisine, c.slug, sendCuisineView);
  }, [c.slug]);

  return (
    <Container size="lg" py="xl">
      <Stack gap="lg">
        <OpenInAppBar entity="kuliner" slug={c.slug} />
        <Group gap={6} wrap="wrap">
          <Anchor component={Link} to={lp('/')} size="xs" c="dimmed">
            {t('word_homeCrumb')}
          </Anchor>
          <Text size="xs" c="dimmed">
            /
          </Text>
          <Anchor component={Link} to={lp('/kuliner')} size="xs" c="dimmed">
            {t('kuliner_heading')}
          </Anchor>
          <Text size="xs" c="dimmed">
            /
          </Text>
          <Text size="xs" fw={500}>
            {c.name}
          </Text>
        </Group>

        <Stack gap="xs">
          <Group gap="xs">
            <ThemeIcon variant="light" size="md" radius="sm">
              <UtensilsCrossed size={16} />
            </ThemeIcon>
            <Title order={1} size="h2">
              {c.name}
            </Title>
          </Group>
        </Stack>
      </Stack>

      <Stack gap="lg">
        {heroUrl ? (
          <LightboxTrigger
            label={openAria}
            onOpen={() => lightbox.open(lightboxItems, coverIndex)}
          >
            <Image
              src={heroUrl}
              alt={cover?.attribution ? `${c.name} - foto oleh ${cover.attribution.name}` : c.name}
              radius="md"
              mah={480}
              fit="cover"
            />
          </LightboxTrigger>
        ) : null}

        {c.images.length > 1 ? (
          <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="sm">
            {c.images.map((img, i) => {
              const thumb = displayImageUrl(img.url, { width: 400 });
              if (!thumb) return null;
              return (
                <LightboxTrigger
                  key={img.url}
                  label={openAria}
                  onOpen={() => lightbox.open(lightboxItems, i)}
                >
                  <Image
                    src={thumb}
                    alt={c.name}
                    radius="md"
                    style={{ aspectRatio: '16 / 10' }}
                    fit="cover"
                  />
                </LightboxTrigger>
              );
            })}
          </SimpleGrid>
        ) : null}

        {cover?.attribution ? (
          <Text size="xs" c="dimmed">
            Foto:{' '}
            <SafeExtLink href={cover.attribution.url}>
              {cover.attribution.name}
            </SafeExtLink>
            {cover.attribution.license ? (
              <>
                {' · '}
                <SafeExtLink
                  href={cover.attribution.license_url}
                  rel="noopener noreferrer license"
                >
                  {cover.attribution.license}
                </SafeExtLink>
              </>
            ) : null}
          </Text>
        ) : null}

        {c.description ? (
          <Text size="md" lh={1.7} maw={760}>
            {c.description}
          </Text>
        ) : null}

        {c.ingredients.length > 0 ? (
          <Paper withBorder p="md" radius="md">
            <Stack gap="sm">
              <Group gap="xs">
                <ChefHat size={16} aria-hidden />
                <Text size="sm" fw={700}>
                  {t('kuliner_ingredientsHeading')}
                </Text>
              </Group>
              <List size="sm" c="dimmed" spacing={4}>
                {c.ingredients.map((bahan) => (
                  <List.Item key={bahan}>{bahan}</List.Item>
                ))}
              </List>
            </Stack>
          </Paper>
        ) : null}

        {c.servingSuggestion ? (
          <Stack gap="xs" maw={760}>
            <Text size="sm" fw={700}>
              {t('kuliner_servingHeading')}
            </Text>
            <Text size="sm" c="dimmed" lh={1.7}>
              {c.servingSuggestion}
            </Text>
          </Stack>
        ) : null}

        {c.tags.length > 0 ? (
          <Group gap={6}>
            {c.tags.map((tag) => (
              <Badge key={tag} variant="light" color="gray" size="sm">
                {tag}
              </Badge>
            ))}
          </Group>
        ) : null}

        <RelatedSection items={c.related} fromKind="cuisine" />

        {c.sources.length > 0 ? (
          <>
            <Divider />
            <Stack gap={4} maw={760}>
              <Text size="xs" c="dimmed" fw={600} tt="uppercase">
                {t('kuliner_sourcesHeading')}
              </Text>
              {c.sources.map((s) => (
                <Text key={s.address} size="xs" c="dimmed">
                  {s.name}
                  {s.license ? ` · ${s.license}` : ''}
                  {' - '}
                  {/* HR-01: s.address dari API - non-https render teks polos. */}
                  <SafeExtLink href={s.address}>{s.address}</SafeExtLink>
                </Text>
              ))}
            </Stack>
          </>
        ) : null}

        <Anchor component={Link} to={lp('/kuliner')} size="sm">
          <Group gap={6} wrap="nowrap">
            <ArrowLeft size={14} aria-hidden />
            {t('kuliner_backLink')}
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
