import type { TFunction } from 'i18next';
import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  Code2,
  Compass,
  HelpCircle,
  MessagesSquare,
  PlusCircle,
  Search,
} from 'lucide-react';

type LocalePath = (path?: string, search?: string) => string;

export type PrimaryNavItem = {
  to: string;
  bare: string;
  label: string;
  icon: LucideIcon;
};

/**
 * Nav chrome: lima menu utama (Kamus, Eksplorasi, Ruang Diskusi, FAQ,
 * API publik) dengan label yang sama seperti HOME_NAV_HUBS, lalu utilitas
 * (Cari, Daftarkan). Label header = sinyal terkuat untuk sitelinks Google,
 * jadi jangan disingkat (mis. "A-Z") supaya cocok dengan judul halamannya.
 * Wisata/kuliner via Eksplorasi.
 */
export function primaryNavItems(
  t: TFunction,
  lp: LocalePath,
): PrimaryNavItem[] {
  return [
    {
      to: lp('/words'),
      bare: '/words',
      label: t('explore_cardWords'),
      icon: BookOpen,
    },
    {
      to: lp('/eksplorasi'),
      bare: '/eksplorasi',
      label: t('explore_heading'),
      icon: Compass,
    },
    {
      to: lp('/ruang-diskusi'),
      bare: '/ruang-diskusi',
      label: t('explore_cardDiskusi'),
      icon: MessagesSquare,
    },
    { to: lp('/faq'), bare: '/faq', label: t('nav_faq'), icon: HelpCircle },
    {
      to: lp('/api-publik'),
      bare: '/api-publik',
      label: t('nav_apiPublik'),
      icon: Code2,
    },
    { to: lp('/search'), bare: '/search', label: t('nav_search'), icon: Search },
    {
      to: lp('/kontribusi', '?from=nav'),
      bare: '/kontribusi',
      label: t('nav_contribute'),
      icon: PlusCircle,
    },
  ];
}
