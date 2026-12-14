import { Link } from 'react-router';
import { Anchor, Group, Paper, Stack, Text } from '@mantine/core';
import { ChevronRight } from 'lucide-react';
import type { ContentRelatedLink } from '@/domain/content-related-link';
import { useLocalePath } from '@/application/i18n/use-locale';
import {
  AnalyticsEvents,
  trackEvent,
} from '@/infrastructure/analytics/analytics';
import { displayImageUrl } from '@/presentation/utils/display-image-url';
import {
  contentRelatedInternalPath,
  contentRelatedKindLabel,
} from '@/presentation/utils/content-related-nav';

export type RelatedSectionProps = {
  items: ContentRelatedLink[];
  title?: string;
  /** Kind halaman asal untuk analytics `from_kind`. */
  fromKind?: string;
};

export function RelatedSection({
  items,
  title = 'Terkait',
  fromKind,
}: RelatedSectionProps) {
  const lp = useLocalePath();
  const rows = items
    .map((item) => ({ item, path: contentRelatedInternalPath(item) }))
    .filter((row): row is { item: ContentRelatedLink; path: string } => row.path != null);

  if (rows.length === 0) return null;

  const onOpen = (item: ContentRelatedLink) => {
    trackEvent(AnalyticsEvents.contentRelatedOpen, {
      ...(fromKind ? { from_kind: fromKind } : {}),
      to_kind: item.kind,
      to_id: item.id,
      ...(item.slug ? { to_slug: item.slug } : {}),
    });
  };

  return (
    <Stack gap={8} mt={20}>
      <Text fw={700}>{title}</Text>
      <Paper withBorder radius="md" p={0}>
        <Stack gap={0}>
          {rows.map(({ item, path }, index) => {
            const cover =
              item.coverUrl != null
                ? displayImageUrl(item.coverUrl, { width: 96 })
                : null;
            return (
              <Anchor
                key={`${item.kind}:${item.id}`}
                component={Link}
                to={lp(path)}
                underline="never"
                c="inherit"
                onClick={() => onOpen(item)}
                style={{
                  display: 'block',
                  padding: '12px 14px',
                  borderTop:
                    index > 0
                      ? '1px solid var(--mantine-color-gray-3)'
                      : undefined,
                }}
              >
                <Group justify="space-between" wrap="nowrap" gap="sm">
                  <Group gap="sm" wrap="nowrap" style={{ minWidth: 0, flex: 1 }}>
                    {cover ? (
                      <img
                        src={cover}
                        alt=""
                        width={48}
                        height={48}
                        loading="lazy"
                        style={{
                          objectFit: 'cover',
                          borderRadius: 8,
                          flexShrink: 0,
                        }}
                      />
                    ) : null}
                    <Stack gap={2} style={{ minWidth: 0 }}>
                      <Text size="sm" fw={600} lineClamp={2}>
                        {item.title}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {contentRelatedKindLabel(item.kind)}
                      </Text>
                    </Stack>
                  </Group>
                  <ChevronRight
                    size={16}
                    aria-hidden
                    style={{ flexShrink: 0, color: 'var(--mantine-color-dimmed)' }}
                  />
                </Group>
              </Anchor>
            );
          })}
        </Stack>
      </Paper>
    </Stack>
  );
}