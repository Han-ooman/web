import { useEffect } from 'react';
import { Container, Stack, Text, Title, List } from '@mantine/core';
import type { Route } from './+types/bejelujur.public.$slug';
import { buildMetaTags } from '@/application/utils/seo';
import {
  DEFAULT_LOCALE,
  isAppLocale,
  localePath,
} from '@/application/i18n/locales';
import { fetchBejelujorPublic, personLabel } from '@/domain/bejelujor-public';
import {
  AnalyticsEvents,
  trackEvent,
} from '@/infrastructure/analytics/analytics';

export function meta({ params, loaderData }: Route.MetaArgs) {
  const locale = isAppLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const title = loaderData?.snapshot?.title
    ? `Silsilah ${loaderData.snapshot.title} - SambasKu`
    : 'Silsilah publik - SambasKu';
  return buildMetaTags({
    title,
    description:
      'Cuplikan silsilah keluarga Bejelujur yang dibagikan pemilik. Orang yang masih hidup disamarkan.',
    path: localePath(locale, `/bejelujur/public/${params.slug}`),
    locale,
    noindexAlways: true,
  });
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const slug = params.slug?.trim() ?? '';
  if (!slug) throw new Response('Tautan tidak valid', { status: 400 });
  try {
    const snapshot = await fetchBejelujorPublic(slug, request.signal);
    if (!snapshot) throw new Response('Tautan publik tidak ditemukan', { status: 404 });
    return { snapshot, slug };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw new Response('Gagal memuat silsilah publik', { status: 503 });
  }
}

export default function BejelujurPublicPage({ loaderData }: Route.ComponentProps) {
  const { snapshot, slug } = loaderData;
  const livingHidden = !snapshot.include_living;

  useEffect(() => {
    trackEvent(AnalyticsEvents.bejelujorPublicOpen, { slug });
  }, [slug]);

  return (
    <Container size="sm" py={44}>
      <Stack gap="lg">
        <Stack gap="xs">
          <Title order={1} fw={800}>
            {snapshot.title}
          </Title>
          <Text c="dimmed" size="md">
            {livingHidden
              ? 'Cuplikan publik. Nama orang yang masih hidup disamarkan sebagai [Masih hidup].'
              : 'Cuplikan publik silsilah keluarga (termasuk orang yang masih hidup).'}
          </Text>
          <Text size="sm" c="dimmed">
            {snapshot.persons.length} orang · {snapshot.families.length} keluarga
          </Text>
        </Stack>

        <List spacing="xs" size="sm">
          {snapshot.persons.map((p) => (
            <List.Item key={p.id}>{personLabel(p)}</List.Item>
          ))}
        </List>
      </Stack>
    </Container>
  );
}
