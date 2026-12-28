import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Set SITE_URL in the environment (or .env) once the production domain is known.
// It drives canonical URLs, the sitemap and social-sharing metadata.
const site = process.env.SITE_URL || 'https://www.example.com';
// Set BASE_PATH only when the site is served from a sub-folder, as on GitHub
// Pages (https://<user>.github.io/<repository>/). Leave it unset on a domain of its own.
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  integrations: [
    sitemap({ filter: (page) => !page.includes('/admin') && !page.includes('/credits') }),
  ],
  prefetch: { defaultStrategy: 'hover' },
  image: {
    // Remote thumbnails returned by the Instagram / YouTube integrations.
    remotePatterns: [
      { protocol: 'https', hostname: '**.ytimg.com' },
      { protocol: 'https', hostname: '**.cdninstagram.com' },
      { protocol: 'https', hostname: '**.fbcdn.net' },
    ],
  },
});
