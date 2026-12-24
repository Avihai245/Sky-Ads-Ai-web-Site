// Draws the frames of the opening film (sky.html) as PNG files. Needs Playwright, like scripts/og.mjs.
// node render.mjs <width> <height> <0 night | 1 day> <first frame> <last frame> <frames a second> <folder>
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
import { writeFileSync, mkdirSync } from 'node:fs'
const [w, h, day, from, to, fps, dir] = process.argv.slice(2)
mkdirSync(dir, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] })
const p = await b.newPage(); p.on('pageerror', e => { console.error(String(e)); process.exit(1) })
await p.goto(`file://${process.cwd()}/sky.html?w=${w}&h=${h}`); await p.waitForFunction('window.ok', null, { timeout: 20000 })
const t0 = Date.now()
for (let i = +from; i < +to; i++) { const u = await p.evaluate(([t, d]) => window.frame(t, d), [i / +fps, +day]); writeFileSync(`${dir}/${String(i).padStart(4, '0')}.png`, Buffer.from(u.split(',')[1], 'base64')) }
console.log('frames', to - from, 'sec per frame', ((Date.now() - t0) / 1000 / (to - from)).toFixed(2)); await b.close()
