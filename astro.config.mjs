import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://martinhajek.me',
  trailingSlash: 'always',
  adapter: cloudflare({
    configPath: './wrangler.generated.json',
    imageService: 'passthrough',
    persistState: { path: './.wrangler/state' },
    prerenderEnvironment: 'node',
  }),
  session: false,
  devToolbar: { enabled: false },
});
