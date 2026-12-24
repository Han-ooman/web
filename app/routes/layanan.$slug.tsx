import { useEffect } from 'react';
import { Link, useLoaderData } from 'react-router';
import { Anchor, Button, Container, Group, Image, Stack, Text, Title } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import type { Route } from './+types/layanan.$slug';
import { buildLayananDescription, buildLayananJsonLd } from '@/application/utils/layanan-seo';
import { buildMetaTags } from '@/application/utils/seo';
import { DEFAULT_LOCALE, isAppLocale, localePath } from '@/application/i18n/locales';
import { env } from '@/infrastructure/config/env';
import { displayImageUrl } from '@/presentation/utils/display-image-url';
import { getFixedT } from '@/application/i18n/i18n-instance';
import { useLocalePath } from '@/application/i18n/use-locale';
import { fetchLayananBySlug, sendLayananView } from '@/domain/layanan';
import {
  recordSlugViewOnce,
  SLUG_VIEW_PREFIX,
} from '@/domain/slug-view-beacon';
import { withSambaskuUtm } from '@/presentation/utils/external-link';
import { safeExternalUrl } from '@/presentation/utils/safe-external-url';
import {
  AnalyticsEvents,
  trackEvent,
} from '@/infrastructure/analytics/analytics';
import { RelatedSection } from '@/presentation/components/related-section';

export function meta({ params, loaderData }: Route.MetaArgs) {
  const locale = isAppLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const t = getFixedT(locale);
  const item = loaderData?.item;
  const logo = item?.logoUrl
    ? displayImageUrl(item.logoUrl, { width: 1200 })
    : undefined;
  return [
    ...buildMetaTags({
      title: item ? `${item.name} - ${t('layanan_title')}` : t('layanan_title'),
      description: item
        ? buildLayananDescription(item, t('layanan_seoDescription'))
        : t('layanan_seoDescription'),
      path: localePath(locale, `/layanan/${params.slug ?? ''}`),
      locale,
      image: logo,
      imageAlt: item?.name,
      imageWidth: logo ? 1200 : undefined,
    }),
    ...(env.isProd && item
      ? [
          {
            'script:ld+json': buildLayananJsonLd(
              item,
              {
                homeCrumb: t('word_homeCrumb'),
                listHeading: t('layanan_title'),
                descriptionFallback: t('layanan_seoDescription'),
              },
              locale,
            ),
          },
        ]
      : []),
  ];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const item = await fetchLayananBySlug(params.slug ?? '', request.signal);
  if (!item) throw new Response('Layanan tidak ditemukan', { status: 404 });
  return { item };
}

function day(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${d}-${m}-${date.getFullYear()}`;
}

export default function LayananDetailPage() {
  const { item } = useLoaderData<typeof loader>();
  const { t } = useTranslation();
  const lp = useLocalePath();

  useEffect(() => {
    trackEvent(AnalyticsEvents.layananOpen, { slug: item.slug });
    recordSlugViewOnce(SLUG_VIEW_PREFIX.layanan, item.slug, sendLayananView);
  }, [item.slug]);

  // HR-01: mapsUrl dari API divalidasi https dulu (javascript:/http tidak
  // jadi link); fallback dibangun sendiri dari koordinat, langsung aman.
  const map =
    safeExternalUrl(item.mapsUrl) ??
    (item.lat != null && item.lng != null
      ? withSambaskuUtm(`https://www.google.com/maps?q=${item.lat},${item.lng}`)
      : null);

  return (
    <Container size="sm" py="xl">
      <Stack gap="md">
        <Anchor component={Link} to={lp('/layanan')}>{t('layanan_title')}</Anchor>
        {item.logoUrl ? (
          <Image src={item.logoUrl} alt={item.name} w={72} h={72} radius="md" fit="cover" />
        ) : null}
        <Title order={1}>{item.name}</Title>
        <Text c="dimmed">{t('layanan_checked', { date: day(item.updatedAt) })}</Text>
        {item.regionName ? <Text>{item.regionName}</Text> : null}
        {item.addressText ? <Text>{item.addressText}</Text> : null}
        {item.note ? <Text>{item.note}</Text> : null}
        <Stack gap="xs">
          {item.phones.map((phone) => {
            const waDigits = phone.whatsapp?.replace(/\D/g, '');
            return (
              <Group key={`${phone.phone}-${phone.note ?? ''}`} justify="space-between" wrap="wrap">
                <Stack gap={0}>
                  <Text>{phone.phone}</Text>
                  {phone.note ? <Text size="sm" c="dimmed">{phone.note}</Text> : null}
                </Stack>
                <Group gap="xs">
                  <Button component="a" href={`tel:${phone.phone}`}>{t('layanan_call')}</Button>
                  {waDigits ? (
                    <Anchor
                      href={withSambaskuUtm(`https://wa.me/${waDigits}`)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {t('layanan_whatsapp')}
                    </Anchor>
                  ) : null}
                </Group>
              </Group>
            );
          })}
        </Stack>
        {map ? (
          <Anchor href={map} target="_blank" rel="noreferrer">{t('layanan_map')}</Anchor>
        ) : null}
        <RelatedSection items={item.related} fromKind="layanan" />

        <Anchor component={Link} to={lp(`/layanan/kontribusi?region=${item.regionId}&edit=${item.slug}`)}>
          {t('layanan_proposeEdit')}
        </Anchor>
      </Stack>
    </Container>
  );
}
