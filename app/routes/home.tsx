import { Link } from "react-router";
import {
  Anchor,
  Badge,
  Box,
  Button,
  Card,
  Container,
  Divider,
  Flex,
  Group,
  Image,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Compass,
  HelpCircle,
  MessagesSquare,
  PlusCircle,
  Sparkles,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Route } from "./+types/home";
import {
  HOME_NAV_HUBS,
  buildHomeJsonLd,
  buildMetaTags,
} from "../application/utils/seo";
import { env } from "../infrastructure/config/env";
import { LetterPad } from "../presentation/components/word/letter-pad";
import { SearchBar } from "../presentation/components/word/search-bar";
import { WordOfTheDaySection } from "../presentation/components/word/word-of-the-day-section";
import { AppDownloadBadges } from "../presentation/components/layout/app-download-badges";
import {
  DEFAULT_LOCALE,
  isAppLocale,
  localePath,
} from "@/application/i18n/locales";
import { getFixedT } from "@/application/i18n/i18n-instance";
import { useLocalePath } from "@/application/i18n/use-locale";
import { withSambaskuUtm } from "@/presentation/utils/external-link";

export function meta({ params }: Route.MetaArgs) {
  const locale = isAppLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const t = getFixedT(locale);
  return [
    ...buildMetaTags({
      title: t("seo_homeTitle"),
      description: t("seo_homeDescription"),
      path: localePath(locale, "/"),
      locale,
      image: `${env.appUrl}/og/home`,
      imageWidth: 1200,
      imageHeight: 630,
      imageAlt: t("seo_homeTitle"),
    }),
    ...(env.isProd ? [{ "script:ld+json": buildHomeJsonLd(locale) }] : []),
  ];
}

/** Tanpa subrequest API: HTML hero bisa di-cache/paint cepat untuk LCP. */
export function loader(_args: Route.LoaderArgs) {
  return null;
}

const WHATSAPP_GROUP_URL = withSambaskuUtm(
  "https://chat.whatsapp.com/Kw64lxFEGXfK5gw6T6GEoN?mode=gi_t",
);

const HUB_META: Record<
  string,
  { icon?: typeof Compass; iconSrc?: string; color?: string }
> = {
  "/ruang-diskusi": { icon: MessagesSquare, color: "orange" },
  "/eksplorasi": { icon: Compass, color: "blue" },
  "/words": { icon: BookOpen, color: "teal" },
  "/wisata": { iconSrc: "/explore-icons/wisata.svg" },
  "/kuliner": { iconSrc: "/explore-icons/kuliner.svg" },
  "/faq": { icon: HelpCircle, color: "violet" },
  "/api-publik": { icon: Code2, color: "indigo" },
};

