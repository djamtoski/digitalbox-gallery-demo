// Sparklers: the names are written in the dark with a sparkler, the way a long exposure would catch it.
import { stage, full, noise, clamp, random, couple } from './look-shared.js'

// The party behind, out of focus: strings of warm bulbs over a dark garden.
const night = `${noise}
uniform vec2 size; uniform float time, lit, unit; out vec4 colour;
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / unit, s = size / unit;
  vec3 c = mix(vec3(.022, .035, .075), vec3(.05, .043, .062), p.y / s.y);
  c += vec3(.05, .026, .012) * smoothstep(.45, 1., p.y / s.y) * (.6 + .6 * fbm(p * .012));
  for (int k = 0; k < 3; k++) {
    float f = float(k), gap = 62. + f * 14., i = floor(p.x / gap);
    for (float o = -1.; o <= 1.; o++) {
      float n = i + o, x = (n + .5 + .3 * (hash(vec2(n, f)) - .5)) * gap, a = x / s.x - .5, sag = s.y * (k == 0 ? .1 : k == 1 ? .2 : .765) + (k == 2 ? -26. : 90.) * (1. - 4. * a * a) + (hash(vec2(n, f + 9.)) - .5) * (k == 2 ? 90. : 14.);
      float r = (k == 2 ? 20. : 15.) + 9. * hash(vec2(f, n)), d = length(p - vec2(x, sag)) / r;
      float disc = smoothstep(1., .9, d) * (.55 + .45 * smoothstep(.5, 1., d)), blink = .75 + .25 * sin(time * (.3 + hash(vec2(n, 3.)) * .5) + n * 2.);
      vec3 tint = mix(vec3(1., .56, .2), vec3(1., .78, .47), hash(vec2(n, f + 4.)));
      c += tint * disc * blink * (k == 2 ? .2 : .4) * (.35 + .65 * hash(vec2(n * 3., f))) * lit;
    }
  }
  c = mix(c, vec3(.043, .051, .094), smoothstep(.8, 1., p.y / s.y)); // runs on into the page below
  colour = vec4(c + (hash(gl_FragCoord.xy) - .5) * .01, 1.);
}`
// Every dot of the writing knows when the sparkler passed it.
const written = `
layout(location=0) in vec4 dot_; uniform vec2 size; uniform float now, d, time; out float heat, on;
void main() { float age = now - dot_.z; on = step(0., age); heat = exp(-age * 1.7); gl_Position = vec4(dot_.x / size.x * 2. - 1., 1. - dot_.y / size.y * 2., 0., 1.); gl_PointSize = d * dot_.w * (1. + heat * .9 + .07 * sin(time * 7. + dot_.x)); }`
const ember = `
in float heat, on; out vec4 colour;
void main() { float r = length(gl_PointCoord * 2. - 1.); if (r > 1. || on < .5) discard; float core = exp(-r * r * 9.), halo = exp(-r * r * 2.6) * (1. - r); colour = vec4(mix(vec3(1., .66, .3), vec3(1., .93, .78), clamp(heat + core * .25, 0., 1.)) * (core * (.17 + heat * .24) + halo * (.016 + heat * .05)), 0.); }`
const spark = `
layout(location=0) in vec4 from; layout(location=1) in vec4 fly; uniform vec2 size; uniform float now, again_; out float life, side;
vec2 spot(float a) { return from.xy + fly.xy * (1. - exp(-a * 3.2)) / 3.2 + vec2(0., 150. * a * a); }
void main() {
  float a = now - from.z; if (fly.w > 0.) a = again_ > 0. ? mod(a, fly.w) : -1.;
  life = 1. - a / from.w; side = float(gl_VertexID & 1) * 2. - 1.;
  vec2 p = spot(max(a, 0.)), q = spot(max(a - .035, 0.)), way = p - q; way = length(way) > .01 ? normalize(way) : vec2(1., 0.);
  vec2 c = (gl_VertexID < 2 ? p : q) + vec2(-way.y, way.x) * side * fly.z;
  gl_Position = a < 0. || life < 0. ? vec4(9., 9., 9., 1.) : vec4(c.x / size.x * 2. - 1., 1. - c.y / size.y * 2., 0., 1.);
}`
const streak = `in float life, side; out vec4 colour; void main() { colour = vec4(mix(vec3(1., .42, .1), vec3(1., .93, .74), clamp(life * 1.3, 0., 1.)) * (1. - side * side * .7) * smoothstep(0., .35, life), 0.); }`

