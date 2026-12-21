import { useEffect, useState } from 'react';
import { Alert, Anchor, Button, Group, Text } from '@mantine/core';
import { Smartphone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  isInAppBrowserUserAgent,
  sambaskuAppDeepLink,
  sambaskuAppPathForPublicEntity,
  shouldShowOpenInAppBar,
  type PublicWebDeepEntity,
} from '@/presentation/utils/open-in-app';

type OpenInAppBarProps = {
  entity: PublicWebDeepEntity;
  slug: string;
};

export function OpenInAppBar({ entity, slug }: OpenInAppBarProps) {
  const { t } = useTranslation();
  const appPath = sambaskuAppPathForPublicEntity(entity, slug);
  const deepLink = sambaskuAppDeepLink(appPath);

  // userAgent cuma dibaca SETELAH mount: server melihat UA 'Cloudflare-Workers'
  // sedangkan klien mobile melihat UA asli. Membacanya saat render membuat
  // markup server vs klien beda (hydration mismatch, React 19).
  const [ua, setUa] = useState<string | null>(null);
  useEffect(() => {
    setUa(navigator.userAgent);
  }, []);
  if (ua === null) return null;
  if (!shouldShowOpenInAppBar(ua)) return null;
  const inAppBrowser = isInAppBrowserUserAgent(ua);

  return (
    // data-nosnippet: banner ini muncul di Googlebot smartphone dan sempat
    // dipakai Google sebagai deskripsi sitelink halaman kata.
    <Alert
      data-nosnippet
      variant="light"
      color="teal"
      radius="md"
      icon={<Smartphone size={18} />}
      title={t('openInApp_title')}
    >
      <Group gap="sm" wrap="wrap" align="center">
        <Text size="sm">{t('openInApp_body')}</Text>
        <Button
          component="a"
          href={deepLink}
          size="compact-sm"
          variant="filled"
          color="teal"
        >
          {t('openInApp_cta')}
        </Button>
      </Group>
      {inAppBrowser ? (
        <Text size="xs" c="dimmed" mt="xs">
          {t('openInApp_whatsappHint')}
        </Text>
      ) : (
        <Text size="xs" c="dimmed" mt="xs">
          {t('openInApp_fallback')}{' '}
          <Anchor href={deepLink} size="xs" fw={500}>
            {deepLink}
          </Anchor>
        </Text>
      )}
    </Alert>
  );
}