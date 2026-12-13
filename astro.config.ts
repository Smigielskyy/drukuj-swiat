// @ts-check
import { defineConfig } from 'astro/config';
import type { AstroIntegration } from 'astro';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

import { DEFAULT_LOCALE, LOCALES } from './src/i18n/config';
import { INDEXABLE } from './src/config/indexing';
import { isRegisteredPath } from './src/data/pages';

/**
 * Internal design-system page at /styleguide/.
 * Available in `astro dev`, or in a build run with STYLEGUIDE=1 (for review).
 * Never included in a normal production build.
 */
const includeStyleguide = process.env['STYLEGUIDE'] === '1';
const styleguide = (): AstroIntegration => ({
  name: 'drukujswiat:styleguide',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command === 'dev' || includeStyleguide) {
        injectRoute({ pattern: '/styleguide', entrypoint: './src/dev/styleguide.astro' });
      }
    },
  },
});

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Production URL – used for canonical links, sitemap and Open Graph URLs.
  site: 'https://drukujswiat.pl',

  // Fully static output: `astro build` emits plain HTML/CSS/JS into `dist/`,
  // ready to upload to home.pl over FTP/SFTP. No Node.js server in production.
  output: 'static',

  // Emit `/druk-scienny/index.html` so clean URLs work on Apache without rewrites.
  build: {
    format: 'directory',
  },
  trailingSlash: 'always',

  // Polish now; English can be added later by extending LOCALES in src/i18n/config.ts.
  // Default locale has no URL prefix (/druk-scienny/), future locales will be prefixed (/en/...).
  i18n: {
    defaultLocale: DEFAULT_LOCALE,
    locales: [...LOCALES],
    routing: {
      prefixDefaultLocale: false,
    },
  },

  integrations: [
    styleguide(),
    // The sitemap exists only in an approved production build (see
    // src/config/indexing.ts): staging builds never list URLs for crawlers.
    ...(INDEXABLE
      ? [
          sitemap({
            // Only pages from the registry (src/data/pages.ts) are listed.
            filter: (page) => isRegisteredPath(new URL(page).pathname),
            i18n: {
              defaultLocale: DEFAULT_LOCALE,
              locales: { pl: 'pl-PL' },
            },
          }),
        ]
      : []),
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});
