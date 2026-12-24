// True on a machine that has no graphics chip to draw with (the browser imitates one on the processor).
// There every moving frame would hold the page, so the moving pictures stay as one still picture.
let known: boolean | undefined
export const soft = (): boolean => {
  if (known === undefined) {
    try {
      const gl = document.createElement('canvas').getContext('webgl'), i = gl?.getExtension('WEBGL_debug_renderer_info')
      known = !gl || /swiftshader|llvmpipe|software|basic render/i.test(String(i ? gl.getParameter(i.UNMASKED_RENDERER_WEBGL) : ''))
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch { known = true }
  }
  return known
}
