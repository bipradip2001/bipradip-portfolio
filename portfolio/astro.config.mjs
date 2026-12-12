import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://bipradip-115.netlify.app',
  integrations: [sitemap()],
  server: { port: 4321 },
});
