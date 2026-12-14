import { bindings, defineConfig } from 'cf/config';
import * as entrypoint from './app/worker.ts' with { type: 'cf-worker' };

/**
 * Config Worker untuk @cloudflare/vite-plugin v2 + `cf deploy`.
 * Mode Vite (`staging` / `production`) memilih nama Worker - mengganti
 * override lama `--name` di wrangler-action.
 *
 * Binding: R2 sitemap, CF_VERSION_METADATA, nodejs_compat.
 * Jangan naikkan compatibilityDate tanpa alasan terpisah.
 */
const workerBase = {
  compatibilityDate: '2025-02-24',
  compatibilityFlags: ['nodejs_compat'],
  entrypoint,
  assets: {},
  observability: { enabled: true },
  env: {
    // id unik per deploy - cache HTML SSR pakai ini sebagai kunci.
    CF_VERSION_METADATA: bindings.versionMetadata(),
    // Sitemap harian (scripts/generate-sitemap.ts). Opsional di runtime:
    // objek kosong = route membangun ulang dari API.
    SITEMAP: bindings.r2({ name: 'sambasku-web-sitemap' }),
  },
};

export default defineConfig((ctx) => {
  switch (ctx.mode) {
    case 'staging':
      return {
        worker: {
          ...workerBase,
          name: 'sambasku-web-staging',
        },
      };
    case 'production':
      return {
        worker: {
          ...workerBase,
          name: 'sambasku-web-prod',
        },
      };
    default:
      return {
        worker: {
          ...workerBase,
          name: 'sambasku-web',
        },
      };
  }
});
