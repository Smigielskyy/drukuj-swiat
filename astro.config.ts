// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

import { DEFAULT_LOCALE, LOCALES } from './src/i18n/config';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Production URL – used for canonical links, sitemap and Open Graph URLs.
  site: 'https://drukujswiat.pl',

  // Fully static output: `astro build` emits plain HTML/CSS/JS into `dist/`,
  // ready to upload to home.pl over FTP/SFTP. No Node.js server in production.
  output: 'static',

  // Emit `/uslugi/index.html` so clean URLs work on Apache without rewrites.
  build: {
    format: 'directory',
  },
  trailingSlash: 'always',

  // Polish now; English can be added later by extending LOCALES in src/i18n/config.ts.
  // Default locale has no URL prefix (/uslugi/), future locales will be prefixed (/en/services/).
  i18n: {
    defaultLocale: DEFAULT_LOCALE,
    locales: [...LOCALES],
    routing: {
      prefixDefaultLocale: false,
    },
  },

  integrations: [
    sitemap({
      i18n: {
        defaultLocale: DEFAULT_LOCALE,
        locales: { pl: 'pl-PL' },
      },
    }),
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});
