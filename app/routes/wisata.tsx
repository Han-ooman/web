import { MapPin } from 'lucide-react';
import { useState } from 'react';
import { Link, useLoaderData } from 'react-router';
import {
  Anchor,
  Badge,
  Button,
  Container,
  Group,
  Image,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { MapPinPlus, Search } from 'lucide-react';
import type { Route } from './+types/wisata';
import { buildMetaTags, buildPlaceListJsonLd } from '@/application/utils/seo';
import {
  DEFAULT_LOCALE,
  isAppLocale,
  localePath,
} from '@/application/i18n/locales';
import { useLocalePath } from '@/application/i18n/use-locale';
import {
  fetchPlaces as listPlaces,
  PLACE_COVER_PLACEHOLDER,
  placeCover,
  placeLabel,
  placeTypeLabels as PLACE_TYPE_LABELS,
  type Place,
} from '@/domain/places';
import { env } from '@/infrastructure/config/env';
import { displayImageUrl } from '@/presentation/utils/display-image-url';

/**
 * Daftar wisata & kuliner Sambas: search, chip filter, row card.
 * Responsif: Container md di desktop, tetap satu kolom di HP.
 * Semua row ikut SSR supaya crawler dapat link ke setiap `/wisata/:slug`;
 * filter cuma menyaring di klien.
 */

const THUMB = 88;

const FILTERS = ['semua', 'sejarah', 'alam', 'religi', 'tirta', 'agro', 'bahari', 'budaya', 'kuliner'] as const;
type Filter = (typeof FILTERS)[number];

const filterLabel = (f: Filter) =>
  f === 'semua' ? 'Semua' : f === 'kuliner' ? 'Kuliner' : PLACE_TYPE_LABELS[f];

const matchesFilter = (p: Place, f: Filter) =>
  f === 'semua' ||
  (f === 'kuliner' ? p.category === 'kuliner' : p.category === 'wisata' && p.type === f);

export function meta({ loaderData, params }: Route.MetaArgs) {
  const locale = isAppLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  return [
    ...buildMetaTags({
      title: 'Wisata Sambas - Tempat Wisata & Kuliner di Kabupaten Sambas',
      description:
        'Daftar tempat wisata Sambas, Kalimantan Barat: situs sejarah, alam, religi, bahari, sampai kuliner khas. Lengkap dengan foto, peta, dan sumber.',
      path: localePath(locale, '/wisata'),
      locale,
    }),
    ...(env.isProd && loaderData
      ? [{ 'script:ld+json': buildPlaceListJsonLd(loaderData.places, locale) }]
      : []),
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const places = await listPlaces(request.signal);
  if (!places) throw new Response('Gagal memuat data wisata', { status: 503 });
  return { places };
}

function PlaceRow({ place }: { place: Place }) {
  const lp = useLocalePath();
  const cover = placeCover(place);
  const thumbSrc = displayImageUrl(cover?.url ?? PLACE_COVER_PLACEHOLDER, {
    width: 240,
  });
  return (
    <Anchor
      component={Link}
      to={lp(`/wisata/${encodeURIComponent(place.slug)}`)}
      underline="never"
      c="inherit"
      py={12}
      style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}
    >
      <Image
        src={thumbSrc}
        alt={place.name}
        w={THUMB}
        h={THUMB}
        radius={12}
        fit="cover"
        loading="lazy"
        style={{ flexShrink: 0 }}
      />
      <Stack gap={2} style={{ minWidth: 0 }}>
        <Text component="h2" fz={{ base: 15, sm: 17 }} fw={600} lh={1.3} m={0}>
          {place.name}
        </Text>
        <Text fz={{ base: 12, sm: 14 }} c="teal" fw={500}>
          {placeLabel(place)}
        </Text>
        <Text fz={{ base: 12, sm: 14 }} c="dimmed" lineClamp={1}>
          {place.shortDescription ||
            `Tempat ${place.category} di Kabupaten Sambas.`}
        </Text>
      </Stack>
    </Anchor>
  );
}

export default function PlaceListPage() {
  const { places } = useLoaderData<typeof loader>();
  const lp = useLocalePath();
  const [filter, setFilter] = useState<Filter>('semua');
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const shown = places.filter(
    (p) => matchesFilter(p, filter) && (!q || p.name.toLowerCase().includes(q)),
  );

  return (
    <Container size="md" px="md" pt="md" pb={32}>
      <div className="section-heading">
        <span className="section-mark"><MapPin size={22} aria-hidden /></span>
        <Title order={1} fw={800} fz={{ base: 22, sm: 28 }} lh={1.25}>Wisata Sambas</Title>
      </div>
      <Text size="sm" c="dimmed" mt={4}>
        Tempat wisata dan kuliner di Kabupaten Sambas, Kalimantan Barat.
      </Text>

      <Paper
        withBorder
        radius="md"
        p="md"
        mt="md"
        style={{
          display: 'flex',
          gap: 12,
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <MapPinPlus size={22} style={{ flexShrink: 0, color: 'var(--mantine-color-teal-6)' }} />
        <div style={{ flex: 1, minWidth: 200 }}>
          <Text size="sm" fw={600}>
            Ada tempat yang belum terdaftar?
          </Text>
          <Text size="xs" c="dimmed" mt={2}>
            Usulkan tempat baru tanpa perlu masuk. Kami tinjau dulu sebelum tampil.
          </Text>
        </div>
        <Button
          component={Link}
          to={lp('/wisata/kontribusi')}
          size="compact-md"
          variant="light"
          color="teal"
        >
          Usulkan tempat
        </Button>
      </Paper>

      <TextInput
        mt="md"
        placeholder="Cari tempat"
        aria-label="Cari tempat"
        leftSection={<Search size={16} />}
        value={query}
        onChange={(e) => setQuery(e.currentTarget.value)}
      />

      <Group
        gap={6}
        wrap="nowrap"
        mt="sm"
        pb={4}
        style={{ overflowX: 'auto', scrollbarWidth: 'none' }}
      >
        {FILTERS.map((f) => (
          <Badge
            key={f}
            component="button"
            type="button"
            size="lg"
            tt="none"
            fw={500}
            variant={filter === f ? 'filled' : 'light'}
            color={filter === f ? 'teal' : 'gray'}
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            style={{ cursor: 'pointer', flexShrink: 0, border: 0 }}
          >
            {filterLabel(f)}
          </Badge>
        ))}
      </Group>

      {shown.length === 0 ? (
        <Text size="sm" c="dimmed" ta="center" py={40}>
          {places.length === 0
            ? 'Belum ada tempat. Nanti kami tambahkan, ya.'
            : 'Tidak ada tempat yang cocok. Coba kata lain atau ganti filter.'}
        </Text>
      ) : (
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md" mt={4}>
          {shown.map((p) => (
            <PlaceRow key={p.id} place={p} />
          ))}
        </SimpleGrid>
      )}
    </Container>
  );
}
