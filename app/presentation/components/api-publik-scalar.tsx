import { useEffect, useMemo, useState } from 'react';
import { Text, useComputedColorScheme } from '@mantine/core';
import '@scalar/api-reference-react/style.css';
import './api-publik-scalar.css';
import {
  AnalyticsEvents,
  trackEvent,
} from '@/infrastructure/analytics/analytics';

type ScalarComponent =
  (typeof import('@scalar/api-reference-react'))['ApiReferenceReact'];

/**
 * Scalar hanya di klien. Spek ada di /openapi-public.json (situs ini),
 * bukan di API, supaya halaman tetap tampil sebelum route API itu naik.
 * proxyUrl kosong: Try it langsung ke server di spek (api.sambasku.com).
 */
export function ApiPublikScalar({
  loadingLabel,
  errorLabel,
}: {
  loadingLabel: string;
  errorLabel: string;
}) {
  // Baca skema saat render. Nilai awal 'light' hanya di server;
  // playground baru dipasang setelah impor klien.
  const computed = useComputedColorScheme('light', {
    getInitialValueInEffect: false,
  });
  const [Scalar, setScalar] = useState<ScalarComponent | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void import('@scalar/api-reference-react')
      .then((mod) => {
        if (cancelled) return;
        setScalar(() => mod.ApiReferenceReact);
        trackEvent(AnalyticsEvents.apiPublikPlaygroundOpen);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const configuration = useMemo(
    () => ({
      sources: [
        {
          url: '/openapi-public.json',
          title: 'Kamus',
          agent: { disabled: true },
        },
      ],
      withDefaultFonts: false as const,
      forceDarkModeState: (computed === 'dark' ? 'dark' : 'light') as
        | 'dark'
        | 'light',
      hideDarkModeToggle: true,
      hideModels: true,
      defaultOpenAllTags: true,
      telemetry: false,
      urlRouting: false,
      proxyUrl: '',
      showDeveloperTools: 'never' as const,
    }),
    [computed],
  );

  // Scalar menempel .light-mode / .dark-mode ke body sekali saat mount
  // dan tidak membaca ulang forceDarkModeState. Samakan class itu dengan
  // tema situs supaya aturan bawaan ikut, tanpa melepas playground.
  useEffect(() => {
    const next = computed === 'dark' ? 'dark-mode' : 'light-mode';
    const prev = computed === 'dark' ? 'light-mode' : 'dark-mode';
    document.body.classList.add(next);
    document.body.classList.remove(prev);
  }, [computed]);

  if (failed) {
    return (
      <Text size="sm" c="dimmed">
        {errorLabel}
      </Text>
    );
  }

  if (!Scalar) {
    return (
      <Text size="sm" c="dimmed">
        {loadingLabel}
      </Text>
    );
  }

  return (
    <div
      className={
        computed === 'dark'
          ? 'api-publik-scalar dark-mode'
          : 'api-publik-scalar light-mode'
      }
      style={{
        minHeight: '80vh',
        maxWidth: '100%',
        overflowX: 'clip',
        // Sidebar lengket Scalar duduk di bawah header situs (64px).
        // clip: bayangan 100vmax Scalar tidak melebarin scroll horizontal.
        ['--scalar-custom-header-height' as string]: '64px',
      }}
    >
      <Scalar configuration={configuration} />
    </div>
  );
}
