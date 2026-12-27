// The opening picture: a wide dotted globe under the glass cloud. Small clouds leave it, land on a point, and the point lights up.
// It moves only while it is on the screen; with reduced motion, or without a graphics chip, it is one still picture.
import { isDark, onTheme } from './theme'
import { soft } from './soft'
type P3 = [number, number, number]
interface Trip { i: number; t: number; dur: number; ox: number; lift: number }
export function reach(cv: HTMLCanvasElement, cloud: HTMLElement) {
  const c = cv.getContext('2d')
  if (!c) return
  const still = soft() || matchMedia('(prefers-reduced-motion: reduce)').matches
  const N = innerWidth < 720 ? 1100 : 2000, dots: P3[] = [], lit = new Float32Array(N), LEVELS = 5
  for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963; dots.push([Math.cos(a) * r, y, Math.sin(a) * r]) }
  if (still) for (let i = 0; i < N; i += 9) lit[i] = 1
  let w = 0, h = 0, k = 1, R = 0, cx = 0, cy = 0, ox = 0, oy = 0, big = 1, dark = isDark(cv), seen = false, raf = 0, last = 0, clock = 9, next = .4, mx = 0, turn = 0
  let trips: Trip[] = [], rings: { i: number; t: number; pop: boolean }[] = []
  const puff = document.createElement('canvas'), plus = document.createElement('canvas')
  // the little cloud and the "+1" are drawn once and stamped, so a phone does not draw shadows on every frame
  const stamps = () => {
    puff.width = puff.height = 96; const p = puff.getContext('2d')!, z = 24
    p.translate(48, 42); p.fillStyle = dark ? '#E9F3FE' : '#FFFFFF'; p.shadowColor = dark ? 'rgba(60,160,250,.55)' : 'rgba(40,90,160,.42)'; p.shadowBlur = 18; p.shadowOffsetY = dark ? 0 : 8
    p.beginPath(); p.arc(-.58 * z, .12 * z, .42 * z, 0, 7); p.arc(0, -.2 * z, .6 * z, 0, 7); p.arc(.58 * z, .1 * z, .46 * z, 0, 7); p.ellipse(0, .32 * z, .96 * z, .3 * z, 0, 0, 7); p.fill()
    plus.width = 160; plus.height = 100; const q = plus.getContext('2d')!; q.scale(2, 2)
    q.fillStyle = dark ? '#1A2436' : '#FFFFFF'; q.shadowColor = 'rgba(30,60,110,.3)'; q.shadowBlur = 14; q.shadowOffsetY = 6; q.beginPath(); q.roundRect(15, 12, 50, 22, 11); q.fill(); q.shadowColor = 'transparent'
    q.strokeStyle = dark ? '#4FD3A0' : '#12A06E'; q.lineWidth = 2; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.moveTo(25, 23); q.lineTo(28.5, 26.5); q.lineTo(35, 19.5); q.stroke()
    q.fillStyle = dark ? '#FFFFFF' : '#0A0F1C'; q.font = '600 12px system-ui, sans-serif'; q.textBaseline = 'middle'; q.fillText('+1', 42, 23.5)
  }
  const size = () => {
    w = cv.clientWidth; h = cv.clientHeight; if (!w || !h) return
    k = Math.min(w < 720 ? 1.75 : 1.5, devicePixelRatio || 1); cv.width = Math.round(w * k); cv.height = Math.round(h * k)
    const a = cv.getBoundingClientRect(), b = cloud.getBoundingClientRect(); big = Math.min(1, b.width / 600)
    ox = b.left - a.left + b.width / 2; oy = b.top - a.top + b.height * .56; R = Math.min(Math.max(w * .64, 420), 940); cx = w / 2; cy = oy + 104 * Math.max(.7, big) + R
  }
  const CT = Math.cos(.42), ST = Math.sin(.42)
  const paint = (dt: number) => {
    if (!w) return
    turn += (mx - turn) * Math.min(1, dt * 4)
    const rot = clock * .16 + turn * .5, cr = Math.cos(rot), sr = Math.sin(rot)
    const at = (p: P3): P3 => { const x = p[0] * cr + p[2] * sr, z = -p[0] * sr + p[2] * cr; return [cx + x * R, cy - (p[1] * CT - z * ST) * R, p[1] * ST + z * CT] }
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h)
    const levels: number[][] = Array.from({ length: LEVELS }, () => [])
    const bright: [number, number, number][] = []
    for (let i = 0; i < N; i++) {
      const q = at(dots[i]); if (q[2] < 0 || q[1] > h + 4) continue
      if (lit[i] > 0) { bright.push([q[0], q[1], lit[i]]); if (!still) lit[i] = Math.max(0, lit[i] - dt * .45) } else levels[Math.min(LEVELS - 1, Math.floor(q[2] * LEVELS))].push(q[0], q[1])
    }
    const base = dark ? '150,176,214' : '96,112,140'
    levels.forEach((l, n) => { c.fillStyle = `rgba(${base},${(.14 + .52 * (n + .5) / LEVELS).toFixed(2)})`; c.beginPath(); for (let j = 0; j < l.length; j += 2) { c.moveTo(l[j] + 1.3, l[j + 1]); c.arc(l[j], l[j + 1], 1.3, 0, 6.283) } c.fill() })
    for (const [x, y, l] of bright) { c.fillStyle = `rgba(29,155,240,${.35 + .65 * l})`; c.beginPath(); c.arc(x, y, 1.6 + 2.2 * l, 0, 6.283); c.fill() }
    if (still) return
    next -= dt
    if (next <= 0) { next = w < 720 ? .34 : .2; for (let n = 0; n < 6; n++) { const i = (Math.random() * N) | 0, q = at(dots[i]); if (q[2] > .2 && q[1] < h - 8 && q[0] > 0 && q[0] < w) { trips.push({ i, t: clock, dur: 1.5 + Math.random() * .9, ox: ox + (Math.random() - .5) * 220 * big, lift: 60 + Math.random() * 140 * big }); break } } }
    c.lineCap = 'round'
    trips = trips.filter(s => {
      const p = (clock - s.t) / s.dur, u = p * p * (3 - 2 * p), q = at(dots[s.i])
      if (p >= 1) { lit[s.i] = 1; rings.push({ i: s.i, t: clock, pop: Math.random() < .4 }); return false }
      const bx = (s.ox + q[0]) / 2, by = Math.min(oy, q[1]) - s.lift, pt = (t: number) => { const v = 1 - t; return [v * v * s.ox + 2 * v * t * bx + t * t * q[0], v * v * oy + 2 * v * t * by + t * t * q[1]] }
      for (let j = 0; j < 12; j++) {
        const a = pt(Math.max(0, u - .42 + j * .035)), b = pt(Math.max(0, u - .42 + (j + 1) * .035)), f = (j + 1) / 12
        for (const [rgb, al, lw] of [[dark ? '120,190,250' : '255,255,255', dark ? .22 : .85, 1 + f * 7], ['29,155,240', .5, .8 + f * .8]] as const) { c.strokeStyle = `rgba(${rgb},${f * al})`; c.lineWidth = lw; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke() }
      }
      const e = pt(u), z = 60 * (1 - .5 * u) * Math.min(1, p * 6) * Math.max(.75, big); c.drawImage(puff, e[0] - z / 2, e[1] - z / 2, z, z); return true
    })
    rings = rings.filter(r => {
      const p = (clock - r.t) / 1.5; if (p >= 1) return false
      const q = at(dots[r.i]), s = Math.min(1, p * 1.8); if (q[2] <= 0) return true
      c.strokeStyle = `rgba(29,155,240,${(1 - s) * .7})`; c.lineWidth = 1.4; c.beginPath(); c.ellipse(q[0], q[1], 4 + s * 30, (4 + s * 30) * .55, 0, 0, 6.283); c.stroke()
      if (r.pop) { c.globalAlpha = Math.max(0, Math.sin(Math.PI * Math.min(1, p * 1.15))); c.drawImage(plus, q[0] - 40, q[1] - 43 - p * 16, 80, 50); c.globalAlpha = 1 }
      return true
    })
  }
  const loop = (now: number) => {
    raf = 0; if (!seen || document.hidden) { last = 0; return }
    if (!last || now - last > 22) { const dt = last ? Math.min(.1, (now - last) / 1000) : .016; last = now; clock += dt; paint(dt) }
    raf = requestAnimationFrame(loop)
  }
  const go = () => { if (seen && !raf && !still) raf = requestAnimationFrame(loop) }
  stamps(); new ResizeObserver(() => { size(); paint(0); cv.classList.add('up') }).observe(cv)
  new IntersectionObserver(e => { seen = e[0].isIntersecting; go() }).observe(cv)
  document.addEventListener('visibilitychange', go)
  onTheme(() => { dark = isDark(cv); stamps(); paint(0) })
  if (!still) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5 }, { passive: true })
}
