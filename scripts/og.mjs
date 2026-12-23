// Draws the share images (public/og/*.jpg, 1200x630) from the built site. Run after a title changes: npm run build && npm run og
import { createRequire } from 'node:module'
import { readFileSync, readdirSync, mkdirSync } from 'node:fs'
import { LANGS } from '../src/i18n/langs.mjs'
import { dictionary } from '../src/i18n/translate.mjs'
const require = createRequire(import.meta.url)
let chromium
try { ({ chromium } = require('playwright')) } catch { console.error('Playwright is needed only for this script: npm i -D playwright'); process.exit(1) }
const font = f => `data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/ibm-plex-sans-hebrew/files/ibm-plex-sans-hebrew-${f}-600-normal.woff2`).toString('base64')}`
const mark = 'M17 42A12 12 0 0 1 16.13 18.03A15 15 0 0 1 45.48 16.09A13 13 0 1 1 47 42Z'
const arabic = `data:font/woff2;base64,${readFileSync('node_modules/@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-600-normal.woff2').toString('base64')}`
const page = (t, c, dir, code) => `<html dir="${dir}"><style>@font-face{font-family:R;src:url(${arabic});unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFF}
@font-face{font-family:R;src:url(${font('hebrew')});unicode-range:U+0590-05FF,U+20AA}@font-face{font-family:R;src:url(${font('latin')})}
*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;padding:64px 72px;font-family:R;color:#F3F5F8;display:flex;flex-direction:column;justify-content:space-between;background:#0B0E14;position:relative}
svg.f{position:absolute;inset:0;z-index:-1;${dir === 'ltr' ? 'transform:scaleX(-1)' : ''}}.b{display:flex;gap:16px;align-items:center;font-size:38px;font-weight:600;letter-spacing:-.02em;direction:ltr;align-self:flex-start}.b i{font-style:normal;color:#84AEFF}
h1{margin:0;font-size:${t.length > 72 ? 54 : t.length > 58 ? 62 : 72}px;font-weight:600;letter-spacing:${code === 'ar' ? '0' : '-.025em'};line-height:${code === 'ar' ? 1.35 : 1.14};max-width:980px;text-wrap:balance}p{margin:0;padding-top:22px;border-top:1px solid #3A4456;font-size:27px;color:#BAC3D1;font-weight:500}</style>
<svg class="f" width="1200" height="630">${dots}</svg><div class="b"><svg width="60" height="45" viewBox="0 0 64 48"><path d="${mark}" fill="none" stroke="#F3F5F8" stroke-width="4" stroke-linejoin="round"/></svg><span>Sky Ads <i>Ai</i></span></div><h1>${t}</h1><p>${c}</p></html>`
// the same field as on the site, drawn once
const wave = (x, y) => Math.sin(x * .011 + Math.sin(y * .012) * 1.7) * Math.cos(y * .014 - x * .004) * .5 + .5
let dots = ''
for (let y = 6; y < 630; y += 12) for (let x = 6; x < 1200; x += 12) { const d = Math.max(0, wave(x, y) - .42) * 1.7 * Math.max(0, 1 - x / 760) * Math.max(0, 1 - y / 560); dots += `<circle cx="${x}" cy="${y}" r="${(.6 + 4 * d).toFixed(1)}" fill="#5B93FF" opacity="${(.12 + .5 * d).toFixed(2)}"/>` }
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
