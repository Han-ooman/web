import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  Anchor,
  Box,
  Code,
  Container,
  List,
  SegmentedControl,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { CodeHighlight } from '@mantine/code-highlight';
import { useTranslation } from 'react-i18next';
import type { Route } from './+types/api-publik';
import {
  API_PUBLIK_ATTRIBUTION,
  API_PUBLIK_BASE,
  API_PUBLIK_DOCS_URL,
  API_PUBLIK_INTRO,
  API_PUBLIK_OPENAPI_PUBLIC_URL,
  API_PUBLIK_OPENAPI_URL,
  API_PUBLIK_OUT_OF_SCOPE,
} from '@/application/utils/api-publik-content';
import { buildApiPublikJsonLd, buildMetaTags } from '@/application/utils/seo';
import { env } from '@/infrastructure/config/env';
import {
  DEFAULT_LOCALE,
  isAppLocale,
  localePath,
} from '@/application/i18n/locales';
import { getFixedT } from '@/application/i18n/i18n-instance';
import { useLocalePath } from '@/application/i18n/use-locale';
import { CodeHighlightProvider } from '@/presentation/components/code-highlight-provider';
import { ApiPublikScalar } from '@/presentation/components/api-publik-scalar';
import '@/presentation/styles/code-highlight.css';

export function meta({ params }: Route.MetaArgs) {
  const locale = isAppLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const t = getFixedT(locale);
  return [
    ...buildMetaTags({
      title: t('seo_apiPublikTitle'),
      description: t('seo_apiPublikDescription'),
      path: localePath(locale, '/api-publik'),
      locale,
    }),
    ...(env.isProd
      ? [{ 'script:ld+json': buildApiPublikJsonLd(locale) }]
      : []),
  ];
}

type ApiPublikMode = 'read' | 'play';

export default function ApiPublikPage() {
  const { t } = useTranslation();
  const lp = useLocalePath();
  const copyLabel = t('apiPublik_copy');
  const copiedLabel = t('apiPublik_copied');
  const [mode, setMode] = useState<ApiPublikMode>('read');

  useEffect(() => {
    if (window.location.hash === '#playground') setMode('play');
  }, []);

  function chooseMode(next: string) {
    const value: ApiPublikMode = next === 'play' ? 'play' : 'read';
    setMode(value);
    const hash = value === 'play' ? '#playground' : '';
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}${hash}`,
    );
  }

  return (
    <CodeHighlightProvider>
      <Container size="xl" pt={44} pb={44}>
        <Stack gap="lg">
          <Box maw={720}>
            <Stack gap="sm">
              <Title order={1} fw={800}>
                {t('apiPublik_pageTitle')}
              </Title>
              <Text size="sm" c="dimmed">
                {t('apiPublik_baseUrl')}: <Code>{API_PUBLIK_BASE}</Code>
              </Text>
              <SegmentedControl
                value={mode}
                onChange={chooseMode}
                data={[
                  { value: 'read', label: t('apiPublik_modeRead') },
                  { value: 'play', label: t('apiPublik_modePlayground') },
                ]}
              />
            </Stack>
          </Box>

          {mode === 'read' ? (
            <Box maw={720}>
              <Stack gap="xl">
                <Stack gap="xs">
                  {API_PUBLIK_INTRO.map((paragraph, index) => (
                    <Text key={`intro-${index}`} size="md" lh={1.7}>
                      {paragraph}
                    </Text>
                  ))}
                  <Text size="sm" lh={1.75}>
                    {API_PUBLIK_ATTRIBUTION}
                  </Text>
                  <Text size="sm" c="dimmed" lh={1.7}>
                    {t('apiPublik_interactiveDocs')}:{' '}
                    <Anchor
                      href={API_PUBLIK_DOCS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      /docs
                    </Anchor>
                    {' · '}
                    <Anchor
                      href={API_PUBLIK_OPENAPI_PUBLIC_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      openapi-public.json
                    </Anchor>
                    {' · '}
                    <Anchor
                      href={API_PUBLIK_OPENAPI_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      openapi.json
                    </Anchor>
                  </Text>
                </Stack>

                <Stack gap="sm" id="konvensi">
                  <Title order={2} size="h3" fw={700}>
                    {t('apiPublik_conventions')}
                  </Title>
                  <List size="sm" spacing="xs" withPadding>
                    <List.Item>
                      <Text size="sm" lh={1.7} component="span">
                        Envelope: <Code>{'{ success, data, meta? }'}</Code>
                      </Text>
                    </List.Item>
                    <List.Item>
                      <Text size="sm" lh={1.7} component="span">
                        Auth: tidak perlu. Rate limit 100/menit/IP; 429 +{' '}
                        <Code>Retry-After</Code>.
                      </Text>
                    </List.Item>
                    <List.Item>
                      <Text size="sm" lh={1.7} component="span">
                        Hanya kata <Code>published</Code>. Cache publik singkat
                        pada GET baca kata.
                      </Text>
                    </List.Item>
                  </List>
                  <CodeHighlight
                    code={`curl -sS -D - '${API_PUBLIK_BASE}/words/search?q=cawan&limit=1' -o /dev/null`}
                    language="bash"
                    radius="md"
                    withBorder
                    copyLabel={copyLabel}
                    copiedLabel={copiedLabel}
                  />
                </Stack>

                <Stack gap="md">
                  <Text size="sm" c="dimmed" lh={1.7}>
                    {API_PUBLIK_OUT_OF_SCOPE}
                  </Text>
                  <Text size="sm" c="dimmed">
                    <Anchor component={Link} to={lp('/words')}>
                      {t('nav_words')}
                    </Anchor>
                    {' · '}
                    <Anchor component={Link} to={lp('/faq')}>
                      {t('nav_faq')}
                    </Anchor>
                    {' · '}
                    <Anchor href="/llms-full.txt" size="sm">
                      llms-full.txt
                    </Anchor>
                    {' · '}
                    <Anchor component={Link} to={lp('/')}>
                      {t('common_backHome')}
                    </Anchor>
                  </Text>
                </Stack>
              </Stack>
            </Box>
          ) : (
            <Stack gap="sm" id="playground">
              <Text size="sm" c="dimmed" lh={1.7}>
                {t('apiPublik_playgroundIntro')}
              </Text>
              <ApiPublikScalar
                loadingLabel={t('apiPublik_playgroundLoading')}
                errorLabel={t('apiPublik_playgroundFailed')}
              />
            </Stack>
          )}
        </Stack>
      </Container>
    </CodeHighlightProvider>
  );
}
