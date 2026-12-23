// The sky of the site: a small ray-marched cloud layer seen from above, at a chosen hour. One engine for the
// first screen, the day story and the end of every page. It runs only while seen, lowers its own resolution on a slow
// machine, and is one still frame with reduced motion. Without WebGL the CSS sky behind it stays.
type RGB = [number, number, number]
const hex = (h: string): RGB => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255) as RGB
// hour 0 dawn, .35 day, .7 dusk, 1 night: zenith, middle, horizon, sun, the shaded side of a cloud
const HOURS: [number, string[]][] = [
  [0, ['#0B1638', '#3F66B4', '#FFD3AE', '#FFB877', '#5F74AE']],
  [.35, ['#071D4E', '#1C66C4', '#CBE6FF', '#FFF1D6', '#7BA3D8']],
  [.7, ['#0E1238', '#4A3F86', '#FF9A6B', '#FF8148', '#4E4681']],
  [1, ['#02040C', '#0D1638', '#33468E', '#B9CCFF', '#18214A']],
]
export function palette(h: number): RGB[] {
  const t = Math.min(1, Math.max(0, h)), i = Math.max(1, HOURS.findIndex(([x]) => x >= t)), [a, A] = HOURS[i - 1], [b, B] = HOURS[i], k = (t - a) / (b - a)
  return A.map((c, n) => hex(c).map((v, j) => v + (hex(B[n])[j] - v) * k) as RGB)
}
export const cssSky = (h: number) => { const [z, m, o] = palette(h).map(c => `rgb(${c.map(v => Math.round(v * 255)).join(' ')})`); return `linear-gradient(180deg, ${z}, ${m} 48%, ${o} 88%)` }

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
const FRAG = `precision highp float;
uniform vec2 R,M;uniform float T,L,B,G;uniform vec3 Z,I,O,S,D,V;uniform sampler2D N;
float ns(vec3 x){vec3 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 u=(p.xy+vec2(37.,239.)*p.z)+f.xy;vec2 g=texture2D(N,(u+.5)/256.).yx;return mix(g.x,g.y,f.z);}
float f5(vec3 p){vec3 q=p-vec3(.22,.05,1.)*T;float f=.5*ns(q);q*=2.02;f+=.25*ns(q);q*=2.03;f+=.125*ns(q);q*=2.01;f+=.0625*ns(q);q*=2.02;f+=.03125*ns(q);return clamp(-.62-p.y+1.85*f,0.,1.);}
float f3(vec3 p){vec3 q=p-vec3(.22,.05,1.)*T;float f=.5*ns(q);q*=2.02;f+=.25*ns(q);q*=2.03;f+=.125*ns(q);return clamp(-.62-p.y+1.85*f,0.,1.);}
float f2(vec3 p){vec3 q=p-vec3(.22,.05,1.)*T;float f=.5*ns(q);q*=2.02;f+=.25*ns(q);return clamp(-.62-p.y+1.85*(f+.062),0.,1.);}
void main(){
 vec2 p=(2.*gl_FragCoord.xy-R)/R.y;
 vec3 d=normalize(vec3(p.x+M.x*.05,p.y-B+M.y*.03,-1.75));
 vec3 o=vec3(M.x*.12,L,0.);
 float s=clamp(dot(d,V),0.,1.);
 float w=smoothstep(-.02,.1,d.y);vec3 c=mix(O,I,w)+vec3(.2,.0,.13)*3.4*w*(1.-w)*clamp(O.r-O.b+.12,0.,.6);c=mix(c,Z,smoothstep(.14,.62,d.y));
 vec3 g=S*(.26*pow(s,16.)+.75*pow(s,110.));c=1.-(1.-c)*(1.-min(g,1.));c=mix(c,vec3(1.,.985,.95),G*smoothstep(.9995,.9998,s));
 vec3 sky=c;vec4 A=vec4(0.);
 float top=.95,t=0.;
 if(d.y<0.||o.y<top){
  t=o.y>top?(top-o.y)/d.y:0.;t+=.12*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  for(int i=0;i<64;i++){
   vec3 q=o+t*d;if(q.y<-2.2||q.y>1.3||A.a>.985||t>60.)break;
   float e=t<6.?f5(q):t<17.?f3(q):f2(q);
   if(e>.01){
    float l=clamp((e-f3(q+.34*V))/.34,0.,1.);
    vec3 k=D*(.62+.3*(q.y+.6))+O*.42+S*l*1.3+S*.3*pow(s,5.);k=k/(1.+.17*k*k);
    vec4 w=vec4(k*mix(1.12,.74,e),e);
    w.rgb=mix(w.rgb,mix(O,sky,.35),1.-exp(-.0026*t*t));
    w.a*=.42;w.rgb*=w.a;A+=w*(1.-A.a);
   }
   t+=max(.075,.05*t);
  }
 }
 c=c*(1.-A.a)+A.rgb;
 c+=(fract(sin(dot(gl_FragCoord.xy+T,vec2(41.3,289.1)))*45758.5)-.5)*.012;
 gl_FragColor=vec4(c,1.);
}`

