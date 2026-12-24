import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

/** Di-root `web/` saat `pnpm test` (sama pola path relatif lain di suite). */
const dir = join(process.cwd(), 'app/application/i18n');

describe('i18nResources id-SBS alias', () => {
  it('resources.ts memetakan id-SBS ke katalog id (bukan id-SBS.json)', () => {
    const src = readFileSync(join(dir, 'resources.ts'), 'utf8');
    assert.match(src, /'id-SBS':\s*\{\s*translation:\s*id\s*\}/);
    assert.doesNotMatch(src, /import\s+idSbs\s+from\s+'\.\/locales\/id-SBS\.json'/);
  });

  it('id.json memuat key catatan coverage SBS', () => {
    const id = JSON.parse(readFileSync(join(dir, 'locales/id.json'), 'utf8')) as Record<
      string,
      string
    >;
    assert.ok(id.locale_sbsCoverageNotice_body?.startsWith('Kami sedang melengkapi terjemahan'));
  });
});