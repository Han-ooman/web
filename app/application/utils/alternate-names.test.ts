import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { uniqueAlternateNames } from './alternate-names.ts';

describe('uniqueAlternateNames', () => {
  it('membuang duplikat dan nilai yang sama dengan name', () => {
    assert.deepEqual(
      uniqueAlternateNames('Kamus Sambas', [
        'SambasKu',
        'SambasKu',
        'Kamus Digital Sambas-Indonesia',
        'kamus sambas',
      ]),
      ['SambasKu', 'Kamus Digital Sambas-Indonesia'],
    );
  });

  it('mengabaikan nilai kosong dan beda kapitalisasi', () => {
    assert.deepEqual(
      uniqueAlternateNames('Kamus Sambas', ['', '  ', null, undefined, 'Sambasku', 'SambasKu ']),
      ['Sambasku'],
    );
  });
});
