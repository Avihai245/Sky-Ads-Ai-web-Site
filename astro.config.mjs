import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'

// The site's public address. Override with SITE_URL when building for another domain.
const site = process.env.SITE_URL || 'https://skyadsai.com'

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  integrations: [sitemap({ filter: page => !page.includes('/404') })],
})
