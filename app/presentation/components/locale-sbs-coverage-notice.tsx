import { Alert, Text } from '@mantine/core';
import { Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { AppLocale } from '@/application/i18n/locales';

type LocaleSbsCoverageNoticeProps = {
  locale: AppLocale;
};

/** Hanya `/id-SBS`: jelaskan katalog UI sementara = Bahasa Indonesia. */
export function LocaleSbsCoverageNotice({ locale }: LocaleSbsCoverageNoticeProps) {
  const { t } = useTranslation();
  if (locale !== 'id-SBS') return null;

  return (
    <Alert variant="light" color="blue" radius="md" icon={<Info size={18} />}>
      <Text size="sm">{t('locale_sbsCoverageNotice_body')}</Text>
    </Alert>
  );
}