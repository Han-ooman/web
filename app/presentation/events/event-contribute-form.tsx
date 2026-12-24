import { useEffect, useMemo, useState } from 'react';
import {
  Badge,
  Button,
  CloseButton,
  Container,
  FileInput,
  Group,
  Image,
  Paper,
  Select,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { apiClient, AppError } from '@/infrastructure/api/api-client';
import {
  AnalyticsEvents,
  trackEvent,
} from '@/infrastructure/analytics/analytics';
import { eventTimeToIso } from '@/application/utils/formatters';
import { formError } from '@/application/utils/form-error';
import { fetchEventCategories } from '@/domain/events';
import { inSambas, PlaceMap } from '@/presentation/places/place-map';
import {
  submitEventContribution,
  uploadEventPoster,
  type EventSourceType,
} from '@/domain/event-contributions';

/**
 * Form usulan acara. Boleh anonim - tidak butuh token, API yang batasi.
 * Field sumber (link original) disimpan bersih; UTM disisip saat render.
 */

const SOURCE_TYPES: Array<{ value: EventSourceType; labelKey: string }> = [
  { value: 'facebook', labelKey: 'event_sourceTypeFacebook' },
  { value: 'instagram', labelKey: 'event_sourceTypeInstagram' },
  { value: 'website', labelKey: 'event_sourceTypeWebsite' },
  { value: 'tiktok', labelKey: 'event_sourceTypeTiktok' },
  { value: 'youtube', labelKey: 'event_sourceTypeYoutube' },
  { value: 'whatsapp', labelKey: 'event_sourceTypeWhatsapp' },
  { value: 'other', labelKey: 'event_sourceTypeOther' },
];

export function EventContributeForm() {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [locationText, setLocationText] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [sourceType, setSourceType] = useState<string | null>(null);
  const [sourceAttribution, setSourceAttribution] = useState('');
  const [posterFiles, setPosterFiles] = useState<File[]>([]);
  const [posterUrls, setPosterUrls] = useState<string[]>([]);
  const [posterUrlDraft, setPosterUrlDraft] = useState('');
  const posterPreviews = useMemo(
    () => posterFiles.map((f) => URL.createObjectURL(f)),
    [posterFiles],
  );
  const [regionId, setRegionId] = useState<string | null>(null);
  const [villageId, setVillageId] = useState<string | null>(null);
  const [categories, setCategories] = useState<
    Array<{ value: string; label: string }>
  >([]);
  const [regions, setRegions] = useState<Array<{ value: string; label: string }>>([]);
  const [villages, setVillages] = useState<Array<{ value: string; label: string }>>([]);
  const [point, setPoint] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    trackEvent(AnalyticsEvents.acaraContributeOpen);
    void fetchEventCategories().then((items) => {
      setCategories(items.map((c) => ({ value: c.id, label: c.name })));
    });
    void apiClient<{ items: Array<{ id: string; name: string }> }>(
      '/regions?type=kecamatan&limit=100',
    )
      .then((res) => {
        setRegions(res.data.items.map((row) => ({ value: row.id, label: row.name })));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!regionId) return;
    let active = true;
    void apiClient<{ items: Array<{ id: string; name: string }> }>(
      `/regions?type=desa&parent_id=${encodeURIComponent(regionId)}&limit=200`,
    )
      .then((res) => {
        if (!active) return;
        setVillages(res.data.items.map((row) => ({ value: row.id, label: row.name })));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [regionId]);

  async function submit() {
    if (!name.trim() || !categoryId || !startDate) {
      setError(t('event_contributeRequired'));
      return;
    }
    const startsIso = eventTimeToIso(startDate, startTime);
    if (!startsIso) {
      setError(t('event_contributeRequired'));
      return;
    }
    const endsIso = endDate ? eventTimeToIso(endDate, endTime) : null;
    if (endDate && !endsIso) {
      setError(t('event_contributeRequired'));
      return;
    }
    if (endsIso && new Date(endsIso).getTime() < new Date(startsIso).getTime()) {
      setError(t('event_contributeRequired'));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      // Poster opsional (bisa banyak): file diunggah saat submit; tanpa file
      // pakai daftar URL https yang ditempel manual.
      const uploadedFromFiles = posterFiles.length
        ? await Promise.all(posterFiles.map((f) => uploadEventPoster(f)))
        : [];
      const posters = [...uploadedFromFiles, ...posterUrls.map((u) => u.trim()).filter(Boolean)];
      await submitEventContribution({
        name: name.trim(),
        description: description.trim(),
        category_id: categoryId,
        starts_at: startsIso,
        ...(endsIso ? { ends_at: endsIso } : {}),
        location_text: locationText.trim(),
        lat: point && inSambas(point.lat, point.lng) ? point.lat : null,
        lng: point && inSambas(point.lat, point.lng) ? point.lng : null,
        organizer: organizer.trim() || null,
        source_url: sourceUrl.trim() || null,
        source_type: (sourceType as EventSourceType | null) ?? null,
        source_attribution: sourceAttribution.trim() || null,
        region_id: regionId,
        village_id: villageId,
        poster_urls: posters,
      });
      trackEvent(AnalyticsEvents.acaraContributeSubmit);
      setDone(true);
    } catch (err) {
      const message =
        err instanceof AppError && err.details?.length
          ? err.details.map((d) => d.message).filter(Boolean).join(' ')
          : formError(err, 'Gagal mengirim usulan');
      setError(message);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <Container size="sm" py={28}>
        <Paper withBorder radius="md" p="lg">
          <Stack gap={6}>
            <Title order={3} fw={700}>
              {t('event_contributeSuccessTitle')}
            </Title>
            <Text size="sm" c="dimmed">
              {t('event_contributeSuccessBody')}
            </Text>
          </Stack>
        </Paper>
      </Container>
    );
  }

  return (
    <Container size="sm" py={28}>
      <Stack gap="lg">
        <Stack gap={4}>
          <Title order={1} size="h3">
            {t('event_contributeTitle')}
          </Title>
          <Text size="sm" c="dimmed">
            {t('event_contributeIntro')}
          </Text>
        </Stack>

        <Paper withBorder radius="md" p="lg">
          <Stack>
            <TextInput
              label={t('event_contributeFieldName')}
              required
              value={name}
              onChange={(e) => setName(e.currentTarget.value)}
            />
            <Textarea
              label={t('event_contributeFieldDescription')}
              description={t('event_contributeFieldOptional')}
              minRows={4}
              value={description}
              onChange={(e) => setDescription(e.currentTarget.value)}
            />
            <Select
              label={t('event_contributeFieldCategory')}
              required
              data={categories}
              value={categoryId}
              onChange={setCategoryId}
              searchable
              allowDeselect={false}
            />
          </Stack>
        </Paper>

        <Paper withBorder radius="md" p="lg">
          <Stack>
            <Text fw={600}>{t('event_timeLabel')}</Text>
            <Group grow align="flex-start">
              <TextInput
                type="date"
                label={t('event_contributeFieldStartsAt')}
                required
                value={startDate}
                onChange={(e) => setStartDate(e.currentTarget.value)}
              />
              <TextInput
                type="time"
                label={t('event_contributeFieldStartsTime') + ' (WIB)'}
                description={t('event_contributeFieldOptional')}
                value={startTime}
                onChange={(e) => setStartTime(e.currentTarget.value)}
              />
            </Group>
            <Group grow align="flex-start">
              <TextInput
                type="date"
                label={t('event_contributeFieldEndsAt')}
                description={t('event_contributeFieldOptional')}
                value={endDate}
                onChange={(e) => setEndDate(e.currentTarget.value)}
              />
              <TextInput
                type="time"
                label={t('event_contributeFieldEndsTime') + ' (WIB)'}
                description={t('event_contributeFieldOptional')}
                value={endTime}
                onChange={(e) => setEndTime(e.currentTarget.value)}
              />
            </Group>
            <TextInput
              label={t('event_contributeFieldLocation')}
              description={t('event_contributeFieldOptional')}
              value={locationText}
              onChange={(e) => setLocationText(e.currentTarget.value)}
            />
            <Group grow align="flex-start">
              <Select
                label={t('event_contributeFieldRegion')}
                data={regions}
                value={regionId}
                onChange={(value) => {
                  if (value === regionId) return;
                  setVillages([]);
                  setRegionId(value);
                  setVillageId(null);
                }}
                searchable
                clearable
              />
              <Select
                label={t('event_contributeFieldVillage')}
                data={villages}
                value={villageId}
                onChange={setVillageId}
                searchable
                clearable
                disabled={!regionId}
              />
            </Group>
            <PlaceMap value={point} onChange={setPoint} />
            <TextInput
              label={t('event_contributeFieldOrganizer')}
              description={t('event_contributeFieldOrganizerDesc')}
              value={organizer}
              onChange={(e) => setOrganizer(e.currentTarget.value)}
            />
          </Stack>
        </Paper>

        <Paper withBorder radius="md" p="lg">
          <Stack>
            <Text fw={600}>{t('event_sourceHeading')}</Text>
            <TextInput
              label={t('event_contributeFieldSourceUrl')}
              description={t('event_contributeFieldSourceUrlDesc')}
              placeholder="https://"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.currentTarget.value)}
            />
            <Select
              label={t('event_contributeFieldSourceType')}
              description={t('event_contributeFieldSourceTypeDesc')}
              data={SOURCE_TYPES.map((s) => ({
                value: s.value,
                label: t(s.labelKey),
              }))}
              value={sourceType}
              onChange={setSourceType}
              clearable
            />
            <TextInput
              label={t('event_contributeFieldSourceAttribution')}
              description={t('event_contributeFieldSourceAttributionDesc')}
              value={sourceAttribution}
              onChange={(e) => setSourceAttribution(e.currentTarget.value)}
            />
            <FileInput
              label="Poster acara"
              description="Opsional. Bisa pilih beberapa file - jpg, png, atau webp, dikecilkan otomatis."
              accept="image/jpeg,image/png,image/webp"
              multiple
              clearable
              value={posterFiles}
              onChange={setPosterFiles}
            />
            <TextInput
              label="Atau tambah URL poster"
              description="Tekan Enter untuk menambah. Dipakai bersama file yang diunggah."
              placeholder="https://"
              value={posterUrlDraft}
              onChange={(e) => setPosterUrlDraft(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter') return;
                e.preventDefault();
                const url = posterUrlDraft.trim();
                if (!/^https:\/\//.test(url)) return;
                setPosterUrls((prev) => [...prev, url]);
                setPosterUrlDraft('');
              }}
            />
            {posterUrls.length > 0 ? (
              <Group gap="xs">
                {posterUrls.map((url) => (
                  <Badge
                    key={url}
                    variant="light"
                    rightSection={
                      <CloseButton
                        size="xs"
                        onClick={() => setPosterUrls((prev) => prev.filter((u) => u !== url))}
                      />
                    }
                  >
                    {url.replace(/^https:\/\//, '').slice(0, 40)}
                  </Badge>
                ))}
              </Group>
            ) : null}
            {posterPreviews.length > 0 ? (
              <Group gap="xs">
                {posterPreviews.map((src, i) => (
                  <Image
                    key={src}
                    src={src}
                    alt={`Pratinjau poster ${i + 1}`}
                    w={120}
                    h={120}
                    fit="cover"
                    radius="sm"
                  />
                ))}
              </Group>
            ) : null}
          </Stack>
        </Paper>

        {error ? <Text c="red">{error}</Text> : null}
        <Button onClick={() => void submit()} loading={busy}>
          {t('event_contributeSubmit')}
        </Button>
      </Stack>
    </Container>
  );
}
