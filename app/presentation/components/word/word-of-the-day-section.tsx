import { useEffect, useState } from 'react';
import { Card, Skeleton, Stack } from '@mantine/core';
import {
  WOTD_COVER_FALLBACK,
  getWordOfDay,
  getWotdCoverUrl,
} from '@/application/use-cases/word.use-case';
import type { WordOfTheDay } from '@/domain/entities/word.entity';
import { WordOfTheDayCard } from './word-of-the-day-card';

type WotdStatus = 'loading' | 'ready' | 'empty';


/**
 * Kata hari ini di-fetch di client setelah paint.
 * Loader beranda tidak menunggu /words/today supaya TTFB/LCP hero tetap cepat
 * (field data: /id sering Needs Improvement/Poor, /id/search hampir selalu Good).
 *
 * Saat loading: skeleton tinggi tetap (hindari CLS 0.16 dari inject kartu).
 * Saat empty/error: collapse - shift setelah idle jauh lebih ringan di lab CLS.
 */
export function WordOfTheDaySection() {
  const [status, setStatus] = useState<WotdStatus>('loading');
  const [wordOfDay, setWordOfDay] = useState<WordOfTheDay | null>(null);
  const [coverUrl, setCoverUrl] = useState(WOTD_COVER_FALLBACK);

  useEffect(() => {
    const ac = new AbortController();
    getWordOfDay(ac.signal)
      .then((data) => {
        if (ac.signal.aborted) return;
        if (data.word) {
          setWordOfDay(data);
          setStatus('ready');
        } else {
          setStatus('empty');
        }
      })
      .catch(() => {
        if (!ac.signal.aborted) setStatus('empty');
      });
    getWotdCoverUrl(ac.signal).then((url) => {
      if (!ac.signal.aborted) setCoverUrl(url);
    });
    return () => ac.abort();
  }, []);

  if (status === 'empty') return null;

  return (
    <Stack gap="sm" className="wotd-section">
      {status === 'ready' && wordOfDay?.word ? (
        <WordOfTheDayCard wordOfDay={wordOfDay} coverUrl={coverUrl} />
      ) : (
        <Card withBorder padding={0} radius={8} className="wotd-card">
          <Stack gap={6} className="wotd-card-body">
            <Skeleton height="1.1em" width="46%" radius="sm" />
            <Skeleton height="0.9em" width="70%" radius="sm" />
            <Skeleton height="0.9em" width="58%" radius="sm" />
          </Stack>
        </Card>
      )}
    </Stack>
  );
}
