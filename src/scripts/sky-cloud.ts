// The app's glass cloud, without React. The motion is worked out here; the glass is drawn by the graphics card, once
// for every frame of the screen, so it moves without steps. Without a graphics card the same picture is drawn on a
// small canvas by the processor. Decoration only: it stops while hidden and is one still frame with reduced motion.
import { soft } from './soft'
import { isDark, onTheme } from './theme'
const SPHERES: [number, number, number, number][] = [
  [-.72, .1, 0, .46], [-.1, -.24, 0, .72], [.62, 0, 0, .54], [.08, .16, .34, .46], [-.06, .16, -.34, .46],
  [.34, -.1, 0, .5], [-.84, .34, 0, .31], [-.56, .37, 0, .31], [-.28, .38, 0, .31], [0, .38, 0, .31], [.28, .38, 0, .31], [.56, .37, 0, .31], [.82, .34, 0, .31],
]
const N = SPHERES.length, SHARP = 5
const wave = (t: number, a: number, b: number, c: number) => (Math.sin(t * a) + Math.sin(t * b + 1.3) * .6 + Math.sin(t * c + 4.1) * .8) / 2.4
type V3 = [number, number, number]
interface Pose { s: Float32Array; l: V3; h: V3; u: number } // every sphere as x, y, depth, radius; the light; its highlight
interface Painter { size: (w: number, h: number) => void; paint: (p: Pose, day: boolean) => void; most: number; gap: number }
const unit = (x: number, y: number, z: number): V3 => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l] }

const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const FS = `precision highp float;uniform vec2 r;uniform vec4 s[${N}];uniform vec3 L,H;uniform float u,day;
vec4 glass(vec2 p,float k){float E=0.,c=0.;vec3 n=vec3(0.);
for(int i=0;i<${N};i++){vec4 b=s[i];float R=b.w*k;vec2 d=p-b.xy;float q=length(d);if(q>R+.75)continue;c=max(c,clamp(R+.5-q,0.,1.));float z=sqrt(max(R*R-q*q,0.)),w=exp(${SHARP}.*(b.z+z/u));E+=w;n+=w*vec3(d,z)/R;}
return E>0.?vec4(normalize(n/E+vec3(0.,0.,1e-4)),c):vec4(0.);}
void main(){vec2 p=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y);vec4 o=vec4(0.),g=glass(p,.8);
if(g.w>0.){float f=pow(1.-max(0.,g.z),2.6),sp=pow(max(0.,dot(g.xyz,H)),64.)*.9;float a=min(1.,.03+.34*f+sp*.55)*g.w;o=vec4(mix(vec3(.745,.847,1.),vec3(.925,.957,1.),day)*a,a);}
g=glass(p,1.);
if(g.w>0.){vec3 n=g.xyz;float dif=max(0.,dot(n,L)),up=.5-.5*n.y,f=pow(1.-max(0.,n.z),2.6),sh=max(0.,dot(n,H)),sp=pow(sh,64.)*.9,so=pow(sh,12.)*.22;
float ca=pow(max(0.,-dot(n.xy,L.xy))*(1.-n.z*.4),5.)*.5,e=exp(-(n.z-.3)*(n.z-.3)/.014)*.18,t=clamp(.3+.34*up+.45*dif+so,0.,1.);t=t*t*(3.-2.*t);
float hi=min(1.,sp+ca+f*up*.45),m=(1.-e)*(1.-hi),a=min(1.,.06+.52*f+hi*.82+e*.42)*g.w;
vec3 k=(mix(vec3(118.,164.,246.),vec3(168.,203.,247.),day)+mix(vec3(96.,66.,9.),vec3(87.,52.,8.),day)*t)/255.*m+hi;o=vec4(min(k,1.)*a,a)+o*(1.-a);}
gl_FragColor=o;}`

const card = (cv: HTMLCanvasElement): Painter | null => {
  // refused when the browser would only imitate a graphics card: then the small canvas below is faster
  const gl = cv.getContext('webgl', { alpha: true, antialias: false, failIfMajorPerformanceCaveat: true, powerPreference: 'low-power' })
  if (!gl) return null
  const sh = (k: number, t: string) => { const o = gl.createShader(k)!; gl.shaderSource(o, t); gl.compileShader(o); return o }
  const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const at = (n: string) => gl.getUniformLocation(pr, n), r = at('r'), s = at('s'), L = at('L'), H = at('H'), u = at('u'), day = at('day')
  return {
    most: 1000, gap: 0,
    size: (w, h) => { gl.viewport(0, 0, w, h); gl.uniform2f(r, w, h) },
    paint: (p, d) => { gl.uniform4fv(s, p.s); gl.uniform3fv(L, p.l); gl.uniform3fv(H, p.h); gl.uniform1f(u, p.u); gl.uniform1f(day, d ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3) },
  }
}