export interface Sky { hour(h: number): void }
export function sky(cv: HTMLCanvasElement): Sky | null {
  const box = cv.parentElement!, still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const fixed = cv.dataset.hour !== undefined && cv.dataset.theme !== undefined
  const wanted = () => (fixed && document.documentElement.dataset.theme === 'dark' ? 1 : Number(cv.dataset.hour ?? .35))
  let h = wanted()
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' })
  const back = () => { box.style.background = cssSky(h) }
  back()
  if (!gl) return { hour(x) { h = x; back() } }
  const make = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s }
  const pr = gl.createProgram()!
  gl.attachShader(pr, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return { hour(x) { h = x; back() } }
  gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0)
  // noise: the green channel is the red one of the next slice, so one read gives both
  const n = 256, r = new Uint8Array(n * n), px = new Uint8Array(n * n * 4)
  let seed = 9176; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  for (let i = 0; i < r.length; i++) r[i] = rnd() * 256
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; px[i * 4] = r[i]; px[i * 4 + 1] = r[((y - 239 + n) % n) * n + ((x - 37 + n) % n)]; px[i * 4 + 3] = 255 }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, px)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  const U = Object.fromEntries(['R', 'M', 'T', 'L', 'B', 'G', 'Z', 'I', 'O', 'S', 'D', 'V', 'N'].map(k => [k, gl.getUniformLocation(pr, k)]))
  gl.uniform1i(U.N, 0)

  let width = Math.min(1000, Math.max(420, cv.clientWidth * .6)), seen = false, raf = 0, last = 0, slow = 0, frames = 0, frozen = still || cv.dataset.still !== undefined, mx = 0, my = 0, tx = 0, ty = 0
  const born = performance.now(), horizon = Number(cv.dataset.horizon ?? -.1) * (cv.dataset.theme === undefined && cv.clientHeight > cv.clientWidth ? .74 : 1), sun = cv.dataset.sun ? Number(cv.dataset.sun) : null, rise = cv.dataset.rise !== undefined && !still
  let ratio = cv.clientHeight / Math.max(1, cv.clientWidth)
  const size = () => { const w = Math.round(width), k = Math.max(1, Math.round(width * ratio)); if (cv.width !== w || cv.height !== k) { cv.width = w; cv.height = k; gl.viewport(0, 0, w, k) } }
  const draw = (now: number) => {
    size()
    const [z, i, o, s, d] = palette(h).map((c, n) => (n === 3 && h > .78 && h < .94 ? c.map(v => v * (.35 + .65 * Math.min(1, Math.abs(h - .86) / .08))) : c)) as RGB[], age = (now - born) / 1000, up = rise ? 1 - Math.pow(1 - Math.min(1, age / 3.2), 4) : 1
    // the sun moves from right to left, as time does on this page
    const night = h > .86, ax = sun !== null ? sun : night ? -.42 : .75 - h * 1.75, el = night ? .3 : .06 + .2 * Math.sin(Math.min(1, h / .7) * Math.PI), len = Math.hypot(ax, el, 1)
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.M, mx, my); gl.uniform1f(U.T, 20 + (frozen ? 0 : age * .13)); gl.uniform1f(U.L, .55 + .75 * up); gl.uniform1f(U.B, horizon); gl.uniform1f(U.G, night ? Math.min(1, (h - .86) / .08) : Math.min(1, (.86 - h) / .08))
    ;([['Z', z], ['I', i], ['O', o], ['S', s], ['D', d]] as [string, RGB][]).forEach(([k, v]) => gl.uniform3fv(U[k], v))
    gl.uniform3f(U.V, ax / len, el / len, -1 / len)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    cv.classList.add('up')
  }
  const loop = (now: number) => {
    raf = 0
    if (!seen || document.hidden) return
    if (now - last > 30) {
      const gap = now - last; last = now; mx += (tx - mx) * .06; my += (ty - my) * .06
      draw(now)
      // too slow for this machine: fewer points first, then a still picture
      if (++frames > 3) slow = gap > 58 && gap < 2000 ? slow + 1 : Math.max(0, slow - .5)
      if (slow > 5) { slow = 0; if (width > 430) width *= .66; else { frozen = true; draw(born + 60000); return } }
    }
    raf = requestAnimationFrame(loop)
  }
  const go = () => { if (frozen) { if (seen) draw(born + 60000) } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop) } }
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) go() }, { rootMargin: '80px' }).observe(cv)
  document.addEventListener('visibilitychange', go)
  new ResizeObserver(() => { ratio = cv.clientHeight / Math.max(1, cv.clientWidth); if (frozen && seen) draw(born + 60000) }).observe(cv)
  if (!frozen && matchMedia('(pointer: fine)').matches) addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2 }, { passive: true })
  cv.addEventListener('webglcontextlost', () => { frozen = true; seen = false; cv.classList.remove('up'); back() })
  if (fixed) new MutationObserver(() => { h = wanted(); back(); if (frozen) go() }).observe(document.documentElement, { attributeFilter: ['data-theme'] })
  let pending = 0
  return { hour(x) { if (Math.abs(x - h) < .001) return; h = x; if (!cv.classList.contains('up')) back(); if (frozen && seen && !pending) pending = requestAnimationFrame(() => { pending = 0; draw(born + 60000) }) } }
}
