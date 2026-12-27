// The streams around the glass cloud. One canvas behind the glass: thin lines from every port into the cloud, light
// that keeps running along them, and one bright request at a time: in from an AI tool, through the cloud, out to what
// it does. Stops when not seen; with reduced motion, or without a graphics chip, it is one still picture.
import { isDark, onTheme } from './theme'
import { soft } from './soft'
type Curve = [number, number, number, number, number, number, number, number]
const PLAY = [[0, 0], [1, 2], [2, 1], [3, 3], [0, 4], [1, 1]] // which tool asks, and which action comes out
const IN = 1100, THINK = 700, OUT = 1000, REST = 700, TAIL = 22
const ease = (t: number) => t * t * (3 - 2 * t)

export function streams(box: HTMLElement) {
  const cv = box.querySelector<HTMLCanvasElement>('.streams-c')!, c = cv.getContext('2d')
  if (!c) return
  const still = soft() || matchMedia('(prefers-reduced-motion: reduce)').matches
  const ins = [...box.querySelectorAll<HTMLElement>('.port.in')], outs = [...box.querySelectorAll<HTMLElement>('.port.out')]
  // the light, drawn once and stamped: no blur is computed while it moves
  const glow = document.createElement('canvas'); glow.width = glow.height = 128
  let day = false
  const gc = glow.getContext('2d')!
  const dress = () => {
    day = !isDark(box); const s = day ? ['16,130,220,1', '29,155,240,.6', '80,175,245,.14', '80,175,245,0'] : ['225,241,255,1', '160,208,255,.62', '96,160,255,.16', '96,160,255,0'], gg = gc.createRadialGradient(64, 64, 0, 64, 64, 64)
    ;[0, .18, .5, 1].forEach((p, i) => gg.addColorStop(p, `rgba(${s[i]})`)); gc.clearRect(0, 0, 128, 128); gc.fillStyle = gg; gc.fillRect(0, 0, 128, 128)
  }
  dress()
  const stamp = (x: number, y: number, r: number, a: number) => { c.globalAlpha = Math.min(1, a); c.drawImage(glow, x - r, y - r, r * 2, r * 2) }

  let w = 0, h = 0, k = 1, cx = 0, cy = 0, u = 1, A: Curve[] = [], B: Curve[] = [], ink: CanvasGradient[][] = []
  // offsets, not rectangles: the scene is still rising into place when it is first measured
  const measure = () => {
    const cloud = box.querySelector<HTMLElement>('.sky-cloud')!
    w = box.clientWidth; h = box.clientHeight; k = Math.min(2, devicePixelRatio || 1)
    cv.width = Math.round(w * k); cv.height = Math.round(h * k)
    u = Math.min(cloud.offsetWidth / 2.95, cloud.offsetHeight / 2.1); cx = cloud.offsetLeft + cloud.offsetWidth / 2; cy = cloud.offsetTop + cloud.offsetHeight / 2 + u * .1
    const mid = (e: HTMLElement) => e.offsetLeft + e.offsetWidth / 2
    A = ins.map(e => { const x = mid(e), y = e.offsetTop + e.offsetHeight + 5, ex = cx + (x - cx) * .2, ey = cy - u * .1; return [x, y, x, y + (ey - y) * .55, ex + (x - ex) * .12, ey - (ey - y) * .5, ex, ey] })
    B = outs.map(e => { const x = mid(e), y = e.offsetTop - 5, sx = cx + (x - cx) * .24, sy = cy + u * .08; return [sx, sy, sx + (x - sx) * .12, sy + (y - sy) * .5, x, y - (y - sy) * .55, x, y] })
    // clear outside, fading where they are inside the glass
    const line = (q: Curve, rgb: string, a: number, inwards: boolean) => { const g = c.createLinearGradient(0, q[1], 0, q[7]); g.addColorStop(inwards ? 0 : 1, `rgba(${rgb},${a})`); g.addColorStop(.5, `rgba(${rgb},${a * .8})`); g.addColorStop(inwards ? 1 : 0, `rgba(${rgb},0)`); return g }
    const calm = day ? '80,130,190' : '150,196,255', hot = day ? '29,155,240' : '150,212,255'
    ink = [A.map(q => line(q, calm, .5, true)), B.map(q => line(q, calm, .5, false)), A.map(q => line(q, hot, 1, true)), B.map(q => line(q, hot, 1, false))]
  }
  const on = (q: Curve, t: number): [number, number] => { const p = 1 - t, a = p * p * p, b = 3 * p * p * t, d = 3 * p * t * t, e = t * t * t; return [a * q[0] + b * q[2] + d * q[4] + e * q[6], a * q[1] + b * q[3] + d * q[5] + e * q[7]] }
  const stroke = (q: Curve, style: CanvasGradient, width: number, a = 1) => { c.globalAlpha = a; c.strokeStyle = style; c.lineWidth = width; c.beginPath(); c.moveTo(q[0], q[1]); c.bezierCurveTo(q[2], q[3], q[4], q[5], q[6], q[7]); c.stroke() }
  const drift = (q: Curve, at: number, many: number, r: number) => {
    for (let n = 0; n < many; n++) for (let j = 0; j < 5; j++) { const s = (at + n / many) % 1 - j * .012; if (s < 0) continue; const [x, y] = on(q, s); stamp(x, y, r * (1 - j * .14), Math.sin(s * Math.PI) * (1 - j * .2) * .8) }
  }
  const comet = (q: Curve, t: number, a: number) => {
    for (let i = TAIL; i > 0; i--) { const s = t - i * .014; if (s < 0) continue; const [x, y] = on(q, s), f = 1 - i / TAIL; stamp(x, y, 2 + 7 * f, a * f * f * .8) }
    const [x, y] = on(q, t); stamp(x, y, 20, a); stamp(x, y, 7, a)
  }

  let now = 0, began = 0, state = ''
  const light = (at: number) => {
    const key = `${now}.${at}`; if (key === state) return
    state = key
    ins.forEach((e, i) => e.classList.toggle('lit', i === PLAY[now][0] && at < 2)); outs.forEach((e, i) => e.classList.toggle('lit', i === PLAY[now][1] && at === 3))
  }
  const paint = (ts: number) => {
    const [from, to] = PLAY[now], t = still ? 0 : ts - began, b = IN + THINK, d = b + OUT
    light(t < IN ? 0 : t < b ? 1 : t < d ? 2 : 3)
    c.setTransform(k, 0, 0, k, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h)
    A.forEach((q, i) => stroke(q, ink[0][i], 1.4)); B.forEach((q, i) => stroke(q, ink[1][i], 1.4))
    c.globalCompositeOperation = day ? 'source-over' : 'lighter'
    // the cloud is lit from inside, more when a request gets there
    const hit = still ? .5 : t < IN * .8 ? 0 : t < b ? Math.sin(Math.min(1, (t - IN * .8) / (THINK + IN * .2)) * Math.PI) : 0
    stamp(cx, cy, u * (.95 + .25 * hit), .2 + .42 * hit)
    if (still) { c.globalAlpha = 1; return }
    // what always runs: small lights, never in step with each other
    A.forEach((q, i) => drift(q, (ts / 3400 + i * .23) % 1, 4, 9))
    B.forEach((q, i) => drift(q, (ts / 4000 + i * .37) % 1, 3, 7))
    if (t < b) { const s = Math.min(1, t / IN); stroke(A[from], ink[2][from], 2, t < IN ? Math.min(1, t / 200) : Math.max(0, 1 - (t - IN) / 300)); if (t < IN) comet(A[from], ease(s), s > .85 ? (1 - s) / .15 : 1) }
    else { const s = Math.min(1, (t - b) / OUT); stroke(B[to], ink[3][to], 2, Math.min(1, (t - b) / 200) * (t > d ? Math.max(0, 1 - (t - d) / REST) : 1)); if (t < d) comet(B[to], ease(s), Math.min(1, s / .15)); else { const f = (t - d) / REST; stamp(B[to][6], B[to][7], 12 + 22 * f, Math.max(0, 1 - f)) } }
    c.globalAlpha = 1
    if (t > d + REST) { now = (now + 1) % PLAY.length; began = ts }
  }

  let seen = false, raf = 0, last = 0
  const loop = (ts: number) => {
    raf = 0; if (!seen || document.hidden) { last = 0; return }
    if (!last) began = ts
    if (!last || ts - last > 15) { paint(ts); last = ts }
    raf = requestAnimationFrame(loop)
  }
  const go = () => { if (seen && !raf && !still) raf = requestAnimationFrame(loop) }
  onTheme(() => { dress(); measure(); if (still) paint(0) })
  new ResizeObserver(() => { measure(); if (still) paint(0) }).observe(box)
  new IntersectionObserver(e => { seen = e[0].isIntersecting; go() }).observe(box)
  document.addEventListener('visibilitychange', go)
}
