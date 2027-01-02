import { useLoaderData, useNavigation, useSearchParams, Link } from 'react-router';
import {
  ActionIcon,
  Anchor,
  Box,
  Button,
  Card,
  Container,
  Divider,
  Group,
  Select,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { BookOpen, List, Search, ArrowRight, X, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Route } from './+types/words';
import { listWordsAtoZ } from '../application/use-cases/word.use-case';
import { listCategories } from '../application/use-cases/category.use-case';
import { buildMetaTags } from '../application/utils/seo';
import { WordCard } from '../presentation/components/word/word-card';
import { WordListSkeleton } from '../presentation/components/word/word-card-skeleton';
import type { WordSummary } from '../domain/entities/word.entity';
import {
  DEFAULT_LOCALE,
  isAppLocale,
  localePath,
  stripLocalePrefix,
} from '@/application/i18n/locales';
import { getFixedT } from '@/application/i18n/i18n-instance';
import { useLocalePath } from '@/application/i18n/use-locale';

export function meta({ loaderData, params }: Route.MetaArgs) {
  const locale = isAppLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const t = getFixedT(locale);
  const query = loaderData?.q
    ? t('word_listTitleQuery', { q: loaderData.q })
    : loaderData?.letter
      ? t('word_listTitleQuery', { q: loaderData.letter })
      : t('word_listTitle');
  const search =
    loaderData?.q
      ? `?q=${encodeURIComponent(loaderData.q)}`
      : loaderData?.letter
        ? `?letter=${encodeURIComponent(loaderData.letter)}`
        : '';
  return buildMetaTags({
    title: query,
    description: t('seo_wordsDescription'),
    path: `${localePath(locale, '/words')}${search}`,
    locale,
  });
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const q = url.searchParams.get('q')?.trim() ?? '';
  const rawLetter = url.searchParams.get('letter')?.trim() ?? '';
  const letter = /^[A-Za-z]$/.test(rawLetter) ? rawLetter.toUpperCase() : '';
  const wordType = url.searchParams.get('word_type') || undefined;
  const category = url.searchParams.get('category') || undefined;
  const cursor = url.searchParams.get('cursor') || undefined;

  try {
    const [wordsRes, categoriesRes] = await Promise.all([
      listWordsAtoZ({
        q: letter ? undefined : q || undefined,
        letter: letter || undefined,
        wordType,
        category,
        // Gate publik: published + verified saja (server juga memaksa).
        isVerified: true,
        cursor,
        limit: 25,
        signal: request.signal,
      }),
      listCategories(request.signal),
    ]);
    return {
      q: letter ? '' : q,
      letter,
      wordType,
      category,
      items: wordsRes.data,
      categories: categoriesRes.data ?? [],
      meta: wordsRes.meta ?? { limit: 25, next_cursor: null, has_more: false },
    };
  } catch {
    return {
      q: letter ? '' : q,
      letter,
      wordType,
      category,
      items: [],
      categories: [],
      meta: { limit: 25, next_cursor: null, has_more: false },
    };
  }
}

export default function WordsPage() {
  const { q, letter, wordType, category, items, categories, meta } =
    useLoaderData<typeof loader>();
  const [, setSearchParams] = useSearchParams();
  const navigation = useNavigation();
  const { t } = useTranslation();
  const lp = useLocalePath();
  const isLoading =
    navigation.state === 'loading' &&
    stripLocalePrefix(navigation.location.pathname).path === '/words';

  const handleFilterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const filterQuery = (formData.get('filter_q') as string)?.trim() ?? '';
    const categoryValue = (formData.get('filter_category') as string)?.trim() ?? '';
    const next = new URLSearchParams();
    if (filterQuery) next.set('q', filterQuery);
    if (wordType) next.set('word_type', wordType);
    if (categoryValue) next.set('category', categoryValue);
    setSearchParams(next);
  };

  const clearFilter = () => {
    const next = new URLSearchParams();
    if (wordType) next.set('word_type', wordType);
    if (category) next.set('category', category);
    setSearchParams(next);
  };

  const activeFilter = q || letter || category;

  // Group items by their first character
  const groupedItems = items.reduce<Record<string, WordSummary[]>>((acc, word) => {
    const firstChar = word.lemma.charAt(0).toUpperCase();
    const key = /[A-Z]/.test(firstChar) ? firstChar : '#';
    if (!acc[key]) acc[key] = [];
    acc[key].push(word);
    return acc;
  }, {});

  const groupKeys = Object.keys(groupedItems).sort();

  return (
    <Container size="md" py="xl">
      <Stack gap="lg">
        <Group gap={6} wrap="wrap">
          <Anchor component={Link} to={lp('/')} size="xs" c="dimmed">
            {t('word_homeCrumb')}
          </Anchor>
          <Text size="xs" c="dimmed">
            /
          </Text>
          <Text size="xs" fw={500}>
            {t('word_wordsCrumb')}
          </Text>
        </Group>

        {/* Header */}
        <Stack gap="sm">
          <Group justify="space-between" gap="md" wrap="wrap" align="flex-start">
            <Stack gap={4}>
              <Group gap="xs">
                <ThemeIcon variant="light" size="md" radius="sm">
                  <BookOpen size={16} />
                </ThemeIcon>
                {/* h1 halaman ini (QA UX-08); size="h2" pertahankan tampilan */}
                <Title order={1} size="h2">
                  {t('word_listHeading')}
                </Title>
              </Group>
              <Text size="sm" c="dimmed">
                {letter
                  ? t('word_listTitleQuery', { q: letter })
                  : t('word_listIntro')}
              </Text>
            </Stack>

            {/* Quick Filter Form */}
            <form onSubmit={handleFilterSubmit}>
              <Group gap="xs" wrap="nowrap">
                <Select
                  name="filter_category"
                  data={categories.map((c) => ({
                    value: c.name,
                    label: `${c.name} (${c.word_count})`,
                  }))}
                  defaultValue={category}
                  key={category ?? 'all'}
                  placeholder={t('word_listCategoryFilterPlaceholder')}
                  size="xs"
                  w={200}
                  clearable
                  searchable
                  leftSection={<List size={13} />}
                />
                <TextInput
                  name="filter_q"
                  defaultValue={q}
                  key={q || letter || 'empty'}
                  placeholder={t('word_listFilterPlaceholder')}
                  size="xs"
                  w={230}
                  leftSection={<Search size={13} />}
                  rightSection={
                    activeFilter ? (
                      <ActionIcon
                        variant="subtle"
                        size="xs"
                        onClick={clearFilter}
                        aria-label={t('word_listClearFilterAria')}
                      >
                        <X size={12} />
                      </ActionIcon>
                    ) : null
                  }
                />
                <Button type="submit" size="xs" leftSection={<Search size={13} />}>
                  {t('word_listFilterSubmit')}
                </Button>
              </Group>
            </form>
          </Group>
          <Divider />
        </Stack>

        {/* Items Section */}
        {items.length > 0 ? (
          <Card withBorder radius="lg" padding="md">
          {isLoading ? (
            <WordListSkeleton count={6} />
          ) : (
          <Stack gap="xl">
            {groupKeys.map((groupLetter) => (
              <Stack key={groupLetter} gap="sm">
                <Group gap="xs" pb={4}>
                  <ThemeIcon size="lg" variant="light" radius="md" fw={600}>
                    {groupLetter}
                  </ThemeIcon>
                  <Text size="xs" c="dimmed" fw={500}>
                    {t('word_listWordCount', { count: groupedItems[groupLetter].length })}
                  </Text>
                </Group>

                <Stack gap="xs">
                  {groupedItems[groupLetter].map((word) => (
                    <WordCard key={word.id} word={word} analyticsSource="list" />
                  ))}
                </Stack>
              </Stack>
            ))}

            {/* Cursor Pagination */}
            {meta.has_more && meta.next_cursor && (
              <Group justify="center" pt="md">
                <Button
                  component={Link}
                  to={lp(
                    '/words',
                    `?${new URLSearchParams({
                      ...(q ? { q } : {}),
                      ...(letter ? { letter } : {}),
                      ...(wordType ? { word_type: wordType } : {}),
                      ...(category ? { category } : {}),
                      cursor: meta.next_cursor,
                    }).toString()}`,
                  )}
                  variant="light"
                  leftSection={<ArrowRight size={16} />}
                >
                  {t('word_listLoadNext')}
                </Button>
              </Group>
            )}
          </Stack>
          )}
          </Card>
        ) : (
          <Stack align="center" gap="sm" py={48} maw={420} mx="auto">
            <ThemeIcon size={52} variant="light" color="gray" radius="xl">
              <AlertCircle size={24} />
            </ThemeIcon>
            <Title order={4} ta="center">
              {activeFilter
                ? t('word_listEmptyQuery', { q: activeFilter })
                : t('word_listEmptyNone')}
            </Title>
            {activeFilter && (
              <>
                <Text size="sm" c="dimmed" ta="center">
                  {t('word_listEmptyHint')}
                </Text>
                <Button
                  variant="light"
                  size="xs"
                  onClick={clearFilter}
                  leftSection={<X size={14} />}
                  mt="xs"
                >
                  {t('word_listClearFilter')}
                </Button>
              </>
            )}
          </Stack>
        )}

        <Box />
      </Stack>
    </Container>
  );
}
