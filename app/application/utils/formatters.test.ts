import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { eventTimeToIso, formatDateTimeId } from './formatters.ts';

describe('Jadwal acara Sambas (WIB)', () => {
  it('menyimpan tengah malam WIB sebagai hari sebelumnya di UTC', () => {
    assert.equal(eventTimeToIso('2027-01-01', ''), '2026-12-31T17:00:00.000Z');
    assert.equal(formatDateTimeId('2026-12-31T17:00:00Z'), '1 Jan 2027');
    assert.equal(formatDateTimeId('2027-01-01'), '1 Jan 2027');
  });

  it('menampilkan jam yang diinput kembali dalam WIB', () => {
    const iso = eventTimeToIso('2026-10-05', '09:30');
    assert.equal(iso, '2026-10-05T02:30:00.000Z');
    assert.equal(formatDateTimeId(iso), '5 Okt 2026, 09.30');
    assert.equal(formatDateTimeId(new Date('2026-10-05T00:00Z')), '5 Okt 2026, 07.00');
  });

  it('menangani input kosong dan waktu tidak valid', () => {
    assert.equal(eventTimeToIso('', '10:00'), null);
    assert.equal(eventTimeToIso('2026-10-05', '25:00'), null);
    assert.equal(formatDateTimeId('invalid'), '-');
    assert.equal(formatDateTimeId(null), '-');
  });
});
