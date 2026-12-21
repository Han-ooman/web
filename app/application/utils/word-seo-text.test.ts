import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  endSentence,
  hasMeaningfulText,
  indonesianTranslations,
  pickWordSeoDefinition,
} from './word-seo-text.ts';

const meaning = (definition: string, ...translations: string[]) => ({
  definition,
  translations: translations.map((translation_text) => ({ translation_text })),
});

describe('hasMeaningfulText', () => {
  it('placeholder tanpa huruf/angka dianggap kosong', () => {
    assert.equal(hasMeaningfulText('-'), false);
    assert.equal(hasMeaningfulText(' ... '), false);
    assert.equal(hasMeaningfulText(''), false);
    assert.equal(hasMeaningfulText(undefined), false);
    assert.equal(hasMeaningfulText('kata ganti'), true);
  });
});

describe('endSentence', () => {
  it('menambah titik bila belum ada tanda akhir', () => {
    assert.equal(endSentence('kata ganti'), 'kata ganti.');
    assert.equal(endSentence('sudah.'), 'sudah.');
  });
});

describe('indonesianTranslations', () => {
  it('unik lintas makna, buang placeholder, maks 3', () => {
    const word = {
      meanings: [
        meaning('-', 'kamu', '-'),
        meaning('untuk sebaya', 'anda', 'Kamu'),
        meaning('x', 'engkau', 'dikau'),
      ],
    } as never;
    assert.deepEqual(indonesianTranslations(word), ['kamu', 'anda', 'engkau']);
    assert.deepEqual(indonesianTranslations(word, 1), ['kamu']);
  });
});

describe('pickWordSeoDefinition', () => {
  it('definisi valid tetap dipakai, terjemahan ikut tampil', () => {
    assert.deepEqual(pickWordSeoDefinition('kata ganti', ['aku'], 'fb'), {
      definition: 'kata ganti',
      showTranslation: true,
    });
  });

  it('definisi "-" diganti terjemahan', () => {
    assert.deepEqual(pickWordSeoDefinition('-', ['kamu', 'anda'], 'fb'), {
      definition: 'kamu, anda',
      showTranslation: false,
    });
  });

  it('tanpa definisi dan terjemahan pakai fallback', () => {
    assert.deepEqual(pickWordSeoDefinition(' - ', [], 'fb'), {
      definition: 'fb',
      showTranslation: false,
    });
  });
});
