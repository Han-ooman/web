import { Suspense, lazy, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Anchor, Box, Burger, Container, Group } from '@mantine/core';
import { MessagesSquare } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ThemeToggle } from '../theme-toggle';
import { AppDownloadBadges } from './app-download-badges';
import { Logo } from './logo';
import { LanguageSwitcher } from './language-switcher';
import { primaryNavItems } from './primary-nav-items';
import { useLocalePath } from '@/application/i18n/use-locale';
import { stripLocalePrefix } from '@/application/i18n/locales';

const MobileDrawer = lazy(() => import('./mobile-drawer'));

export function Header() {
  const location = useLocation();
  const [menuOpened, setMenuOpened] = useState(false);
  const { t } = useTranslation();
  const lp = useLocalePath();

  const isActive = (bare: string) => {
    const { path } = stripLocalePrefix(location.pathname);
    if (bare === '/') return path === '/' || path === '';
    return path === bare || path.startsWith(`${bare}/`);
  };

  const navItems = [
    ...primaryNavItems(t, lp),
    {
      to: lp('/ruang-diskusi'),
      bare: '/ruang-diskusi',
      label: t('nav_ask'),
      icon: MessagesSquare,
    },
  ];

  return (
    <Box className="app-topbar">
      <Container size="lg" h={64} px="md">
        <Group h={64} justify="space-between" wrap="nowrap" gap="md">
          <Group gap="md" wrap="nowrap">
            <Anchor
              component={Link}
              to={lp('/')}
              underline="never"
              aria-label={t('nav_homeAria')}
              style={{ cursor: 'pointer' }}
            >
              <Logo h={36} eager />
            </Anchor>

            <Group gap={4} visibleFrom="md" wrap="nowrap">
              {navItems.map((item) => (
                <Link
                  key={item.bare}
                  to={item.to}
                  className="app-nav-item"
                  data-active={isActive(item.bare) ? 'true' : undefined}
                >
                  <item.icon size={16} strokeWidth={2} />
                  <span>{item.label}</span>
                </Link>
              ))}
            </Group>
          </Group>

          <Group gap="xs" wrap="nowrap">
            <LanguageSwitcher />
            <Box visibleFrom="md">
              <AppDownloadBadges h={32} />
            </Box>
            <ThemeToggle />
            <Box hiddenFrom="md">
              <Burger
                opened={menuOpened}
                onClick={() => setMenuOpened((v) => !v)}
                aria-label={t('nav_openMenu')}
                size="sm"
              />
            </Box>
          </Group>
        </Group>

        {menuOpened && (
          <Suspense fallback={null}>
            <MobileDrawer opened={menuOpened} onClose={() => setMenuOpened(false)} />
          </Suspense>
        )}
      </Container>
    </Box>
  );
}
