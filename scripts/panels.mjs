// Cuts the working area out of the full screenshots (without the side menu and the top bar), so the text in them is
// large enough to read on the site. Run after a screenshot changes: node scripts/panels.mjs
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
const sharp = createRequire(import.meta.url)('sharp')
// name: [left, top, right, bottom], as parts of the picture
const CUT = {
  'agency-home': [0, .1, .81, .66], approvals: [0, .165, .81, .76], autopilot: [0, .165, .81, .995], board: [0, .08, .81, 1],
  'business-campaigns': [0, .08, .81, 1], 'business-leads': [0, .08, .81, 1], campaigns: [0, .165, .81, 1], clients: [0, .08, .81, 1],
  integrations: [0, .165, .81, 1], library: [0, .165, .81, 1], 'new-campaign': [0, .165, .81, 1], owner: [0, .08, .81, 1], studio: [0, .165, .81, .965],
}
mkdirSync('src/assets/panels', { recursive: true })
for (const [n, [l, t, r, b]] of Object.entries(CUT)) {
  const im = sharp(`src/assets/screens/${n}.webp`), { width: w, height: h } = await im.metadata()
  const box = { left: Math.round(l * w), top: Math.round(t * h), width: Math.round((r - l) * w), height: Math.round((b - t) * h) }
  await im.extract(box).webp({ quality: 90 }).toFile(`src/assets/panels/${n}.webp`)
}
