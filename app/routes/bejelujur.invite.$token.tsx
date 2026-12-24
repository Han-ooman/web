import { useEffect, useState } from 'react';
import { Alert, Button, Container, Group, Stack, Text, Title } from '@mantine/core';
import { Smartphone } from 'lucide-react';
import type { Route } from './+types/bejelujur.invite.$token';
import { buildMetaTags } from '@/application/utils/seo';
import {
  AnalyticsEvents,
  trackEvent,
} from '@/infrastructure/analytics/analytics';
import { AppDownloadBadges } from '@/presentation/components/layout/app-download-badges';
import {
  isInAppBrowserUserAgent,
  sambaskuAppDeepLink,
  shouldShowOpenInAppBar,
} from '@/presentation/utils/open-in-app';

/** Path native app (modul bejelujor) - beda ejaan dari URL web publik `bejelujur`. */
function inviteAppPath(token: string): string {
  return `/bejelujor/invite/${encodeURIComponent(token)}`;
}

export function meta({ params }: Route.MetaArgs) {
  const token = params.token?.trim() ?? '';
  return buildMetaTags({
    title: 'Undangan silsilah - SambasKu',
    description:
      'Buka undangan anggota silsilah Bejelujur di aplikasi SambasKu.',
    path: `/bejelujur/invite/${token}`,
    // Deeplink share - bukan halaman SEO.
    noindexAlways: true,
  });
}

export async function loader({ params }: Route.LoaderArgs) {
  const token = params.token?.trim() ?? '';
  if (!token) throw new Response('Tautan undangan tidak valid', { status: 400 });
  return { token };
}

export default function BejelujurInvitePage({
  loaderData,
}: Route.ComponentProps) {
  const { token } = loaderData;
  const deepLink = sambaskuAppDeepLink(inviteAppPath(token));

  // userAgent cuma dibaca SETELAH mount (hydration): server melihat UA
  // 'Cloudflare-Workers', klien mobile melihat UA asli. Kedua flag default
  // false saat render pertama sehingga markup server = klien.
  const [ua, setUa] = useState<string | null>(null);
  useEffect(() => {
    setUa(navigator.userAgent);
  }, []);
  const showOpenApp = ua !== null && shouldShowOpenInAppBar(ua);
  const inAppBrowser = ua !== null && isInAppBrowserUserAgent(ua);

  useEffect(() => {
    // Token tidak dikirim ke page_path/page_location GA4 (lihat
    // google-analytics: pageView rute ini di-skip). Event interaksi di
    // bawah sudah cukup untuk menghitung pembukaan undangan.
    trackEvent(AnalyticsEvents.bejelujorInviteOpen, {
      // Token opaque - bukan PII.
      has_token: 1,
    });
  }, [token]);

  return (
    <Container size="sm" py={44}>
      <Stack gap="lg">
        <Stack gap="xs">
          <Title order={1} fw={800}>
            Undangan silsilah
          </Title>
          <Text c="dimmed" size="md">
            Kamu diundang bergabung ke silsilah keluarga di SambasKu. Buka
            undangan di aplikasi untuk menerima.
          </Text>
        </Stack>

        {showOpenApp ? (
          <Alert
            variant="light"
            color="teal"
            radius="md"
            icon={<Smartphone size={18} />}
            title="Buka di aplikasi"
          >
            <Group gap="sm" wrap="wrap" align="center">
              <Text size="sm">
                Undangan silsilah hanya bisa diterima di aplikasi SambasKu.
              </Text>
              <Button
                component="a"
                href={deepLink}
                size="compact-sm"
                variant="filled"
                color="teal"
              >
                Buka SambasKu
              </Button>
            </Group>
            {inAppBrowser ? (
              <Text size="xs" c="dimmed" mt="xs">
                Kalau tombol tidak membuka app, ketuk menu browser lalu pilih
                Buka di browser / Safari, lalu coba lagi.
              </Text>
            ) : (
              <Text size="xs" c="dimmed" mt="xs">
                Atau buka tautan ini di app: {deepLink}
              </Text>
            )}
          </Alert>
        ) : (
          <Stack gap="sm">
            <Text size="sm">
              Undangan ini dibuka di perangkat tanpa aplikasi. Unduh SambasKu
              dulu, lalu buka ulang tautan undangan.
            </Text>
            <AppDownloadBadges />
          </Stack>
        )}
      </Stack>
    </Container>
  );
}