const hand = (cv: HTMLCanvasElement): Painter | null => {
  const ctx = cv.getContext('2d')
  if (!ctx) return null
  let W = 0, h = 0, img: ImageData, E: Float32Array, X: Float32Array, Y: Float32Array, Z: Float32Array, C: Float32Array
  return {
    most: 400, gap: 40,
    size: (w, hh) => { W = w; h = hh; img = ctx.createImageData(W, h); [E, X, Y, Z, C] = [0, 0, 0, 0, 0].map(() => new Float32Array(W * h)) },
    paint: ({ s, l: [lx, ly, lz], h: [hx, hy, hz], u }, day) => {
      const d = img.data
      for (let pass = 0; pass < 2; pass++) {
        const inner = pass === 0
        for (const a of [E, X, Y, Z, C]) a.fill(0)
        for (let n = 0; n < N * 4; n += 4) {
          const px = s[n], py = s[n + 1], z = s[n + 2], r = s[n + 3] * (inner ? .8 : 1), r2 = r * r, ro = (r + .5) * (r + .5)
          const x0 = Math.max(0, Math.floor(px - r - 1)), x1 = Math.min(W - 1, Math.ceil(px + r + 1)), y0 = Math.max(0, Math.floor(py - r - 1)), y1 = Math.min(h - 1, Math.ceil(py + r + 1))
          for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
            const dx = i + .5 - px, dy = j + .5 - py, q = dx * dx + dy * dy
            if (q > ro) continue
            const k = j * W + i, c = Math.min(1, r + .5 - Math.sqrt(q)); if (c > C[k]) C[k] = c
            const dz = Math.sqrt(Math.max(0, r2 - q)), w = Math.exp(SHARP * (z + dz / u))
            E[k] += w; X[k] += w * dx / r; Y[k] += w * dy / r; Z[k] += w * dz / r
          }
        }
        for (let k = 0, o = 0; k < W * h; k++, o += 4) {
          const e = E[k]
          if (e <= 0) { if (inner) d[o + 3] = 0; continue }
          let nx = X[k] / e, ny = Y[k] / e, nz = Z[k] / e
          const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l
          const fres = Math.pow(1 - Math.max(0, nz), 2.6), sh = Math.max(0, nx * hx + ny * hy + nz * hz), spec = Math.pow(sh, 64) * .9
          if (inner) { d[o] = day ? 236 : 190; d[o + 1] = day ? 244 : 216; d[o + 2] = 255; d[o + 3] = 255 * Math.min(1, .03 + .34 * fres + spec * .55) * C[k]; continue }
          const dif = Math.max(0, nx * lx + ny * ly + nz * lz), up = .5 - .5 * ny, soft = Math.pow(sh, 12) * .22
          const cau = Math.pow(Math.max(0, -(nx * lx + ny * ly)) * (1 - nz * .4), 5) * .5, edge = Math.exp(-(nz - .3) * (nz - .3) / .014) * .18
          let lt = Math.max(0, Math.min(1, .3 + .34 * up + .45 * dif + soft)); lt = lt * lt * (3 - 2 * lt)
          const hi = Math.min(1, spec + cau + fres * up * .45), m = (1 - edge) * (1 - hi), a = Math.min(1, .06 + .52 * fres + hi * .82 + edge * .42) * C[k]
          const R = ((day ? 168 : 118) + (day ? 87 : 96) * lt) * m + 255 * hi, G = ((day ? 203 : 164) + (day ? 52 : 66) * lt) * m + 255 * hi, B = ((day ? 214 : 246) + 9 * lt) * m + 255 * hi
          const da = d[o + 3] / 255, oa = a + da * (1 - a)
          if (oa > 0) { d[o] = (R * a + d[o] * da * (1 - a)) / oa; d[o + 1] = (G * a + d[o + 1] * da * (1 - a)) / oa; d[o + 2] = (B * a + d[o + 2] * da * (1 - a)) / oa }
          d[o + 3] = 255 * oa
        }
      }
      ctx.putImageData(img, 0, 0)
    },
  }
}

