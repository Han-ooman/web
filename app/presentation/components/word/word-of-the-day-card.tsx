import { useState } from 'react';
import { Link } from 'react-router';
import { Box, Card, Group, Text } from '@mantine/core';
import { Sun } from 'lucide-react';
import { formatDateId } from '@/application/utils/formatters';
import { WOTD_COVER_FALLBACK } from '@/application/use-cases/word.use-case';
import { useLocalePath } from '@/application/i18n/use-locale';
import type { WordOfTheDay } from '@/domain/entities/word.entity';
import {
  AnalyticsEvents,
  trackEvent,
} from '@/infrastructure/analytics/analytics';
import { displayImageUrl } from '@/presentation/utils/display-image-url';

/** Lebar banner WOTD (aspect 1032/176, 2x container ~600px). */
const WOTD_COVER_WIDTH = 1200;

/** Fallback jsDelivr sudah WebP kecil. Jangan bungkus wsrv (tambah satu hop). */
function wotdCoverSrc(url: string): string {
  if (url === WOTD_COVER_FALLBACK) return url;
  return displayImageUrl(url, { width: WOTD_COVER_WIDTH }) ?? url;
}

function nonEmpty(value: string | null | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === '-') return '';
  return trimmed;
}

export function WordOfTheDayCard({
  wordOfDay,
  coverUrl,
}: {
  wordOfDay: WordOfTheDay;
  coverUrl: string;
}) {
  const word = wordOfDay.word;
  const lp = useLocalePath();
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  const src = wotdCoverSrc(
    brokenUrl === coverUrl ? WOTD_COVER_FALLBACK : coverUrl,
  );
  if (!word) return null;

  const meaning = word.meanings[0];
  const translation = nonEmpty(meaning?.translations?.[0]?.translation_text);
  const definition = nonEmpty(meaning?.definition);
  const dateLabel = formatDateId(wordOfDay.date);
  const showDate = dateLabel !== '-';

  return (
    <Card
      component={Link}
      to={lp(`/words/${encodeURIComponent(word.lemma)}`)}
      state={{ analyticsSource: 'wotd' }}
      onClick={() => {
        trackEvent(AnalyticsEvents.wotdTap, { word_id: word.id });
      }}
      withBorder
      padding={0}
      radius={8}
      className="wotd-card"
    >
      <img
        className="wotd-cover"
        src={src}
        alt=""
        onError={() => {
          if (src !== WOTD_COVER_FALLBACK) setBrokenUrl(coverUrl);
        }}
      />
      <Box className="wotd-cover-scrim" aria-hidden />
      <Box className="wotd-card-body">
        <Group gap={8} wrap="nowrap" align="center">
          <Box className="wotd-sun" aria-hidden>
            <Sun size={14} color="#fff" />
          </Box>
          <Text className="wotd-lemma" truncate>
            {word.lemma}
          </Text>
        </Group>
        {translation ? (
          <Text className="wotd-translation" truncate>
            {translation}
          </Text>
        ) : null}
        <Text className="wotd-definition" truncate>
          {definition || '-'}
        </Text>
      </Box>
      {showDate ? (
        <Text className="wotd-date" component="span">
          {dateLabel}
        </Text>
      ) : null}
    </Card>
  );
}