export default function Home() {
  const { t } = useTranslation();
  const lp = useLocalePath();

  return (
    <Container size="lg" py="xl">
      <Stack gap="xl">
        <Box className="home-hero-banner" p={{ base: "lg", sm: "xl" }}>
          <Flex
            direction={{ base: "column", md: "row" }}
            align={{ base: "stretch", md: "center" }}
            justify="space-between"
            gap="xl"
          >
            <Stack gap="md" style={{ flex: 1 }} maw={620}>
              <Badge
                variant="light"
                color="yellow"
                leftSection={<Sparkles size={13} />}
                size="sm"
                w="fit-content"
              >
                {t("home_badge")}
              </Badge>

              <Title order={1} fw={800}>
                {t("home_title")}
              </Title>

              <Text c="dimmed" size="md" maw={540}>
                {t("home_subtitle")}
              </Text>

              <SearchBar autoFocus />

              <Group gap="sm">
                <Button
                  component={Link}
                  to={lp("/kontribusi", "?from=home_hero")}
                  size="sm"
                  leftSection={<PlusCircle size={16} />}
                >
                  {t("home_ctaButton")}
                </Button>
                <Button
                  component={Link}
                  to={lp("/eksplorasi")}
                  variant="light"
                  size="sm"
                  rightSection={<ArrowRight size={15} />}
                >
                  {t("explore_heading")}
                </Button>
              </Group>
            </Stack>

            <Box
              visibleFrom="md"
              className="home-hero-mascot-wrap"
              style={{ flexShrink: 0 }}
            >
              {/* source media = md. Di bawah itu tidak ada URL, jadi file tidak diminta. */}
              <picture>
                <source
                  media="(min-width: 62em)"
                  srcSet="/mascot-sambasku.webp"
                  type="image/webp"
                />
                <img
                  alt={t("common_brand")}
                  height={320}
                  decoding="async"
                  style={{
                    position: "relative",
                    zIndex: 1,
                    height: 320,
                    width: "auto",
                  }}
                />
              </picture>
              <Box className="home-hero-mascot-shadow" aria-hidden />
            </Box>
          </Flex>
        </Box>

        <Stack gap="sm">
          <Group justify="space-between" align="center">
            <Title order={2} size="h5" fw={700}>
              {t("home_hubsHeading")}
            </Title>
            <Anchor component={Link} to={lp("/eksplorasi")} size="xs" fw={600}>
              {t("explore_heading")}
            </Anchor>
          </Group>
          <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="md">
            {HOME_NAV_HUBS.map((hub) => {
              const meta = HUB_META[hub.bare] ?? {
                icon: Compass,
                color: "blue",
              };
              const Icon = meta.icon;
              return (
                <Card
                  key={hub.bare}
                  component={Link}
                  to={lp(hub.bare)}
                  withBorder
                  radius="lg"
                  padding="md"
                  className="home-hub-card"
                >
                  <Group justify="space-between" wrap="nowrap">
                    <Group gap="sm" wrap="nowrap">
                      {meta.iconSrc ? (
                        <Image
                          src={meta.iconSrc}
                          alt=""
                          w={36}
                          h={36}
                          fit="contain"
                        />
                      ) : (
                        Icon && (
                          <ThemeIcon
                            variant="light"
                            color={meta.color}
                            size="lg"
                            radius="md"
                          >
                            <Icon size={18} />
                          </ThemeIcon>
                        )
                      )}
                      <Text size="sm" fw={600} lineClamp={1}>
                        {t(hub.labelKey)}
                      </Text>
                    </Group>
                    <ArrowRight
                      size={15}
                      style={{
                        color: "var(--mantine-color-dimmed)",
                        flexShrink: 0,
                      }}
                    />
                  </Group>
                </Card>
              );
            })}
          </SimpleGrid>
        </Stack>

        <WordOfTheDaySection />

        <Card withBorder radius="lg" padding="lg">
          <Stack gap="md">
            <Group justify="space-between">
              <Title order={2} size="h5" fw={700}>
                {t("home_azHeading")}
              </Title>
              <Anchor
                component={Link}
                to={lp("/words")}
                size="xs"
                fw={600}
                py={4}
              >
                {t("home_viewAllWords")}
              </Anchor>
            </Group>

            <LetterPad />
          </Stack>
        </Card>

        <Stack gap="sm">
          <Title order={2} size="h5" c="dimmed" tt="uppercase" fw={600}>
            {t("home_joinHeading")}
          </Title>

          <Card withBorder padding="md" radius="md">
            <Stack gap="md">
              <Flex
                direction={{ base: "column", sm: "row" }}
                align={{ base: "stretch", sm: "center" }}
                justify={{ base: "flex-start", sm: "space-between" }}
                wrap="wrap"
                gap="md"
              >
                <Group gap="sm" wrap="nowrap" maw={480}>
                  <PlusCircle size={22} style={{ flexShrink: 0 }} />
                  <Stack gap={2}>
                    <Text size="sm" fw={600}>
                      {t("home_ctaTitle")}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {t("home_ctaBody")}
                    </Text>
                  </Stack>
                </Group>
                <Flex justify="center">
                  <Button
                    component={Link}
                    to={lp("/kontribusi", "?from=home_join")}
                    variant="light"
                    size="compact-sm"
                    leftSection={<PlusCircle size={16} />}
                  >
                    {t("home_ctaButton")}
                  </Button>
                </Flex>
              </Flex>

              <Divider />

              <Flex
                direction={{ base: "column", sm: "row" }}
                align={{ base: "stretch", sm: "center" }}
                justify={{ base: "flex-start", sm: "space-between" }}
                wrap="wrap"
                gap="md"
              >
                <Group gap="sm" wrap="nowrap" maw={480}>
                  <MessagesSquare size={22} style={{ flexShrink: 0 }} />
                  <Stack gap={2}>
                    <Text size="sm" fw={600}>
                      {t("home_askTitle")}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {t("home_askBody")}{" "}
                      <Anchor
                        component={Link}
                        to={lp("/ruang-diskusi")}
                        size="xs"
                      >
                        {t("home_askFeedLink")}
                      </Anchor>
                    </Text>
                  </Stack>
                </Group>
                <Flex justify="center">
                  <AppDownloadBadges h={36} />
                </Flex>
              </Flex>

              <Divider />

              <Group
                justify="space-between"
                align="center"
                gap="md"
                wrap="wrap"
              >
                <Group gap="sm" wrap="nowrap" maw={400} style={{ flex: 1 }}>
                  <Image
                    src="/whatsapp.svg"
                    alt=""
                    h={22}
                    w={22}
                    fit="contain"
                    decoding="async"
                    aria-hidden
                    style={{ flexShrink: 0 }}
                  />
                  <Stack gap={2}>
                    <Text size="sm" fw={600}>
                      {t("home_waTitle")}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {t("home_waBody")}
                    </Text>
                    <Anchor
                      href={WHATSAPP_GROUP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      size="xs"
                      c="green"
                      fw={500}
                      w="fit-content"
                    >
                      {t("home_waButton")}
                    </Anchor>
                  </Stack>
                </Group>
                <Anchor
                  href={WHATSAPP_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  underline="never"
                  aria-label={t("home_waButton")}
                >
                  <Paper
                    withBorder
                    p={6}
                    radius="sm"
                    className="whatsapp-group-qr-frame"
                  >
                    <Image
                      src="/whatsapp-group-qr.svg"
                      alt={t("home_waQrAlt")}
                      h={112}
                      w={112}
                      fit="contain"
                      decoding="async"
                    />
                  </Paper>
                </Anchor>
              </Group>
            </Stack>
          </Card>
        </Stack>

        <Stack gap="sm">
          <Title order={2} size="h4" fw={700}>
            {t("home_aboutHeading")}
          </Title>
          <Text size="sm" c="dimmed">
            {t("home_aboutBody")}
          </Text>
          <Group gap="md">
            <Anchor component={Link} to={lp("/words")} size="sm" fw={500}>
              {t("home_examplesMore")}
            </Anchor>
            <Anchor component={Link} to={lp("/faq")} size="sm" fw={500}>
              {t("home_aboutFaqLink")}
            </Anchor>
          </Group>
        </Stack>
      </Stack>
    </Container>
  );
}
