// Draws the share images (public/og/*.jpg, 1200x630) from the built site. Run after a title changes: npm run build && npm run og
import { createRequire } from 'node:module'
import { readFileSync, readdirSync, mkdirSync } from 'node:fs'
const require = createRequire(import.meta.url)
let chromium
try { ({ chromium } = require('playwright')) } catch { console.error('Playwright is needed only for this script: npm i -D playwright'); process.exit(1) }
const font = f => `data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/ibm-plex-sans-hebrew/files/ibm-plex-sans-hebrew-${f}-500-normal.woff2`).toString('base64')}`
const mark = 'M17 41A12 12 0 0 1 16.13 17.03A15 15 0 0 1 45.48 15.09A13 13 0 1 1 47 41Z'
const page = (t, c, a, b) => `<html dir="rtl"><style>
@font-face{font-family:R;src:url(${font('hebrew')});unicode-range:U+0590-05FF,U+20AA}@font-face{font-family:R;src:url(${font('latin')})}
*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;padding:70px 76px;font-family:R;color:#fff;display:flex;flex-direction:column;justify-content:space-between;background:radial-gradient(60% 46% at 12% 108%,#fff,transparent 72%),radial-gradient(70% 40% at 80% 112%,#ffffffd9,transparent 74%),radial-gradient(34% 46% at 16% 78%,#FFE2C4e6,#FFD9C080 34%,#FFD9C026 66%,transparent),linear-gradient(180deg,#0B1638,color-mix(in oklab,${b},#0B1E58 55%) 55%,${a})}
.b{display:flex;gap:16px;align-items:center;font-size:40px;font-weight:600;letter-spacing:-.045em;direction:ltr;align-self:flex-start}.b i{font-style:normal;font-size:20px;letter-spacing:0;background:#0F6FD6;color:#fff;border-radius:99px;padding:3px 11px;margin:-14px 0 0 -8px}
h1{margin:0;font-size:${t.length > 58 ? 64 : 74}px;font-weight:500;letter-spacing:-.035em;line-height:1.12;max-width:1000px;text-wrap:balance}p{margin:0;font-size:28px;color:#071236;font-weight:500}</style>
<div class="b"><svg width="66" height="48" viewBox="0 0 64 46"><path d="${mark}" fill="#fff" stroke="#0A0F1C" stroke-width="5.5" stroke-linejoin="round" style="paint-order:stroke"/></svg>Sky Ads<i>Ai</i></div><h1>${t}</h1><p>${c}</p></html>`
const jobs = [['default', 'לוחצים פעם אחת. כל השיווק רץ לבד.', 'קמפיינים, דפי נחיתה, סושיאל, SEO ו-GEO', '#8CC6F8', '#3F97E8']]
for (const f of readdirSync('src/content/blog')) {
  const s = readFileSync(`src/content/blog/${f}`, 'utf8'), g = k => s.match(new RegExp(`^${k}: '(.*)'$`, 'm'))[1]
  const [a, b] = JSON.parse(s.match(/^tint: (.*)$/m)[1].replace(/'/g, '"'))
  jobs.push([f.replace('.md', ''), g('title'), g('category'), a, b])
}
mkdirSync('public/og', { recursive: true })
const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1200, height: 630 } })
for (const [n, ...r] of jobs) { await p.setContent(page(...r)); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `public/og/${n}.jpg`, type: 'jpeg', quality: 86 }) }
await br.close(); console.log(`${jobs.length} images`)
