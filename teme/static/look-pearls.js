// Pearls: strands hang over the names on satin. Scrolling lets them loose, and they gather into a heart.
import { stage, full, noise, clamp, smooth, random, couple, behind } from './look-shared.js'

const satin = `${noise}
uniform vec2 size; uniform float time, far; out vec4 colour;
float fold(vec2 p) {
  p += .5 * vec2(fbm(p * .7 + time * .012), fbm(p * .7 + 7.));
  return sin(p.x * 3.4 + p.y * 1.9 + 2.6 * fbm(p * vec2(.9, .5) + 3.)) * .6 + sin(p.x * 1.3 - p.y * 2.6 + 1.7) * .4;
}
void main() {
  vec2 p = gl_FragCoord.xy / min(size.x, size.y) * 1.15 + vec2(0., far * .5);
  float e = .012, h = fold(p), x = (fold(p + vec2(e, 0.)) - h) / e, y = (fold(p + vec2(0., e)) - h) / e;
  vec3 n = normalize(vec3(-x * .2, -y * .2, 1.));
  // Satin shines in bands along the folds.
  float sheen = pow(clamp(dot(n, normalize(vec3(-.35, .5, .8))), 0., 1.), 7.), low = smoothstep(-1., 1., h);
  vec3 c = mix(vec3(.25, .11, .16), vec3(.45, .235, .29), low * .75 + sheen * .35);
  c += vec3(.3, .2, .2) * pow(sheen, 3.) * .55;
  colour = vec4(c + (hash(gl_FragCoord.xy) - .5) * .012, 1.);
}`
const vertex = `
layout(location=0) in vec4 ball; uniform vec2 size; uniform float shadow; out vec2 at; out float seed;
void main() {
  at = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; seed = ball.w;
  float r = ball.z * (shadow > 0. ? 1.9 : 1.06);
  vec2 p = ball.xy + at * vec2(r, -r) + shadow * ball.z * vec2(.55, 1.05); at *= shadow > 0. ? 1. : 1.06;
  gl_Position = vec4(p.x / size.x * 2. - 1., 1. - p.y / size.y * 2., 0., 1.);
}`
const pearl = `
in vec2 at; in float seed; uniform float shadow, dot1; out vec4 colour;
void main() {
  float r = length(at);
  if (shadow > 0.) { float a = .42 * pow(smoothstep(1., .12, r), 1.5); colour = vec4(vec3(.1, .02, .05) * a, a); return; }
  float a = smoothstep(1. + dot1, 1. - dot1, r); if (a <= 0.) discard;
  vec3 n = vec3(at, sqrt(max(0., 1. - r * r)));
  float key = dot(n, normalize(vec3(-.45, .62, .64)));
  vec3 c = mix(vec3(.5, .37, .39), vec3(.97, .935, .905), smoothstep(-.55, .85, key));
  // Nacre: faint rose and green that change with the angle, a little different on each pearl.
  c += .05 * cos(6.283 * (n.z * 1.15 + seed * .35 + vec3(0., .36, .68)));
  c = mix(c, vec3(.62, .33, .4), .5 * pow(1. - n.z, 2.2) * smoothstep(.3, -.9, n.y));
  vec3 h = normalize(vec3(-.45, .62, .64) + vec3(0., 0., 1.));
  c += vec3(1.) * (.85 * pow(max(dot(n, h), 0.), 190.) + .22 * pow(max(dot(n, h), 0.), 22.));
  c += vec3(.16, .13, .12) * pow(max(dot(n, normalize(vec3(.6, -.45, .55))), 0.), 14.);
  colour = vec4(min(c, 1.) * a, a);
}`

// Points spread evenly over a rounded heart, found by always taking the emptiest spot.
function heart(n) {
  const next = random(11), pool = [], inside = (x, y, z) => { const a = x * x + 2.25 * z * z + y * y - 1; return a * a * a - x * x * y * y * y - .1125 * z * z * y * y * y < 0 }
  while (pool.length < n * 9) {
    const u = next() * 2 - 1, a = next() * 6.2832, s = Math.sqrt(1 - u * u), d = [s * Math.cos(a), u, s * Math.sin(a)]
    let lo = 0, hi = 1.6
    for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; inside(d[0] * m, d[1] * m, d[2] * m) ? lo = m : hi = m }
    pool.push([d[0] * lo, d[1] * lo - .12, d[2] * lo])
  }
  const out = [pool[0]], gap = pool.map(() => 9)
  while (out.length < n) {
    const l = out[out.length - 1]; let best = 0
    pool.forEach((p, i) => { gap[i] = Math.min(gap[i], (p[0] - l[0]) ** 2 + (p[1] - l[1]) ** 2 + (p[2] - l[2]) ** 2); if (gap[i] > gap[best]) best = i })
    out.push(pool[best])
  }
  return out
}
// Strands between the two top corners, as [sag, left height, right height] in parts of the screen.
const ropes = [[.105, -.012, .03], [.19, .012, -.02], [.262, -.03, .012]]
function strands(w, h) {
  const r = clamp(w / 52, 7.5, 13), out = [], tall = Math.min(h, 900)
  for (const [sag, left, right] of ropes) {
    const y = x => (left + (right - left) * x) * tall + sag * tall * 4 * x * (1 - x) * (1 + .12 * (x - .5))
    let x = -.03, seen = 0
    while (x < 1.03 && out.length < 380) {
      const swell = r * (.78 + .34 * Math.sin(Math.PI * clamp(x))) // graduated, like a real necklace
      out.push({ x: x * w, y: y(x), r: swell, hang: 4 * x * (1 - x) })
      const slope = (y(x + .001) - y(x)) / (w * .001); x += 2 * swell * 1.01 / Math.hypot(1, slope) / w; seen++
    }
  }
  return out
}