const FONT = '"Bad Script"', pace = 1.25
let hold, kit, opened = 0, plan = null, fresh = false
// Draws the names small in memory, keeps the inked dots, and works out where the sparkler is at each moment.
function write(w, h) {
  const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), [a, and, b] = kit.names()
  const lines = b ? [a, `${and} ${b}`] : a.split(' '), room = Math.min(w - 40, 980), top = h * .27, tall = h * .4
  const wide = s => { pen.font = `400 ${s}px ${FONT}`; return Math.max(...lines.map(l => pen.measureText(l).width)) }
  let size = Math.min(230, tall / lines.length / 1.08)
  size *= Math.min(1, room / wide(size))
  const lead = size * 1.08, y0 = top + (tall - lead * lines.length) / 2 + size * .9, dots = [], sparks = [], next = random(31), step = clamp(size / 78, 1, 2.2)
  let t = 0
  pen.canvas.width = Math.ceil(w); pen.canvas.height = Math.ceil(size * 2)
  lines.forEach((line, n) => {
    pen.clearRect(0, 0, w, size * 2); pen.font = `400 ${size}px ${FONT}`; pen.fillStyle = '#fff'; pen.textAlign = 'center'; pen.fillText(line, w / 2, size * 1.2)
    const { data, width, height } = pen.getImageData(0, 0, pen.canvas.width, pen.canvas.height), columns = []
    for (let x = 0; x < width; x += step) for (let y = 0; y < height; y += step) {
      const px = x + (next() - .5) * step * .35, py = y + (next() - .5) * step * .35, i = (Math.round(clamp(py, 0, height - 1)) * width + Math.round(clamp(px, 0, width - 1))) * 4 + 3
      if (data[i] > 110) { dots.push([px, py + y0 - size * 1.2 + n * lead, 0, 0]); (columns[Math.floor(x / 5)] ??= []).push(py + y0 - size * 1.2 + n * lead) }
    }
    const keys = Object.keys(columns).map(Number), x0 = keys[0] * 5, x1 = keys.at(-1) * 5 + 5, long = Math.max(.5, (x1 - x0) / room * pace * 1.5)
    for (const p of dots) if (!p[3]) { p[2] = t + (p[0] - x0) / (x1 - x0) * long + (next() * .03); p[3] = size * .07 + 5 }
    let last = y0 + n * lead
    for (const k of keys) {
      const ys = columns[k]; last += (ys.reduce((m, y) => Math.abs(y - last) < Math.abs(m - last) ? y : m, ys[0]) - last) * .6
      for (let i = 0; i < 16; i++) { const a = next() * 6.2832, v = 90 + 420 * next() ** 1.6; sparks.push([k * 5 + next() * 5, last, t + (k * 5 - x0) / (x1 - x0) * long, .25 + next() * .6, Math.cos(a) * v, Math.sin(a) * v - 40, .55 + next() * .6, 0]) }
    }
    t += long + .22
  })
  // Afterwards a few sparks still fall from the writing.
  for (let i = 0; i < 70; i++) { const p = dots[Math.floor(next() * dots.length)]; if (p) sparks.push([p[0], p[1], next() * 9, .5 + next() * .7, (next() - .5) * 90, -30 - next() * 60, .5, 5 + next() * 5]) }
  return { dots, sparks, end: t }
}

