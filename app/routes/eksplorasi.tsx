import { Link } from "react-router";
import {
  Anchor,
  Card,
  Container,
  Group,
  Image,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import { BookOpen, Compass, MessagesSquare, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Route } from "./+types/eksplorasi";
import { buildMetaTags } from "@/application/utils/seo";
import {
  DEFAULT_LOCALE,
  isAppLocale,
  localePath,
} from "@/application/i18n/locales";
import { getFixedT } from "@/application/i18n/i18n-instance";
import { useLocalePath } from "@/application/i18n/use-locale";
/**
 * Halaman Eksplorasi: hub kategori konten web (grid ala tab Eksplorasi di
 * aplikasi mobile). Kartu yang punya padanan di mobile memakai SVG yang sama.
 * Kamus, pencarian, dan diskusi tetap Lucide.
 */
export function meta({ params }: Route.MetaArgs) {
  const locale = isAppLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const t = getFixedT(locale);
  return buildMetaTags({
    title: t("explore_title"),
    description: t("explore_description"),
    path: localePath(locale, "/eksplorasi"),
    locale,
  });
}
export default function EksplorasiPage() {
  const { t } = useTranslation();
  const lp = useLocalePath();
  const cards = [
    {
      to: lp("/words"),
      icon: BookOpen,
      title: t("explore_cardWords"),
      desc: t("explore_cardWordsDesc"),
      color: "teal",
    },
    {
      to: lp("/wisata"),
      iconSrc: "/explore-icons/wisata.svg",
      title: t("explore_cardWisata"),
      desc: t("explore_cardWisataDesc"),
    },
    {
      to: lp("/kuliner"),
      iconSrc: "/explore-icons/kuliner.svg",
      title: t("explore_cardKuliner"),
      desc: t("explore_cardKulinerDesc"),
    },
    {
      to: lp("/acara"),
      iconSrc: "/explore-icons/acara.svg",
      title: t("explore_cardEvent"),
      desc: t("explore_cardEventDesc"),
    },
    {
      to: lp("/usaha"),
      iconSrc: "/explore-icons/usaha.svg",
      title: t("explore_cardUsaha"),
      desc: t("explore_cardUsahaDesc"),
    },
    {
      to: lp("/ensiklopedia"),
      iconSrc: "/explore-icons/ensiklopedia.svg",
      title: t("explore_cardEncyclopedia"),
      desc: t("explore_cardEncyclopediaDesc"),
    },
    {
      to: lp("/layanan"),
      iconSrc: "/explore-icons/layanan.svg",
      title: t("explore_cardLayanan"),
      desc: t("explore_cardLayananDesc"),
    },
    {
      to: lp("/search"),
      icon: Search,
      title: t("explore_cardSearch"),
      desc: t("explore_cardSearchDesc"),
      color: "violet",
    },
    {
      to: lp("/ruang-diskusi"),
      icon: MessagesSquare,
      title: t("explore_cardDiskusi"),
      desc: t("explore_cardDiskusiDesc"),
      color: "orange",
    },
  ];
  return (
    <Container size="lg" py="xl">
      <Stack gap="lg">
        <Stack gap="xs">
          <Group gap="xs">
            <ThemeIcon variant="light" size="md" radius="sm">
              <Compass size={16} />
            </ThemeIcon>
            <Title order={1} size="h2">
              {t("explore_heading")}
            </Title>
          </Group>
          <Text size="sm" c="dimmed" maw={640}>
            {t("explore_intro")}
          </Text>
        </Stack>

        <SimpleGrid cols={{ base: 1, xs: 2, md: 3 }} spacing="md">
          {cards.map((c) => (
            <ExploreCard key={c.title} {...c} />
          ))}
        </SimpleGrid>
      </Stack>
    </Container>
  );
}
function ExploreCard({
  to,
  icon: Icon,
  iconSrc,
  title,
  desc,
  color,
}: {
  to: string;
  icon?: typeof Compass;
  iconSrc?: string;
  title: string;
  desc: string;
  color?: string;
}) {
  return (
    <Card
      component={Link}
      to={to}
      withBorder
      padding="md"
      radius="md"
      shadow="none"
    >
      <Card.Section component="div">
        <Stack
          align="center"
          justify="center"
          h={140}
          bg={iconSrc ? undefined : `var(--mantine-color-${color}-0)`}
        >
          {iconSrc ? (
            <Image src={iconSrc} alt="" w={104} h={104} fit="contain" />
          ) : (
            Icon && (
              <Icon
                size={64}
                strokeWidth={1.6}
                style={{ color: `var(--mantine-color-${color}-6)` }}
              />
            )
          )}
        </Stack>
      </Card.Section>
      <Stack gap={4} pt="md">
        <Text size="lg" fw={700} lh={1.3}>
          {title}
        </Text>
        <Text size="sm" c="dimmed" lineClamp={2}>
          {desc}
        </Text>
      </Stack>
    </Card>
  );
}
export function ErrorBoundary() {
  return (
    <Container size="md" py={44}>
      <Stack align="center" gap="sm" maw={420} mx="auto">
        <Title order={1} fw={800} size="h3">
          Terjadi kesalahan
        </Title>
        <Anchor component={Link} to="/">
          Kembali ke beranda
        </Anchor>
      </Stack>
    </Container>
  );
}
