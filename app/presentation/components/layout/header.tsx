import { Suspense, lazy, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { ActionIcon, Anchor, Box, Container, Group, Tooltip } from '@mantine/core';
import { Menu, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ThemeToggle } from '../theme-toggle';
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

  // Desktop: menu utama + Daftarkan sebagai teks; Cari jadi ikon di kanan.
  // Badge unduh aplikasi tidak di header (sudah ada di beranda) supaya lima
  // menu utama muat tanpa disingkat.
  const navItems = primaryNavItems(t, lp).filter(
    (item) => item.bare !== '/search',
  );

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

            <Group gap={4} visibleFrom="lg" wrap="nowrap">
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

          <Group className="header-tools" gap="xs" wrap="nowrap">
            <LanguageSwitcher />
            <Tooltip label={t('nav_search')} position="bottom-end">
              <ActionIcon
                component={Link}
                to={lp('/search')}
                variant="default"
                size="lg"
                aria-label={t('nav_search')}
              >
                <Search size={18} />
              </ActionIcon>
            </Tooltip>
            <ThemeToggle />
            <Box hiddenFrom="lg">
              <ActionIcon variant="subtle" color="gray"
                aria-expanded={menuOpened}
                onClick={() => setMenuOpened((v) => !v)}
                aria-label={t('nav_openMenu')}
                size="lg"
              >
                {menuOpened ? <X size={22} /> : <Menu size={22} />}
              </ActionIcon>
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
