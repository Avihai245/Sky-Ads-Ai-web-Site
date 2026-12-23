// The globe: land as light on a dark ball, drawn as dots on a plain canvas. It turns to one city after another, or to
// the one that was pressed. Stops when not seen, and with reduced motion it only stands on the chosen city.
import { isDark, onTheme } from './theme'
import { LAND, POINTS } from '../data/land'
export function globe(root: HTMLElement) {
  const cv = root.querySelector('canvas')!, c = cv.getContext('2d')!, still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const G = Math.PI * (3 - Math.sqrt(5)), R = Math.PI / 180
  const dots: Float32Array = (() => { let i = 0; const o: number[] = []; for (const g of LAND.split(' ')) { i += parseInt(g, 36); const y = 1 - 2 * (i + .5) / POINTS, r = Math.sqrt(1 - y * y), a = i * G; o.push(r * Math.sin(a), y, r * Math.cos(a)) } return new Float32Array(o) })()
  const btn = [...root.querySelectorAll<HTMLButtonElement>('[data-lat]')]
  const city = btn.map(b => { const la = Number(b.dataset.lat) * R, lo = Number(b.dataset.lon) * R; return { la, lo, x: Math.cos(la) * Math.sin(lo), y: Math.sin(la), z: Math.cos(la) * Math.cos(lo) } })
  let on = 0, lon = city[0].lo - (still ? 0 : 1.1), lat = .5, seen = false, raf = 0, last = 0, held = 0, wide = cv.clientWidth
  const NIGHT = { ball: ['#1A2438', '#121927', '#0C1018'], halo: '120,165,255', land: '#8FA6CC', ring: '#84AEFF', here: '#5B93FF', city: '#FFFFFF' }, DAY = { ball: ['#FFFFFF', '#EDF2FB', '#D6E1F4'], halo: '70,120,230', land: '#4F6A9C', ring: '#1A5FEB', here: '#1A5FEB', city: '#0B0E14' }
  let ink = NIGHT
  const draw = (t: number) => {
    ink = isDark(root) ? NIGHT : DAY
    const d = Math.min(2, devicePixelRatio || 1), w = Math.round(wide * d)
    if (cv.width !== w) { cv.width = w; cv.height = w }
    const r = w * .46, m = w / 2, sy = Math.sin(lon), cy = Math.cos(lon), sx = Math.sin(lat), cx = Math.cos(lat)
    const at = (x: number, y: number, z: number) => { const X = x * cy - z * sy, Z = x * sy + z * cy; return [X, y * cx - Z * sx, y * sx + Z * cx] }
    c.clearRect(0, 0, w, w)
    let g = c.createRadialGradient(m - r * .3, m - r * .5, r * .1, m, m, r); g.addColorStop(0, ink.ball[0]); g.addColorStop(.6, ink.ball[1]); g.addColorStop(1, ink.ball[2])
    c.fillStyle = g; c.beginPath(); c.arc(m, m, r, 0, 7); c.fill()
    g = c.createRadialGradient(m, m, r * .97, m, m, r * 1.085); g.addColorStop(0, `rgba(${ink.halo},.22)`); g.addColorStop(1, `rgba(${ink.halo},0)`)
    c.fillStyle = g; c.beginPath(); c.arc(m, m, r * 1.085, 0, Math.PI * 2); c.arc(m, m, r * .995, 0, Math.PI * 2); c.fill('evenodd')
    for (let i = 0; i < dots.length; i += 3) {
      const [X, Y, Z] = at(dots[i], dots[i + 1], dots[i + 2])
      if (Z < .04) continue
      c.globalAlpha = .2 + .75 * Z; c.fillStyle = ink.land
      const s = r * .0082 * (.45 + .55 * Z); c.beginPath(); c.arc(m + X * r, m - Y * r, s, 0, 7); c.fill()
    }
    city.forEach((p, n) => {
      const [X, Y, Z] = at(p.x, p.y, p.z)
      if (Z < .05) return
      const x = m + X * r, y = m - Y * r, k = n === on ? 1 : .55
      if (n === on) for (const o of [0, .5]) { const f = still ? .5 : (t / 2200 + o) % 1; c.globalAlpha = (1 - f) * .8; c.strokeStyle = ink.ring; c.lineWidth = r * .006; c.beginPath(); c.arc(x, y, r * (.02 + .1 * f), 0, 7); c.stroke() }
      c.globalAlpha = 1; c.fillStyle = n === on ? ink.here : ink.city; c.beginPath(); c.arc(x, y, r * .017 * k, 0, 7); c.fill()
    })
    c.globalAlpha = 1
  }
  const pick = (n: number) => { on = n; btn.forEach((b, i) => (b.ariaPressed = String(i === n))); if (still) { lon = city[n].lo; lat = city[n].la * .8; draw(0) } }
  const loop = (t: number) => {
    raf = 0; if (!seen || document.hidden) return
    if (t - last > 30) {
      if (t - held > 4600) { held = t; pick((on + 1) % city.length) }
      last = t; let d = city[on].lo - .18 - lon; d = Math.atan2(Math.sin(d), Math.cos(d)); lon += d * .045; lat += (city[on].la * .8 - lat) * .045; draw(t)
    }
    raf = requestAnimationFrame(loop)
  }
  const clock = () => btn.forEach(b => { b.querySelector('time')!.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: b.dataset.zone }).format(new Date()) })
  clock(); setInterval(clock, 15000)
  btn.forEach((b, n) => b.addEventListener('click', () => { held = performance.now() + 9000; pick(n) }))
  const go = () => { if (still) draw(0); else if (!raf) { held = performance.now(); raf = requestAnimationFrame(loop) } }
  pick(0); onTheme(() => { if (still) draw(0) })
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) go() }, { rootMargin: '100px' }).observe(cv)
  document.addEventListener('visibilitychange', () => { if (!document.hidden && seen) go() })
  new ResizeObserver(() => { wide = cv.clientWidth; if (still) draw(0) }).observe(cv)
}
