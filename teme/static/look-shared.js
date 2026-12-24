// Shared by the templates that draw with the graphics chip. Plain WebGL 2, no library.

// Runs `setup(gl, program)` once and then the function it returns for every frame, but only while the canvas is on screen.
// Without WebGL 2 it returns null and the template falls back to its plain colours.
export function stage(canvas, setup, { calm = false, sharp = 2 } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: true, premultipliedAlpha: true })
  if (!gl) { canvas.hidden = true; return null }
  const program = (vertex, fragment) => {
    const p = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, `#version 300 es\nprecision highp float;\n${source}`); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s))
      gl.attachShader(p, s)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p))
    const at = {}
    p.at = name => at[name] ??= gl.getUniformLocation(p, name)
    return p
  }
  let draw = setup(gl, program), id = 0, seen = false, scale = 1, slow = 0, last = 0
  const start = performance.now()
  function frame(now) {
    id = 0
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (w && h && !gl.isContextLost()) {
      // A phone that cannot keep up gets fewer dots instead of a stutter.
      if (last && now - last > 42 && now - last < 400) { if (++slow > 24 && scale > .5) { scale *= .75; slow = 0 } } else slow = Math.max(0, slow - 1)
      const d = Math.min(sharp, devicePixelRatio || 1) * scale, W = Math.round(w * d), H = Math.round(h * d)
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
      gl.viewport(0, 0, W, H)
      draw({ w, h, W, H, d, t: calm ? 1000 : (now - start) / 1000 })
    }
    last = now
    if (!calm && seen) id = requestAnimationFrame(frame)
  }
  const again = () => { if (!id && (seen || calm) && !document.hidden) { last = 0; id = requestAnimationFrame(frame) } }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; again() }).observe(canvas)
  new ResizeObserver(again).observe(canvas)
  document.addEventListener('visibilitychange', again)
  canvas.addEventListener('webglcontextlost', e => e.preventDefault())
  canvas.addEventListener('webglcontextrestored', () => { draw = setup(gl, program); again() })
  return { gl, again }
}

// One triangle that covers the whole canvas.
export const full = 'void main() { gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1., 0., 1.); }'
export const noise = `
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
float fbm(vec2 p) { float a = .5, n = 0.; for (int i = 0; i < 4; i++) { n += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return n; }
`
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v) }
export function random(seed) { return () => (seed = seed * 16807 % 2147483647) / 2147483647 }

// The two names on their own lines, and the longest line so the size can follow it.
export function couple({ $, el, names, inv }, shortest = 5) {
  $('message').classList.toggle('long', inv.message.length > 140)
  const [a, and, b] = names()
  $('names').replaceChildren(el('span', { textContent: a }), ...(b ? [' ', el('span', { textContent: `${and} ${b}` })] : []))
  $('names').style.setProperty('--long', Math.max(shortest, a.length, b ? `${and} ${b}`.length : 0))
}
// Puts parts of the page over one picture that stays still while they scroll.
export function behind({ $, el }, picture, parts) {
  const trip = el('div', { className: 'trip' })
  $('invite').prepend(trip)
  trip.append(el('div', { className: 'behind' }, el('div', { className: 'still' }, picture)), ...parts)
  return { trip, far: () => clamp((scrollY - trip.offsetTop) / Math.max(1, trip.offsetHeight - innerHeight)) }
}
export const kind = title => /црк|church|kirch|венч|ceremon|trau/i.test(title) ? 'church' : /пијал|коктел|пречек|drink|cocktail|toast|recept|empfang|sekt/i.test(title) ? 'glasses' : /вечер|весел|забав|танц|оро|dinner|danc|party|feier|essen|tanz/i.test(title) ? 'music' : 'rings'
