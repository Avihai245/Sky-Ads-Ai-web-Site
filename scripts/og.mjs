// Draws the share images (public/og/*.jpg, 1200x630) from the built site. Run after a title changes: npm run build && npm run og
import { createRequire } from 'node:module'
import { readFileSync, readdirSync, mkdirSync } from 'node:fs'
import { LANGS } from '../src/i18n/langs.mjs'
import { dictionary } from '../src/i18n/translate.mjs'
const require = createRequire(import.meta.url)
let chromium
try { ({ chromium } = require('playwright')) } catch { console.error('Playwright is needed only for this script: npm i -D playwright'); process.exit(1) }
const file = f => `data:font/woff2;base64,${readFileSync(`node_modules/${f}`).toString('base64')}`
const heebo = file('@fontsource-variable/heebo/files/heebo-hebrew-wght-normal.woff2'), latin = file('@fontsource-variable/heebo/files/heebo-latin-wght-normal.woff2'), inter = file('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2')
const arabic = file('@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-600-normal.woff2')
// the logo is the one on the site
const brand = readFileSync('src/components/Brand.astro', 'utf8'), logo = brand.slice(brand.indexOf('<svg'), brand.lastIndexOf('</svg>') + 6)
const page = (t, c, dir, code) => `<html dir="${dir}"><style>@font-face{font-family:R;font-weight:100 900;src:url(${arabic});unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFF}
@font-face{font-family:R;src:url(${heebo});font-weight:100 900;unicode-range:U+0590-05FF,U+20AA}@font-face{font-family:R;font-weight:100 900;src:url(${code === 'he' ? latin : inter});unicode-range:U+0000-024F,U+2000-206F,U+20AC}
*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;padding:60px 72px;font-family:R;color:#0A0F1C;display:flex;flex-direction:column;justify-content:space-between;background:radial-gradient(56% 74% at ${dir === 'rtl' ? '8%' : '92%'} 6%,rgba(150,195,250,.95),transparent 74%),radial-gradient(60% 70% at 60% 110%,#fff,transparent 70%),#ECEFF3}
.b{display:flex;gap:22px;align-items:center;direction:ltr;align-self:flex-start}.brand-mark{height:52px;overflow:visible}.brand-mark path{fill:#fff;stroke:#0A0F1C;stroke-width:5.5;stroke-linejoin:round;paint-order:stroke}.brand-word{height:54px;overflow:visible;fill:#0A0F1C}.brand-word rect{fill:#1D9BF0}.brand-ai{fill:#fff}
h1{margin:0;font-size:${t.length > 72 ? 56 : t.length > 58 ? 64 : 76}px;font-weight:500;letter-spacing:${code === 'ar' ? '0' : '-.03em'};line-height:${code === 'ar' ? 1.35 : 1.1};max-width:1000px;text-wrap:balance}p{margin:0;align-self:flex-start;padding:13px 26px;border:1.5px solid #fff;border-radius:99px;background:rgba(255,255,255,.72);box-shadow:0 20px 40px -26px rgba(30,60,110,.6);font-size:26px;color:#374151}</style>
<div class="b">${logo}</div><h1>${t}</h1><p>${c}</p></html>`
const jobs = [['default', 'מערכת AI שמנהלת את השיווק מקצה לקצה', 'קמפיינים, דפי נחיתה, תוכן, SEO ו-GEO, לידים ודוחות']]
for (const f of readdirSync('src/content/blog')) {
  const s = readFileSync(`src/content/blog/${f}`, 'utf8'), g = k => s.match(new RegExp(`^${k}: '(.*)'$`, 'm'))[1]
  jobs.push([f.replace('.md', ''), g('title'), g('category')])
}
const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1200, height: 630 } })
for (const l of LANGS) {
  const d = dictionary(l.code), dir = l.code === 'he' ? 'public/og' : `public/og/${l.code}`, say = s => { if (l.code === 'he' || d[s]) return l.code === 'he' ? s : d[s]; throw new Error(`${l.code}: no translation for "${s}"`) }
  mkdirSync(dir, { recursive: true })
  for (const [n, t, c] of jobs) { await p.setContent(page(say(t), say(c), l.dir, l.code)); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${dir}/${n}.jpg`, type: 'jpeg', quality: 84 }) }
}
await br.close(); console.log(`${jobs.length * LANGS.length} images`)