let hold, opened = 0, far = 0
export default {
  fonts: 'https://fonts.googleapis.com/css2?family=Great+Vibes&family=Marck+Script&family=Golos+Text:wght@400;500;600&display=swap',
  mount(kit) {
    const { $, el, calm } = kit, canvas = el('canvas', { ariaHidden: 'true' }), cover = document.querySelector('.cover')
    const page = behind(kit, canvas, [document.querySelector('.cover'), $('message')])
    const touch = { x: -999, y: -999, on: 0 }
    if (!calm) for (const type of ['pointermove', 'pointerdown']) page.trip.addEventListener(type, e => { touch.x = e.clientX; touch.y = e.clientY; touch.on = 1 }, { passive: true })
    let list = [], goal = [], push = [], size = ''
    hold = stage(canvas, (gl, program) => {
      const cloth = program(full, satin), ball = program(vertex, pearl), buffer = gl.createBuffer(), plain = gl.createVertexArray(), many = gl.createVertexArray()
      gl.bindVertexArray(many); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(0, 1)
      return ({ w, h, W, H, d, t }) => {
        if (size !== `${w} ${h}`) { size = `${w} ${h}`; list = strands(w, h); goal = heart(list.length); push = list.map(() => [0, 0]); const mix = random(5); goal.forEach((_, i) => { const j = Math.floor(mix() * goal.length); [goal[i], goal[j]] = [goal[j], goal[i]] }) }
        far += (page.far() - far) * (calm ? 1 : .12)
        // The names step back as the pearls come loose and pass in front of them.
        cover.style.opacity = 1 - smooth((far - .13) / .13)
        gl.bindVertexArray(plain); gl.disable(gl.BLEND)
        gl.useProgram(cloth); gl.uniform2f(cloth.at('size'), W, H); gl.uniform1f(cloth.at('time'), t); gl.uniform1f(cloth.at('far'), far); gl.drawArrays(gl.TRIANGLES, 0, 3)
        const n = list.length, long = $('message').className === 'long', R = Math.min(w * .37, h * .235, 260) * (long ? .66 : 1), cx = w / 2, cy = long ? h * .2 : h * .34, big = R * 1.72 / Math.sqrt(n), turn = calm ? .35 : Math.sin(t * .45) * .55
        const fall = calm ? 1 : opened ? clamp((performance.now() - opened) / 1500) : 0
        const balls = list.map((p, i) => {
          const wait = (i * .618034) % 1, k = smooth((far - .24 - wait * .26) / .42), g = goal[i], swing = Math.sin(t * .8 + p.x * .004) * 5 * p.hang
          const drop = (1 - (1 - (1 - fall) ** 3) * (1 + .06 * Math.sin(fall * 9) * (1 - fall))) * -h * .45
          const hx = g[0] * Math.cos(turn) + g[2] * Math.sin(turn), z = g[2] * Math.cos(turn) - g[0] * Math.sin(turn)
          const beat = 1 + .018 * Math.sin(t * 1.9), loose = Math.sin(k * Math.PI)
          let x = p.x + swing + (cx + hx * R * beat - p.x - swing) * k + loose * Math.sin(i * 7.3) * w * .16, y = p.y + drop + (cy - g[1] * R * beat - p.y - drop) * k + loose * (60 + 90 * wait)
          const r = p.r + (big * (1 + z * .12) - p.r) * k, o = push[i], dx = x + o[0] - touch.x, dy = y + o[1] - touch.y, l = Math.hypot(dx, dy) || 1, reach = 74
          if (l < reach) { o[0] += dx / l * (reach - l) * .16 * touch.on; o[1] += dy / l * (reach - l) * .16 * touch.on }
          o[0] *= .9; o[1] *= .9
          return [x + o[0], y + o[1], r, (i * .37) % 1, z * k]
        }).sort((a, b) => a[4] - b[4])
        touch.on *= .97
        gl.bindVertexArray(many); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(balls.flatMap(b => b.slice(0, 4))), gl.DYNAMIC_DRAW)
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
        gl.useProgram(ball); gl.uniform2f(ball.at('size'), w, h); gl.uniform1f(ball.at('dot1'), 1.2 / (10 * d))
        for (const shadow of [1, 0]) { gl.uniform1f(ball.at('shadow'), shadow); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n) }
      }
    }, { calm })
    if (calm) addEventListener('scroll', () => hold?.again(), { passive: true })
    // One pearl for each guest who is coming.
    $('done').prepend(el('div', { id: 'string', ariaHidden: 'true' }))
  },
  day(kit) {
    const { $, el, inv, place } = kit
    couple(kit, 6)
    // Great Vibes draws Ќ with the wrong accent, so names with that letter are set in another hand.
    $('names').style.fontFamily = /Ќ/.test(inv.names) ? '"Marck Script", cursive' : ''
    $('events').replaceChildren(...inv.events.map(e => el('li', {}, el('time', { textContent: e.time }), el('i', { className: 'bead', ariaHidden: 'true' }), el('div', {}, el('h3', { textContent: e.title }), ...place(e)))))
  },
  open({ quick }) { opened = performance.now() - (quick ? 1e5 : 0); hold?.again(); document.querySelector('.cover').classList.add('in') },
  replied({ $, el }, mine) { $('string').replaceChildren(...Array.from({ length: mine?.coming ? mine.guests : 0 }, (_, i) => { const b = el('i', { className: 'bead' }); b.style.setProperty('--i', i); return b })) },
}
