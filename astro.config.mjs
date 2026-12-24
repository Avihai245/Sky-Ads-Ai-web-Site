import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'
import i18n from './src/i18n/translate.mjs'

// The site's public address. Override with SITE_URL when building for another domain.
const site = process.env.SITE_URL || 'https://skyadsai.com'

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  integrations: [sitemap({ filter: page => !page.includes('/404') }), i18n()],
})