export default {
  fonts: 'https://fonts.googleapis.com/css2?family=Bad+Script&family=Golos+Text:wght@400;500;600&display=swap',
  async mount(k) {
    kit = k
    const { $, el, calm } = k, canvas = el('canvas', { id: 'night', ariaHidden: 'true' }), cover = document.querySelector('.cover')
    await Promise.race([k.fonts.then(() => document.fonts.load(`40px ${FONT}`, 'Ана abc')).catch(() => {}), new Promise(r => setTimeout(r, 4000))])
    cover.prepend(canvas)
    hold = stage(canvas, (gl, program) => {
      const sky = program(full, night), text = program(written, ember), bits = program(spark, streak), none = gl.createVertexArray(), va = gl.createVertexArray(), vb = gl.createVertexArray(), a = gl.createBuffer(), b = gl.createBuffer()
      const field = (i, from, step, each) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, step, from); gl.vertexAttribDivisor(i, each) }
      gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, a); field(0, 0, 16, 0)
      gl.bindVertexArray(vb); gl.bindBuffer(gl.ARRAY_BUFFER, b); field(0, 0, 32, 1); field(1, 16, 32, 1)
      let size = ''
      return ({ w, h, W, H, d, t }) => {
        if (size !== `${w} ${h}` || fresh) {
          const first = !size && !fresh; size = `${w} ${h}`; fresh = false; plan = write(w, h)
          if (!first && opened) opened = -1e6 // already written once, so it is simply there
          gl.bindBuffer(gl.ARRAY_BUFFER, a); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(plan.dots.flat()), gl.STATIC_DRAW)
          gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(plan.sparks.flat()), gl.STATIC_DRAW)
        }
        const now = calm ? 1000 : opened ? (performance.now() - opened) / 1000 : -1
        gl.disable(gl.BLEND); gl.bindVertexArray(none); gl.useProgram(sky)
        gl.uniform2f(sky.at('size'), W, H); gl.uniform1f(sky.at('unit'), d); gl.uniform1f(sky.at('time'), t); gl.uniform1f(sky.at('lit'), clamp(now * 1.2 + 1, 0, 1)); gl.drawArrays(gl.TRIANGLES, 0, 3)
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE)
        gl.useProgram(text); gl.bindVertexArray(va); gl.uniform2f(text.at('size'), w, h); gl.uniform1f(text.at('now'), now); gl.uniform1f(text.at('d'), d); gl.uniform1f(text.at('time'), t); gl.drawArrays(gl.POINTS, 0, plan.dots.length)
        if (calm) return
        gl.useProgram(bits); gl.bindVertexArray(vb); gl.uniform2f(bits.at('size'), w, h); gl.uniform1f(bits.at('now'), now); gl.uniform1f(bits.at('again_'), now > plan.end ? 1 : 0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, plan.sparks.length)
      }
    }, { calm })
    // The canvas shows the names, so the heading itself is only for screen readers.
    if (hold) $('names').className = 'sr'
    $('message').after(el('p', { id: 'count' }))
  },
  day(k) {
    const { $, el, inv, place, lang } = k
    couple(k, 6)
    if (opened) { fresh = true; hold?.again() }
    const left = inv.date ? Math.ceil((Date.parse(`${inv.date}T00:00`) - Date.now()) / 864e5) : 0, one = lang === 'mk' ? left % 10 === 1 && left % 100 !== 11 : left === 1
    $('count').hidden = left < 1
    const [before, after] = { mk: [one ? 'Уште' : 'Уште', one ? 'ден' : 'дена'], de: ['Noch', one ? 'Tag' : 'Tage'], en: ['', one ? 'day to go' : 'days to go'] }[lang]
    $('count').replaceChildren(...(before ? [el('span', { textContent: before }), ' '] : []), el('b', { textContent: left }), ' ', el('span', { textContent: after }))
    const seen = new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) { e.target.classList.add('on'); seen.unobserve(e.target) } }, { threshold: .35 })
    const bulbs = [6, 19, 32, 44, 56, 68, 81, 94]
    $('events').replaceChildren(...inv.events.map(e => {
      const wire = el('div', { className: 'wire', ariaHidden: 'true', innerHTML: `<svg viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M-2 2Q50 26 102 2"/></svg>${bulbs.map((x, i) => `<i style="--x:${x}%;--y:${(2 + 48 * (x / 100) * (1 - x / 100)).toFixed(1)};--i:${i}"></i>`).join('')}` })
      const li = el('li', {}, wire, el('time', { textContent: e.time }), el('h3', { textContent: e.title }), ...place(e)); seen.observe(li); return li
    }))
  },
  open({ calm, quick }) { opened = performance.now() - (quick ? 1e5 : 0); hold?.again(); const c = document.querySelector('.cover'); setTimeout(() => c.classList.add('in'), calm || quick ? 0 : 700) },
}
