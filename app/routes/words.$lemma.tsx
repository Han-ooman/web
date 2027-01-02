import { useEffect, useRef } from 'react';
import { useLoaderData, useNavigation, Link, useLocation } from 'react-router';
import {
  Anchor,
  Badge,
  Blockquote,
  Box,
  Button,
  Card,
  Code,
  Container,
  Divider,
  Group,
  Paper,
  Skeleton,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  Layers,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { Route } from './+types/words.$lemma';
import { redirect } from 'react-router';
import { getWordByLemma, getWordDetail } from '@/application/use-cases/word.use-case';
import { groupRelations } from '@/domain/lemma-relations';
import { buildMetaTags, buildWordJsonLd, buildWordSeoCopy } from '@/application/utils/seo';
import { env } from '@/infrastructure/config/env';
import { displayImageUrl } from '@/presentation/utils/display-image-url';
import { pickSafePrimaryImageUrl } from '@/domain/image-content-warnings';
import { WordTypeBadge } from '@/presentation/components/word/word-type-badge';
import { UsageLabelsBadges } from '@/presentation/components/word/usage-labels-badges';
import { WordImagesGallery } from '@/presentation/components/word/word-images-gallery';
import { OpenInAppBar } from '@/presentation/components/open-in-app-bar';
import { WordOgCard } from '@/presentation/components/word/word-og-card';
import { SearchBar } from '@/presentation/components/word/search-bar';
import { VerifierMark } from '@/presentation/components/verifier-mark';
import '@/presentation/styles/fonts-italic.css';
import { WordAudioPlayer } from '@/presentation/components/word/pronunciation-player';
import { formatWordClass } from '@/application/utils/formatters';
import {
  DEFAULT_LOCALE,
  isAppLocale,
  localePath,
  stripLocalePrefix,
} from '@/application/i18n/locales';
import { getFixedT } from '@/application/i18n/i18n-instance';
import { useLocale, useLocalePath } from '@/application/i18n/use-locale';
import { useTranslation } from 'react-i18next';
import {
  AnalyticsEvents,
  trackEvent,
} from '@/infrastructure/analytics/analytics';
import { recordWordViewOnce } from '@/domain/word-view-beacon';
import { sendWordView } from '@/domain/words';
import { RelatedSection } from '@/presentation/components/related-section';

export function meta({ loaderData, params }: Route.MetaArgs) {
  const locale = isAppLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const tWord = getFixedT(locale);
  if (!loaderData?.word) {
    return buildMetaTags({
      title: tWord('word_notFoundTitle'),
      description: tWord('word_notFoundBody'),
      path: localePath(locale, '/words'),
      locale,
    });
  }

  const { word } = loaderData;
  const { title, description } = buildWordSeoCopy(word, locale);
  const rawImage = pickSafePrimaryImageUrl(word.images);
  // Kartu OG dinamis saat tidak ada gambar kata yang aman (pengganti
  // fallback logo.png dari buildMetaTags).
  const primaryImage = rawImage
    ? displayImageUrl(rawImage, { width: 1200 })
    : `${env.appUrl}/og/words/${encodeURIComponent(word.lemma)}`;

  return buildMetaTags({
    title,
    description,
    path: localePath(locale, `/words/${encodeURIComponent(word.lemma)}`),
    image: primaryImage,
    type: 'article',
    locale,
    noindexAlways: !word.is_verified,
  });
}

// ULID Crockford base32 - 26 karakter. URL lama /words/<ulid> masih
// beredar (backlink/search engine) → 301 permanen ke /words/<lemma>.
const ULID_RE = /^[0-9A-HJKMNP-TV-Z]{26}$/i;

export async function loader({ params, request }: Route.LoaderArgs) {
  const { lemma } = params;
  const locale = isAppLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  if (!lemma) {
    throw new Response('Lemma kata tidak valid', { status: 400 });
  }

  try {
    if (ULID_RE.test(lemma)) {
      const word = await getWordDetail(lemma, request.signal);
      if ((word.meanings ?? []).length === 0) {
        throw new Response('Kata tidak ditemukan', { status: 404 });
      }
      throw redirect(
        localePath(locale, `/words/${encodeURIComponent(word.lemma)}`),
        301,
      );
    }
    const word = await getWordByLemma(lemma, request.signal);
    if ((word.meanings ?? []).length === 0) {
      throw new Response('Kata tidak ditemukan', { status: 404 });
    }
    return { word };
  } catch (error) {
    // Redirect 301 dan 400/404 eksplisit lolos. Sisanya (timeout, API mati,
    // bug kode) jadi 503 - jangan dipojokkan jadi 404 + negative cache
    // (pola acara.$slug / encyclopedia.$slug).
    if (error instanceof Response) throw error;
    if ((error as { statusCode?: number }).statusCode === 404) {
      throw new Response('Kata tidak ditemukan', { status: 404 });
    }
    throw new Response('Gagal memuat kata', { status: 503 });
  }
}


// Parity API/mobile `isVerifierRole`.
const VERIFIER_ROLES = ['admin', 'editor', 'root', 'reviewer'];
const isVerifierRole = (role?: string | null) =>
  !!role && VERIFIER_ROLES.includes(role);

function attributionLabel(person: {
  username: string;
  display_name?: string;
}): string {
  const name = person.display_name?.trim();
  return name || person.username;
}

export default function WordDetailPage() {
  const { word } = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const location = useLocation();
  const { t } = useTranslation();
  const lp = useLocalePath();
  const locale = useLocale();
  const trackedOpen = useRef<string | null>(null);

  useEffect(() => {
    if (trackedOpen.current === word.id) return;
    trackedOpen.current = word.id;
    const stateSource =
      location.state &&
      typeof location.state === 'object' &&
      'analyticsSource' in location.state &&
      typeof (location.state as { analyticsSource?: unknown }).analyticsSource ===
        'string'
        ? (location.state as { analyticsSource: string }).analyticsSource
        : undefined;
    trackEvent(AnalyticsEvents.wordOpen, {
      word_id: word.id,
      source: stateSource ?? 'direct',
    });
    recordWordViewOnce(word.lemma, sendWordView);
  }, [word.id, word.lemma, location.state]);

  // Saat pindah ke kata terkait (route sama, :id beda) loader berjalan -
  // tampilkan skeleton agar data kata lama tidak tampil sesaat.
  const navBare = navigation.location
    ? stripLocalePrefix(navigation.location.pathname).path
    : '';
  const isLoadingRelated =
    navigation.state === 'loading' &&
    navBare !== '/words' &&
    navBare.startsWith('/words/');

  if (isLoadingRelated) {
    return (
      <Container size="sm" py="xl">
        <Stack gap="lg">
          <Skeleton height={44} width="45%" radius="md" />
          <Skeleton height={18} width="70%" radius="sm" />
          <Skeleton height={140} radius="md" />
          <Skeleton height={140} radius="md" />
        </Stack>
      </Container>
    );
  }

  const jsonLd = buildWordJsonLd(word, locale);

  return (
    <Container size="sm" py="xl">
      {/* Inject Schema.org JSON-LD untuk search engine - HANYA produksi
          (staging noindex). ponytail: escape "<" mencegah tag </script>
          nyelinap dari data API. */}
      {env.isProd && word.is_verified && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />
      )}

      <Stack gap="lg">
        {/* Breadcrumb SSR - selaras BreadcrumbList JSON-LD */}
        <Group gap={6} wrap="wrap">
          <Anchor component={Link} to={lp('/')} size="xs" c="dimmed">
            {t('word_homeCrumb')}
          </Anchor>
          <Text size="xs" c="dimmed">
            /
          </Text>
          <Anchor component={Link} to={lp('/words')} size="xs" c="dimmed">
            {t('word_wordsCrumb')}
          </Anchor>
          <Text size="xs" c="dimmed">
            /
          </Text>
          <Text size="xs" fw={500}>
            {word.lemma}
          </Text>
        </Group>

        <Group gap="md">
          <Button
            component={Link}
            to={lp('/words')}
            variant="subtle"
            size="compact-sm"
            leftSection={<ArrowLeft size={15} />}
          >
            {t('word_backToList')}
          </Button>
        </Group>

        {/* Entry point pencarian: user bisa pindah kata tanpa balik ke home/daftar. */}
        <SearchBar />

        <OpenInAppBar entity="words" slug={word.lemma} />

        {/* Main Word Header */}
        <Stack gap="sm">
          <Stack gap="xs">
            <Group gap="sm" align="center" wrap="wrap">
              <Title order={1} fw={800}>
                {word.lemma}
              </Title>
              {(() => {
                const meanings = word.meanings ?? [];
                const verifiedCount = meanings.filter((m) => m.is_verified !== false).length;
                const summary =
                  meanings.length === 0
                    ? 'pending'
                    : verifiedCount === meanings.length
                      ? 'all'
                      : verifiedCount > 0
                        ? 'partial'
                        : 'pending';
                if (summary === 'all') {
                  return (
                    <Badge
                      size="sm"
                      variant="light"
                      color="teal"
                      leftSection={<CheckCircle2 size={13} />}
                    >
                      {t('common_verified')}
                    </Badge>
                  );
                }
                if (summary === 'partial') {
                  return (
                    <Badge size="sm" variant="light" color="yellow">
                      {t('word_lemmaTrustPartial')}
                    </Badge>
                  );
                }
                return (
                  <Badge size="sm" variant="light" color="gray">
                    {t('common_pendingReview')}
                  </Badge>
                );
              })()}
              <WordTypeBadge type={word.word_type} />
              <UsageLabelsBadges labels={word.usage_labels} />
            </Group>
            {/* Teks SSR untuk query "{lemma} bahasa sambas" - jangan client-only. */}
            <Text size="sm" c="dimmed">
              {t('word_leadSentence', { lemma: word.lemma })}
            </Text>

            {/* Notasi IPA (teks) + audio multi-take dari word_audios */}
            {word.pronunciations.length > 0 && (
              <Group gap="sm" wrap="wrap">
                <Group gap={4} wrap="nowrap">
                  <Volume2 size={14} opacity={0.6} />
                  <Text size="xs" c="dimmed">
                    {t('word_pronunciationLabel')}
                  </Text>
                </Group>
                {word.pronunciations.map((p) => (
                  <Code key={p.id}>
                    {p.notation} {p.value}
                  </Code>
                ))}
              </Group>
            )}
            {(word.audios ?? []).length > 0 && (
              <Stack gap={6}>
                {(word.audios ?? []).map((a) => (
                  <WordAudioPlayer key={a.id} audio={a} wordId={word.id} />
                ))}
              </Stack>
            )}
          </Stack>

          {word.notes && (
            <Paper withBorder p="sm" radius="md">
              <Text size="xs" c="dimmed" fs="italic">
                {t('word_notesLabel')} {word.notes}
              </Text>
            </Paper>
          )}
          <Divider />
        </Stack>

        {word.images.length > 0 ? (
          <WordImagesGallery
            wordId={word.id}
            images={word.images}
            lemma={word.lemma}
          />
        ) : (
          <WordOgCard lemma={word.lemma} />
        )}

        {/* Meanings & Translations */}
        <Stack gap="md">
          <Group gap="xs">
            <BookOpen size={16} />
            <Title order={2} size="h5" c="dimmed" tt="uppercase" fw={700}>
              {t('word_meaningsHeading', { count: word.meanings.length })}
            </Title>
          </Group>

          <Stack gap="md">
            {word.meanings.map((meaning, index) => (
              <Card key={meaning.id} withBorder padding="md" radius="md" shadow="none">
                <Stack gap="sm">
                  <Group gap="xs">
                    <ThemeIcon size="xs" variant="light" radius="xl" fw={600}>
                      {index + 1}
                    </ThemeIcon>
                    {meaning.word_class && (
                      <Badge size="sm" variant="outline">
                        {formatWordClass(
                          meaning.word_class.code,
                          meaning.word_class.name,
                        )}
                      </Badge>
                    )}
                    {meaning.is_verified !== false ? (
                      <Badge
                        size="sm"
                        variant="light"
                        color="teal"
                        leftSection={<CheckCircle2 size={12} />}
                      >
                        {t('common_verified')}
                      </Badge>
                    ) : (
                      <Badge size="sm" variant="light" color="gray">
                        {t('common_pendingReview')}
                      </Badge>
                    )}
                  </Group>

                  {/* Definition */}
                  <Text size="lg" lh="md" pl={30}>
                    {meaning.definition}
                  </Text>

                  {/* Indonesian Translations - teks utuh (bukan Badge/chip)
                      supaya string panjang / impor CSV tidak terpotong ellipsis. */}
                  {meaning.translations.length > 0 && (
                    <Stack gap={4} pl={30}>
                      <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
                        {t('word_translationsLabel')}
                      </Text>
                      <Text size="md" lh="md" style={{ overflowWrap: 'anywhere' }}>
                        {meaning.translations
                          .map((tr) => tr.translation_text)
                          .join('; ')}
                      </Text>
                    </Stack>
                  )}

                  {/* Example Sentences */}
                  {meaning.examples.length > 0 && (
                    <Stack gap="sm" pl={30} pt="xs">
                      <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
                        {t('word_examplesLabel')}
                      </Text>
                      {meaning.examples.map((ex) => (
                        <Stack key={ex.id} gap={2}>
                          <Blockquote p="sm" fs="italic" bd="xs">
                            {ex.source_sentence}
                          </Blockquote>
                          {ex.target_sentence && (
                            <Text size="xs" c="dimmed" pl="md">
                              {t('word_exampleMeans')} &quot;{ex.target_sentence}&quot;
                            </Text>
                          )}
                          {(ex.audios ?? []).length > 0 && (
                            <Stack gap={4} pl="md">
                              {(ex.audios ?? []).map((a) => (
                                <WordAudioPlayer key={a.id} audio={a} wordId={word.id} />
                              ))}
                            </Stack>
                          )}
                        </Stack>
                      ))}
                    </Stack>
                  )}
                </Stack>
              </Card>
            ))}
          </Stack>
        </Stack>

        {/* CTA internal link ke Ruang Diskusi - tangkap intent "tanya terjemahan"
            yang tidak terjawab definisi (SEO + konversi diskusi). */}
        <Paper withBorder radius="md" p="md">
          <Stack gap={4}>
            <Text size="sm" fw={600}>
              {t('word_askDiscussionCtaTitle')}
            </Text>
            <Text size="sm" c="dimmed">
              {t('word_askDiscussionCtaBody', { lemma: word.lemma })}
            </Text>
            <Anchor
              component={Link}
              to={lp('/ruang-diskusi')}
              size="sm"
              fw={600}
            >
              {t('word_askDiscussionCtaButton')} <ArrowRight aria-hidden size={16} style={{ verticalAlign: 'middle' }} />
            </Anchor>
          </Stack>
        </Paper>

        {/* Relasi lemma: bentuk tidak baku, variasi, akar/turunan, sinonim. */}
        {(() => {
          const sections = groupRelations(word.related_words);
          if (sections.length === 0) return null;
          return (
            <Stack gap="md">
              <Divider />
              {sections.map((section) => (
                <Stack gap="xs" key={section.type}>
                  <Group gap="xs">
                    <Sparkles size={16} />
                    <Title order={2} size="h5" c="dimmed" tt="uppercase" fw={700}>
                      {section.label}
                    </Title>
                  </Group>
                  <Group gap="xs">
                    {section.items.map((rel) => (
                      <Badge
                        key={rel.word_id}
                        component={Link}
                        to={lp(`/words/${encodeURIComponent(rel.lemma)}`)}
                        state={{ analyticsSource: 'related' }}
                        size="lg"
                        variant="outline"
                      >
                        {rel.lemma}
                      </Badge>
                    ))}
                  </Group>
                </Stack>
              ))}
            </Stack>
          );
        })()}

        <RelatedSection items={word.related ?? []} fromKind="word" />

        {/* PRD relasi-lemma 8.3: kelompok makna. */}
        {(word.meaning_groups ?? []).length > 0 && (
          <Stack gap="md">
            <Divider />
            {(word.meaning_groups ?? []).map((group, index) => (
              <Stack gap="xs" key={group.group_id}>
                <Group gap="xs">
                  <BookOpen size={16} />
                  <Title
                    order={2}
                    size="h5"
                    c="dimmed"
                    tt="uppercase"
                    fw={700}
                  >
                    {(word.meaning_groups ?? []).length > 1
                      ? group.name
                      : t('word_meaningGroupTitle')}
                  </Title>
                </Group>
                {index === 0 && group.description ? (
                  <Text size="sm" c="dimmed">
                    {group.description}
                  </Text>
                ) : null}
                <Group gap="xs">
                  {group.members.map((member) => (
                    <Badge
                      key={member.word_id}
                      component={Link}
                      to={lp(`/words/${encodeURIComponent(member.lemma)}`)}
                      state={{ analyticsSource: 'related' }}
                      size="lg"
                      variant="light"
                      title={member.notes ?? undefined}
                    >
                      {member.lemma}
                    </Badge>
                  ))}
                </Group>
                {group.members.some((m) => m.notes) ? (
                  <Stack gap={2}>
                    {group.members
                      .filter((m) => m.notes)
                      .map((m) => (
                        <Text key={m.word_id} size="xs" c="dimmed">
                          {m.lemma}: {m.notes}
                        </Text>
                      ))}
                  </Stack>
                ) : null}
              </Stack>
            ))}
          </Stack>
        )}

        {/* Morphological Variants */}
        {word.variants.length > 0 && (
          <Stack gap="sm">
            <Divider />
            <Group gap="xs">
              <Layers size={16} />
              <Title order={2} size="h5" c="dimmed" tt="uppercase" fw={700}>
                Variasi &amp; Bentukan Kata
              </Title>
            </Group>
            <Group gap="xs">
              {word.variants.map((v) => (
                <Badge key={v.id} size="sm" variant="light">
                  {v.form}{' '}
                  <Text size="xs" c="dimmed" span>
                    ({v.variant_type})
                  </Text>
                </Badge>
              ))}
            </Group>
          </Stack>
        )}

        {(word.created_by?.username || word.verified_by?.username) && (
          <Stack gap={4}>
            <Divider />
            {word.created_by?.username &&
            word.verified_by?.username &&
            word.created_by.username === word.verified_by.username ? (
              <Text size="xs" c="dimmed">
                {t('word_createdVerifiedByBefore')}{' '}
                <span
                  style={{
                    whiteSpace: 'nowrap',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    verticalAlign: 'middle',
                  }}
                >
                  {attributionLabel(word.created_by)}
                  <VerifierMark
                    show={isVerifierRole(word.verified_by.role)}
                    size={14}
                    label={t('word_verifierBadge')}
                  />
                </span>
              </Text>
            ) : (
              <>
                {word.created_by?.username ? (
                  <Text size="xs" c="dimmed">
                    {t('word_createdByBefore')}{' '}
                    <span
                      style={{
                        whiteSpace: 'nowrap',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        verticalAlign: 'middle',
                      }}
                    >
                      {attributionLabel(word.created_by)}
                      <VerifierMark
                        show={isVerifierRole(word.created_by.role)}
                        size={14}
                        label={t('word_verifierBadge')}
                      />
                    </span>
                  </Text>
                ) : null}
                {word.is_verified && word.verified_by?.username ? (
                  <Text size="xs" c="dimmed">
                    {t('word_verifiedByBefore')}{' '}
                    <span
                      style={{
                        whiteSpace: 'nowrap',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        verticalAlign: 'middle',
                      }}
                    >
                      {attributionLabel(word.verified_by)}
                      <VerifierMark
                        show={isVerifierRole(word.verified_by.role)}
                        size={14}
                        label={t('word_verifierBadge')}
                      />
                    </span>
                  </Text>
                ) : null}
              </>
            )}
          </Stack>
        )}

        <Box />
      </Stack>
    </Container>
  );
}
