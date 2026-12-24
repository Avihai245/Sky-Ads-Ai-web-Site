// The field: a sky read as data. A slow cloud noise sampled on a fixed raster, every cell one dot whose size is the
// density there. One shader on one quad, about 24 frames a second, only while it is on the screen. With reduced motion
// it is one still frame, and so it is on a machine without a graphics chip; without WebGL the dark ground under it stays as it is.
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const FS = `precision highp float;uniform vec2 r;uniform float t,c,seed,l;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
void main(){vec2 g=floor(gl_FragCoord.xy/c),q=(g+.5)*c,u=q/r.y;
float w=fbm(u*1.5+seed+vec2(t*.05,-t*.015)),d=fbm(u*2.3+seed+w*1.5+vec2(t*.034,t*.012));
d=smoothstep(.4,.82,d);
vec2 v=q/r;d*=smoothstep(1.02,.12,v.x)*smoothstep(-.05,.45,v.y);
float s=length(gl_FragCoord.xy-q),R=c*(.07+.36*d);
float a=smoothstep(R+.7,R-.7,s)*(.1+.9*d);
vec3 k=mix(mix(vec3(.22,.32,.5),vec3(.36,.6,1.),d),mix(vec3(.6,.7,.86),vec3(.24,.47,.95),d),l);
gl_FragColor=vec4(k*a,a)*mix(.58,.42,l);}`
import { isDark, onTheme } from './theme'
import { soft } from './soft'
export function field(cv: HTMLCanvasElement) {
  const gl = cv.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' })
  if (!gl) return
  const still = soft() || matchMedia('(prefers-reduced-motion: reduce)').matches
  const sh = (k: number, s: string) => { const o = gl.createShader(k)!; gl.shaderSource(o, s); gl.compileShader(o); return o }
  const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0)
  const at = (n: string) => gl.getUniformLocation(pr, n), r = at('r'), t = at('t'), c = at('c'), seed = Number(cv.dataset.seed) || 0
  gl.uniform1f(at('seed'), seed)
  let seen = false, raf = 0, last = 0, clock = 40, lost = false, slow = 0, prev = 0
  const size = () => { const k = Math.min(1.5, devicePixelRatio || 1); cv.width = Math.max(1, Math.round(cv.clientWidth * k)); cv.height = Math.max(1, Math.round(cv.clientHeight * k)); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(r, cv.width, cv.height); gl.uniform1f(c, Math.round(9 * k)) }
  const lit = at('l'), paint = () => { gl.uniform1f(lit, isDark(cv) ? 0 : 1); gl.uniform1f(t, clock); gl.drawArrays(gl.TRIANGLES, 0, 3) }
  const loop = (now: number) => {
    raf = 0; if (!seen || document.hidden || lost) { last = prev = 0; return }
    // a machine that cannot hold about 22 frames a second gets the still picture (30, a phone saving power, is fine)
    if (prev) slow = now - prev > 45 ? slow + 1 : Math.max(0, slow - .5)
    prev = now; if (slow > 8) return
    if (!last || now - last > 40) { clock += last ? Math.min(.1, (now - last) / 1000) : 0; last = now; paint() }
    raf = requestAnimationFrame(loop)
  }
  const go = () => { if (seen && !raf && !still && slow <= 8) raf = requestAnimationFrame(loop) }
  new ResizeObserver(() => { size(); paint(); cv.classList.add('up') }).observe(cv)
  new IntersectionObserver(e => { seen = e[0].isIntersecting; go() }).observe(cv)
  onTheme(() => { if (!lost) paint() })
  document.addEventListener('visibilitychange', go)
  cv.addEventListener('webglcontextlost', () => { lost = true; cv.classList.remove('up') })
}