export function skyCloud(cv: HTMLCanvasElement) {
  // without a graphics chip the cloud would be drawn dot by dot on the processor, frame after frame: there it stands still
  const reduce = soft() || matchMedia('(prefers-reduced-motion: reduce)').matches
  let by = card(cv)
  if (!by) { const c = cv.cloneNode() as HTMLCanvasElement; cv.replaceWith(c); cv = c; by = hand(cv) } // a canvas keeps the first kind it was asked for
  if (!by) return
  let W = 0, H = 0, u = 1, day = !isDark(cv), seen = false, raf = 0, last = 0, born = -1, clock = 40, pace = 16
  let ry = reduce ? 0 : 1.7, rx = reduce ? 0 : -.3, vry = 0, vrx = 0, py = 0, vpy = 0, lxs = -.42, lys = -.72, mx = 0, my = 0, sx = 0, sy = 0
  const J = SPHERES.map(() => [0, 0, 0, 0]), pose: Pose = { s: new Float32Array(N * 4), l: [0, 0, 1], h: [0, 0, 1], u: 1 }
  const size = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return
    const k = Math.min(2, devicePixelRatio || 1, by!.most / w); W = Math.round(w * k); H = Math.round(h * k); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H }
    u = Math.min(W / 2.95, H / 2.1); by!.size(W, H)
  }
  // the springs, in steps of one fixed length, so they behave the same at any frame rate
  const step = (dt: number, T: number) => {
    sx += (mx - sx) * Math.min(1, dt * 7); sy += (my - sy) * Math.min(1, dt * 7)
    vry += ((wave(T, .31, .53, .17) * .3 + sx * 1.15 - ry) * 22 - vry * 5.2) * dt; ry += vry * dt; vrx += ((wave(T, .23, .41, .13) * .08 + sy * .42 - rx) * 22 - vrx * 5.2) * dt; rx += vrx * dt
    vpy += ((Math.sin(T * .9) * .045 + wave(T, .37, .61, .19) * .03 - py) * 14 - vpy * 4) * dt; py += vpy * dt
    lxs += (-.42 + sx * 1.6 + wave(T, .27, .45, .15) * .25 - lxs) * dt * 5; lys += (-.72 + sy * .9 - lys) * dt * 5
    J.forEach((j, n) => { const lag = SPHERES[n][1] < .2 ? 1 : .45, gx = -vry * .07 * lag, gy = -vrx * .07 * lag - vpy * .5 * lag; j[2] += ((gx - j[0]) * 60 - j[2] * 7) * dt; j[0] += j[2] * dt; j[3] += ((gy - j[1]) * 60 - j[3] * 7) * dt; j[1] += j[3] * dt })
  }
  const paint = () => {
    if (!W) return
    const T = clock / 1000, p = reduce ? 1 : Math.min(1, Math.max(0, clock - born) / 900), ea = 1 - Math.pow(1 - p, 4), spread = 1 + (1 - ea) * 1.5, grow = .4 + .6 * ea
    const sq = 1 + Math.max(-.05, Math.min(.05, vpy * .35)), cy = Math.cos(ry), sn = Math.sin(ry), cx = Math.cos(rx), sm = Math.sin(rx), ox = W / 2 + wave(T, .21, .34, .11) * .06 * u, oy = H / 2 + u * .13 + py * u
    for (let n = 0; n < N; n++) {
      const [X, Y, Z, R] = SPHERES[n], bx = (X + J[n][0] + Math.sin(T * .9 + n * 1.9) * .018) * spread, by = ((Y + J[n][1] + Math.sin(T * 1.1 + n * 2.3) * .018) / sq) * spread, bz = Z * spread, z0 = -bx * sn + bz * cy
      pose.s.set([ox + (bx * cy + bz * sn) * u * sq, oy + (by * cx - z0 * sm) * u, by * sm + z0 * cx, R * u * grow * (1 + Math.sin(T * 1.3 + n * 1.3) * .018)], n * 4)
    }
    pose.u = u; pose.l = unit(lxs, lys, .62); pose.h = unit(pose.l[0], pose.l[1], pose.l[2] + 1); by!.paint(pose, day)
  }
  const loop = (now: number) => {
    raf = 0; if (!seen || document.hidden) { last = 0; return }
    if (!last || now - last >= by!.gap) {
      const ms = last ? Math.min(100, now - last) : 16; last = now
      if (born < 0) born = clock
      // a card that cannot keep up draws fewer points, not fewer frames
      if (!by!.gap) { pace += (ms - pace) * .04; if (pace > 27 && by!.most > 460) { by!.most *= .75; pace = 16; size() } }
      const n = Math.max(1, Math.round(ms / 8)); for (let i = 1; i <= n; i++) step(ms / n / 1000, (clock + ms * i / n) / 1000)
      clock += ms; paint()
    }
    raf = requestAnimationFrame(loop)
  }
  const go = () => { if (seen && !raf && !reduce) raf = requestAnimationFrame(loop) }
  new ResizeObserver(() => { size(); paint() }).observe(cv)
  new IntersectionObserver(e => { seen = e[0].isIntersecting; go() }).observe(cv)
  document.addEventListener('visibilitychange', go)
  onTheme(() => { day = !isDark(cv); paint() })
  if (!reduce) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 }, { passive: true })
}
