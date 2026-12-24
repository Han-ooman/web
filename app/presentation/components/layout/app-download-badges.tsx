import { Anchor, Group, Image } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { withSambaskuUtm } from '@/presentation/utils/external-link';

const PLAY_STORE_URL = withSambaskuUtm(
  'https://play.google.com/store/apps/details?id=com.iamutaki.sambasku',
);

const APP_STORE_URL = withSambaskuUtm(
  'https://apps.apple.com/us/app/sambasku/id6841325694',
);

/** google_play.webp 250x75, app_store.png 1024x304. */
const PLAY_STORE_ASPECT = 250 / 75;
const APP_STORE_ASPECT = 1024 / 304;

/** Badge Google Play dan App Store. */
export function AppDownloadBadges({ h = 36 }: { h?: number }) {
  const { t } = useTranslation();
  const playW = Math.round(h * PLAY_STORE_ASPECT);
  const appStoreW = Math.round(h * APP_STORE_ASPECT);

  return (
    <Group gap="xs" wrap="nowrap">
      <Anchor
        href={PLAY_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        underline="never"
        aria-label={t('common_getAppAria')}
        style={{ cursor: 'pointer' }}
      >
        <Image
          src="/google_play.webp"
          alt={t('common_getOnGooglePlay')}
          h={h}
          w={playW}
          fit="contain"
          decoding="async"
          style={{ cursor: 'pointer' }}
        />
      </Anchor>
      <Anchor
        href={APP_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        underline="never"
        aria-label={t('common_getAppStoreAria')}
        style={{ cursor: 'pointer' }}
      >
        <Image
          src="/app_store.png"
          alt={t('common_getOnAppStore')}
          h={h}
          w={appStoreW}
          fit="contain"
          decoding="async"
          style={{ cursor: 'pointer' }}
        />
      </Anchor>
    </Group>
  );
}
