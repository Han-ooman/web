import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  mapPlace,
  placeCategoryLabel,
  placeDetailTypeBadgeLabel,
  placeLabel,
  placeTypeLabels,
} from './places-parse.ts';

test('placeCategoryLabel: wisata/kuliner/budaya tanpa type', () => {
  assert.equal(placeCategoryLabel('wisata'), 'Wisata');
  assert.equal(placeCategoryLabel('kuliner'), 'Kuliner');
  assert.equal(placeCategoryLabel('budaya'), 'Budaya');
  assert.equal(placeCategoryLabel('lain'), 'Wisata');
});

test('placeDetailTypeBadgeLabel: wisata + type tampil', () => {
  assert.equal(placeDetailTypeBadgeLabel('wisata', 'sejarah'), 'Sejarah');
});

test('placeDetailTypeBadgeLabel: budaya + budaya disembunyikan (label sama)', () => {
  assert.equal(placeDetailTypeBadgeLabel('budaya', 'budaya'), null);
});

test('placeDetailTypeBadgeLabel: kuliner atau type null → null', () => {
  assert.equal(placeDetailTypeBadgeLabel('kuliner', 'sejarah'), null);
  assert.equal(placeDetailTypeBadgeLabel('wisata', null), null);
});

test('placeLabel: kuliner selalu Kuliner walau type terisi', () => {
  assert.equal(
    placeLabel({
      id: '01X', slug: 'bubur-pedas', name: 'Bubur Pedas', category: 'kuliner',
      type: 'sejarah', lat: 1.3, lng: 109.3, shortDescription: 'd',
      images: [], imageCount: 0, mapsUrl: null, related: [], contentRelated: [], sources: [],
    }),
    'Kuliner',
  );
});

test('placeLabel: wisata pakai label type', () => {
  assert.equal(
    placeLabel({
      id: '01X', slug: 'istana', name: 'Istana', category: 'wisata',
      type: 'sejarah', lat: 1.3, lng: 109.3, shortDescription: 'd',
      images: [], imageCount: 0, mapsUrl: null, related: [], contentRelated: [], sources: [],
    }),
    'Sejarah',
  );
});

test('placeLabel: wisata tanpa type fallback Wisata', () => {
  assert.equal(
    placeLabel({
      id: '01X', slug: 'pantai', name: 'Pantai', category: 'wisata',
      type: null, lat: 1.3, lng: 109.3, shortDescription: 'd',
      images: [], imageCount: 0, mapsUrl: null, related: [], contentRelated: [], sources: [],
    }),
    'Wisata',
  );
});

test('placeTypeLabels lengkap tujuh kategori', () => {
  assert.deepEqual(Object.keys(placeTypeLabels).sort(), [
    'agro', 'alam', 'bahari', 'budaya', 'religi', 'sejarah', 'tirta',
  ]);
});

test('mapPlace: entri tanpa koordinat tetap lolos (lat/lng null)', () => {
  const place = mapPlace({
    id: 'x', slug: 'pantai-camar-bulan', name: 'Pantai Camar Bulan',
    category: 'wisata', type: 'bahari', lat: null, lng: null,
    short_description: 'Pantai di Paloh.',
    images: [], related: [], sources: [],
  });
  assert.equal(place.lat, null);
  assert.equal(place.lng, null);
});

test('mapPlace: updated_at unix detik jadi ISO, nilai rusak/absen jadi null', () => {
  const base = {
    id: 'x', slug: 'pantai-camar-bulan', name: 'Pantai Camar Bulan',
    category: 'wisata', type: 'bahari' as const, lat: null, lng: null,
    short_description: 'Pantai di Paloh.',
  };
  assert.equal(
    mapPlace({ ...base, updated_at: 1_790_000_000 }).updatedAt,
    new Date(1_790_000_000 * 1000).toISOString(),
  );
  assert.equal(mapPlace({ ...base, updated_at: '2026-11-01T00:00:00.000Z' }).updatedAt, '2026-11-01T00:00:00.000Z');
  assert.equal(mapPlace({ ...base, updated_at: null }).updatedAt, null);
  assert.equal(mapPlace({ ...base, updated_at: 0 }).updatedAt, null);
  assert.equal(mapPlace(base).updatedAt, null);
});
