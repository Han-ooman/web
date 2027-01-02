import { ActionIcon, Menu, Stack, Text, UnstyledButton } from '@mantine/core';
import { Check } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  APP_LOCALES,
  getLocaleConfig,
  type AppLocale,
  swapLocalePath,
} from '@/application/i18n/locales';
import { useLocale } from '@/application/i18n/use-locale';
import {
  AnalyticsEvents,
  trackEvent,
} from '@/infrastructure/analytics/analytics';

function useLocaleSwitch() {
  const locale = useLocale();
  const navigate = useNavigate();
  const location = useLocation();
  const current = getLocaleConfig(locale);

  const onSelect = (next: AppLocale) => {
    if (next === locale) return;
    trackEvent(AnalyticsEvents.localeChange, {
      from: locale,
      to: next,
    });
    navigate(swapLocalePath(location.pathname, location.search, next));
  };

  return { locale, current, onSelect };
}

function LanguageRow({
  item,
  selected,
}: {
  item: (typeof APP_LOCALES)[number];
  selected: boolean;
}) {
  return (
    <span className="language-row" data-selected={selected}>
      <span className="language-code">{item.shortLabel}</span>
      <span>{item.label}</span>
      {selected && <Check size={18} aria-hidden />}
    </span>
  );
}

export function LanguageSwitcher() {
  const { t } = useTranslation();
  const { locale, current, onSelect } = useLocaleSwitch();

  return (
    <Menu
      shadow="md"
      width={244}
      position="bottom-end"
      offset={10}
      keepMounted={false}
    >
      <Menu.Target>
        <ActionIcon
          variant="default"
          size="lg"
          radius="xl"
          title={t('nav_languageSwitcher')}
          aria-label={current.shortLabel + ' · ' + t('nav_languageSwitcher') + ' · ' + current.label}
        >
          {current.shortLabel}
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown className="language-menu" p={8}>
        <Text size="xs" c="dimmed" px={10} pt={4} pb={8} fw={600}>
          {t('nav_languageSwitcher')}
        </Text>
        {APP_LOCALES.map((item) => (
          <Menu.Item
            key={item.code}
            p={0}
            onClick={() => onSelect(item.code)}
            aria-current={item.code === locale ? 'true' : undefined}
          >
            <LanguageRow item={item} selected={item.code === locale} />
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}

export function LanguageSwitcherPanel({ onPicked }: { onPicked?: () => void }) {
  const { t } = useTranslation();
  const { locale, onSelect } = useLocaleSwitch();
  return (
    <Stack gap={6}>
      <Text size="xs" c="dimmed" fw={600}>
        {t('nav_language')}
      </Text>
      {APP_LOCALES.map((item) => (
        <UnstyledButton
          key={item.code}
          aria-pressed={item.code === locale}
          onClick={() => {
            onSelect(item.code);
            onPicked?.();
          }}
        >
          <LanguageRow item={item} selected={item.code === locale} />
        </UnstyledButton>
      ))}
    </Stack>
  );
}
