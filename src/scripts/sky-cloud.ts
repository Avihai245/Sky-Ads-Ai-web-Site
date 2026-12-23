// The app's glass cloud (src/components/SkyCloud.tsx), without React. Decoration only: it stops while hidden
// and is one still frame with reduced motion.
import { isDark, onTheme } from './theme'
const SPHERES: [number, number, number, number][] = [
  [-.72, .1, 0, .46], [-.1, -.24, 0, .72], [.62, 0, 0, .54], [.08, .16, .34, .46], [-.06, .16, -.34, .46],
  [.34, -.1, 0, .5], [-.84, .34, 0, .31], [-.56, .37, 0, .31], [-.28, .38, 0, .31], [0, .38, 0, .31], [.28, .38, 0, .31], [.56, .37, 0, .31], [.82, .34, 0, .31],
]
const wave = (t: number, a: number, b: number, c: number) => (Math.sin(t * a) + Math.sin(t * b + 1.3) * .6 + Math.sin(t * c + 4.1) * .8) / 2.4

export function skyCloud(cv: HTMLCanvasElement) {
    const cw = cv.clientWidth, ch = cv.clientHeight
    if (!cw || !ch) return // hidden: nothing to draw
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const sc = Math.min(1.3, 740 / cw), W = cv.width = Math.round(cw * sc), H = cv.height = Math.round(ch * sc), N = W * H
    const img = ctx.createImageData(W, H), d = img.data
    const E = new Float32Array(N), NX = new Float32Array(N), NY = new Float32Array(N), NZ = new Float32Array(N), CV = new Float32Array(N)
    const u = Math.min(W / 2.95, H / 2.1), K = 5
    const J = SPHERES.map(() => [0, 0, 0, 0])
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    let alive = true, seen = true, raf = 0, last = -100, start: number | null = null, prev = 0
    let ry = reduce ? 0 : 1.7, rx = reduce ? 0 : -.3, vry = 0, vrx = 0, py0 = 0, vpy = 0, lxs = -.42, lys = -.72, mx = 0, my = 0
    let wake = 0
    const onMove = (e: PointerEvent) => { mx = e.clientX / window.innerWidth - .5; my = e.clientY / window.innerHeight - .5; wake = performance.now() + 1200 }

    let day = !isDark(cv)
    const draw = (ts: number) => {
      if (!alive) return
      // full rate while it forms and while the pointer moves; a slow drift otherwise, so it never competes with the app
      const gap = start === null || ts - start < 1500 || ts < wake ? 48 : 200
      if (seen && !document.hidden && ts - last > gap) {
        last = ts
        if (start === null && ts > 41) { start = ts; prev = ts }
        const dt = start === null ? 0 : Math.min(.05, (ts - prev) / 1000); prev = ts
        const T = ts * 0.001, p = start === null ? 1 : Math.min(1, (ts - start) / 900), ea = 1 - Math.pow(1 - p, 4), spread = 1 + (1 - ea) * 1.5, grow = .4 + .6 * ea
        const tyaw = wave(T, .31, .53, .17) * .3 + mx * 1.15, tpitch = wave(T, .23, .41, .13) * .08 + my * .42
        vry += ((tyaw - ry) * 22 - vry * 5.2) * dt; ry += vry * dt; vrx += ((tpitch - rx) * 22 - vrx * 5.2) * dt; rx += vrx * dt
        const tpy = Math.sin(T * .9) * .045 + wave(T, .37, .61, .19) * .03; vpy += ((tpy - py0) * 14 - vpy * 4) * dt; py0 += vpy * dt
        const tx = wave(T, .21, .34, .11) * .06, sq = 1 + Math.max(-.05, Math.min(.05, vpy * .35))
        const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), ox = W / 2 + tx * u, oy = H / 2 + u * .13 + py0 * u
        const kl = dt ? Math.min(1, dt * 5) : 1
        lxs += (-.42 + mx * 1.6 + wave(T, .27, .45, .15) * .25 - lxs) * kl; lys += (-.72 + my * .9 - lys) * kl
        let lx = lxs, ly = lys, lz = .62; const ll = Math.sqrt(lx * lx + ly * ly + lz * lz); lx /= ll; ly /= ll; lz /= ll
        let hx = lx, hy = ly, hz = lz + 1; const hl = Math.sqrt(hx * hx + hy * hy + hz * hz); hx /= hl; hy /= hl; hz /= hl
        for (let n = 0; n < SPHERES.length; n++) {
          const j = J[n], lag = SPHERES[n][1] < .2 ? 1 : .45, gx = -vry * .07 * lag, gy = -vrx * .07 * lag - vpy * .5 * lag
          j[2] += ((gx - j[0]) * 60 - j[2] * 7) * dt; j[0] += j[2] * dt; j[3] += ((gy - j[1]) * 60 - j[3] * 7) * dt; j[1] += j[3] * dt
        }
        for (let pass = 0; pass < 2; pass++) {
          const inner = pass === 0, rs = inner ? .8 : 1
          E.fill(0); NX.fill(0); NY.fill(0); NZ.fill(0); CV.fill(0)
          for (let n = 0; n < SPHERES.length; n++) {
            const s = SPHERES[n]
            const bx = (s[0] + J[n][0] + Math.sin(T * .9 + n * 1.9) * .018) * spread, by = ((s[1] + J[n][1] + Math.sin(T * 1.1 + n * 2.3) * .018) / sq) * spread, bz = s[2] * spread
            const x = bx * cy + bz * sy, z0 = -bx * sy + bz * cy, y = by * cx - z0 * sx, z = by * sx + z0 * cx
            const r = s[3] * u * grow * rs * (1 + Math.sin(T * 1.3 + n * 1.3) * .018), px = ox + x * u * sq, py = oy + y * u
            const x0 = Math.max(0, Math.floor(px - r - 1)), x1 = Math.min(W - 1, Math.ceil(px + r + 1)), y0 = Math.max(0, Math.floor(py - r - 1)), y1 = Math.min(H - 1, Math.ceil(py + r + 1)), r2 = r * r, ro = (r + .5) * (r + .5)
            for (let jy = y0; jy <= y1; jy++) for (let i = x0; i <= x1; i++) {
              const dx = i - px, dy = jy - py, q = dx * dx + dy * dy
              if (q > ro) continue
              const k = jy * W + i, c = Math.min(1, r + .5 - Math.sqrt(q))
              if (c > CV[k]) CV[k] = c
              if (q >= r2) continue
              const dz = Math.sqrt(r2 - q), w = Math.exp(K * (z + dz / u))
              E[k] += w; NX[k] += w * dx / r; NY[k] += w * dy / r; NZ[k] += w * dz / r
            }
          }
          for (let k = 0, o = 0; k < N; k++, o += 4) {
            const e = E[k]
            if (e <= 0) { if (inner) d[o + 3] = 0; continue }
            let nx = NX[k] / e, ny = NY[k] / e, nz = NZ[k] / e
            const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l
            const dif = Math.max(0, nx * lx + ny * ly + nz * lz), up = .5 - .5 * ny, fres = Math.pow(1 - Math.max(0, nz), 2.6)
            const sh = Math.max(0, nx * hx + ny * hy + nz * hz), spec = Math.pow(sh, 64) * .9, soft = Math.pow(sh, 12) * .22
            if (inner) { d[o] = day ? 74 : 190; d[o + 1] = day ? 126 : 216; d[o + 2] = day ? 226 : 255; d[o + 3] = 255 * Math.min(1, .03 + .34 * fres + (day ? 0 : spec * .55)) * CV[k]; continue }
            const cau = Math.pow(Math.max(0, -(nx * lx + ny * ly)) * (1 - nz * .4), 5) * .5, edge = Math.exp(-(nz - .3) * (nz - .3) / .014) * .18
            let lt = .3 + .34 * up + .45 * dif + soft; lt = lt < 0 ? 0 : lt > 1 ? 1 : lt; lt = lt * lt * (3 - 2 * lt)
            const hi = Math.min(1, spec + cau + fres * up * .45), m = (1 - edge) * (1 - hi), a = Math.min(1, .06 + .52 * fres + hi * .82 + edge * .42) * CV[k]
            const R = ((day ? 44 : 118) + 96 * lt) * m + 255 * hi, G = ((day ? 98 : 164) + 66 * lt) * m + 255 * hi, B = ((day ? 214 : 246) + 9 * lt) * m + 255 * hi
            const da = d[o + 3] / 255, oa = a + da * (1 - a)
            if (oa > 0) { d[o] = (R * a + d[o] * da * (1 - a)) / oa; d[o + 1] = (G * a + d[o + 1] * da * (1 - a)) / oa; d[o + 2] = (B * a + d[o + 2] * da * (1 - a)) / oa }
            d[o + 3] = 255 * oa
          }
        }
        ctx.putImageData(img, 0, 0)
      }
      if (!reduce && seen) raf = requestAnimationFrame(draw)
    }

    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(es => { seen = es[0]?.isIntersecting ?? true; if (seen && !reduce) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw) } }) : null
    io?.observe(cv)
    onTheme(() => { day = !isDark(cv); last = -1000; if (reduce) draw(40) })
    if (!reduce) window.addEventListener('pointermove', onMove, { passive: true })
    draw(40)
    if (!reduce) raf = requestAnimationFrame(draw)
}
