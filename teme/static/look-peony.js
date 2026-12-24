// Peony: one flower in three dimensions. It opens when the invitation does, and scrolling brings you over it as it finishes opening.
import { stage, clamp, smooth, random, couple, behind } from './look-shared.js'

// One petal shape serves the whole flower. kind 0 is a petal, 1 a leaf, 2 a petal in the air.
const vertex = `
layout(location=0) in vec2 at; layout(location=1) in vec4 petal; layout(location=2) in float kind;
uniform mat4 view; uniform float open, time, loose, wide; out vec3 normal, spot; out vec2 uv; out float layer, seed; flat out float sort;
const float PI = 3.14159265;
vec3 shape(vec2 p) {
  float l = petal.y, r = petal.z, u = p.x, v = p.y, k = clamp(open * 1.35 - (1. - l) * .5, 0., 1.);
  k = k * k * (3. - 2. * k);
  float len = mix(.62, 1.3, l) * (.92 + .16 * r), w = mix(.4, .74, l) * (.9 + .2 * fract(r * 7.));
  float a0 = mix(mix(.12, .5, l), mix(.2, 1.02, l), k), a1 = mix(mix(-.75, -.62, l), mix(-.35, 1.72 + .3 * r, l * l), k);
  if (kind == 1.) { len = 2.1; w = .5; a0 = 1.35 + r * .2; a1 = 1.9 + r * .3; }
  if (kind == 2.) { len = .34; w = .19; a0 = .1; a1 = .95; }
  float bend = a1 - a0; bend = abs(bend) < .01 ? .01 : bend; float a = a0 + bend * v;
  float tip = max(0., (v - .5) / .5), half_ = w * mix(.36, 1., smoothstep(0., .62, v)) * sqrt(max(0., 1. - pow(tip, kind == 1. ? 1.2 : 3.4)));
  if (kind == 1.) half_ = w * sin(PI * pow(v, .8)) * .8;
  float out_ = len * (cos(a0) - cos(a)) / bend, up = len * (sin(a) - sin(a0)) / bend;
  float cup = (kind == 1. ? .16 : mix(.42, .2, l)) * u * u * half_ * 1.4;
  cup += (kind == 1. ? 0. : kind == 2. ? .006 : .05) * smoothstep(.5, 1., v) * (sin(u * 8. + r * 40.) + .6 * sin(u * 17. + r * 90.)) * (.4 + .6 * abs(u));
  // The middle of the edge dips, as peony petals do.
  if (kind != 1.) up -= (kind == 2. ? .05 : .09) * smoothstep(.75, 1., v) * exp(-u * u * 14.) * len;
  return vec3(.015 + .03 * l + out_ - cup * cos(a), u * half_, up + cup * sin(a) - .12 * l);
}
void main() {
  float e = .02; vec3 p = shape(at), n = normalize(cross(shape(at + vec2(e, 0.)) - p, shape(at + vec2(0., e)) - p));
  if (at.y > .9) n = normalize(cross(shape(vec2(at.x + e, .9)) - shape(vec2(at.x, .9)), shape(vec2(at.x, .92)) - shape(vec2(at.x, .9))));
  if (kind == 2.) {
    float t = time * (.35 + petal.z * .25) + petal.x * 9., x = t * .9, y = t * .6 + petal.x;
    mat3 turn = mat3(1, 0, 0, 0, cos(x), sin(x), 0, -sin(x), cos(x)) * mat3(cos(y), 0, -sin(y), 0, 1, 0, sin(y), 0, cos(y));
    p = turn * (p - vec3(0., 0., .3)); n = turn * n;
    float down = fract(petal.y + time * (.035 + .02 * petal.z));
    p += vec3((petal.x < PI ? -1. : 1.) * (.84 + .2 * fract(petal.x)) * wide + .12 * sin(t), mix(-1.2, 1.6, petal.z), 0.); spot = p; normal = n;
    gl_Position = vec4(p.x / wide, mix(1.25, -1.25, down) + p.z * .42, .0 + p.y * .02 - .5, 1.);
    gl_Position.xy = vec2((p.x) / wide, mix(1.25, -1.25, down) + p.z * .42);
    if (loose < .02 + petal.z * .6) gl_Position = vec4(9., 9., 9., 1.);
  } else {
    float c = cos(petal.x), s = sin(petal.x); mat3 turn = mat3(c, s, 0, -s, c, 0, 0, 0, 1);
    p = turn * p; n = turn * n; spot = p; normal = n; gl_Position = view * vec4(p, 1.);
  }
  uv = at; layer = petal.y; seed = petal.z; sort = kind;
}`
const fragment = `
in vec3 normal, spot; in vec2 uv; in float layer, seed; flat in float sort; uniform vec3 eye, sun; uniform float open; out vec4 colour;
void main() {
  vec3 n = normalize(normal), look = normalize(eye - spot);
  if (sort == 2.) look = vec3(0., -1., .2);
  if (dot(n, look) < 0.) n = -n;
  float light = clamp(dot(n, sun) * .6 + .4, 0., 1.), through = pow(clamp(-dot(n, sun), 0., 1.), 1.3);
  vec3 c;
  if (sort == 1.) {
    float rib = smoothstep(.05, .0, abs(uv.x)) * .35 + .12 * smoothstep(.12, 0., abs(fract(uv.y * 7. - abs(uv.x) * 1.4) - .5));
    c = mix(vec3(.075, .2, .13), vec3(.22, .42, .24), light) + rib * vec3(.08, .13, .06);
  } else {
    float veins = .5 + .5 * sin(uv.x * 46. + sin(uv.y * 9. + seed * 20.) * 1.5), rim = smoothstep(.45, 1., uv.y) * .75 + .25 * abs(uv.x) * uv.y;
    vec3 deep = mix(vec3(.68, .02, .2), vec3(.85, .12, .28), seed), pale = mix(vec3(1., .55, .58), vec3(1., .79, .77), layer);
    if (sort == 2.) deep = vec3(.96, .42, .48);
    c = mix(deep, pale, clamp(rim + .12 * seed + layer * .14, 0., 1.)) * (1. - .07 * veins * (1. - rim));
    // Light in the folds: petals shade the ones below them, and thin edges let the sun through.
    float hollow = sort == 2. ? 1. : mix(.42, 1., smoothstep(.0, .8, uv.y + .16 * open));
    c *= mix(vec3(.56, .4, .5), vec3(1.06, 1.03, 1.), light) * hollow;
    c += vec3(.42, .1, .09) * through * uv.y * .6;
    c += .1 * pow(clamp(dot(n, normalize(sun + look)), 0., 1.), 18.);
  }
  colour = vec4(pow(clamp(c, 0., 1.), vec3(.92)), 1.);
}`
const dust = `
layout(location=0) in vec4 seed; uniform mat4 view; uniform float open, dots; out float tone;
void main() { float k = smoothstep(.35, 1., open); vec3 p = vec3(cos(seed.x) * seed.y * k, sin(seed.x) * seed.y * k, .18 + seed.z * .3 * k); tone = seed.w; gl_Position = view * vec4(p, 1.); gl_PointSize = dots * (.7 + .5 * seed.w) / gl_Position.w * k; }`
const gold = `in float tone; out vec4 colour; void main() { vec2 p = gl_PointCoord * 2. - 1.; float r = dot(p, p); if (r > 1.) discard; colour = vec4(mix(vec3(.8, .46, .06), vec3(1., .85, .35), clamp(.65 - p.y * .5 - p.x * .3, 0., 1.)) * (.8 + .25 * tone), 1.); }`

const times = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return o }

let hold, opened = 0, far = 0
export default {
  fonts: 'https://fonts.googleapis.com/css2?family=Tenor+Sans&family=Golos+Text:wght@400;500;600&display=swap',
  mount(kit) {
    const { $, el, calm } = kit, canvas = el('canvas', { ariaHidden: 'true' })
    const page = behind(kit, canvas, [document.querySelector('.cover'), $('message')])
    hold = stage(canvas, (gl, program) => {
      const flower = program(vertex, fragment), middle = program(dust, gold), U = 14, V = 20, mesh = []
      for (let v = 0; v < V; v++) for (let u = 0; u < U; u++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) mesh.push((u + a) / U * 2 - 1, 1 - (1 - (v + b) / V) ** 2)
      const next = random(23), petals = [], add = (...p) => petals.push(...p)
      const rings = [[6, .02], [8, .17], [9, .33], [10, .52], [10, .76], [10, 1]]
      rings.forEach(([n, l], j) => { for (let i = 0; i < n; i++) add((i + next() * .5) / n * 6.2832 + j * .7, l, next(), 0) })
      for (let i = 0; i < 5; i++) add(i / 5 * 6.2832 + .5 + next() * .4, 1, next(), 1)
      const fixed = petals.length / 4
      for (let i = 0; i < 12; i++) add(next() * 6.2832, next(), next(), 2)
      const shape = gl.createVertexArray(), put = (data, i, n, step, from, each) => { gl.bindBuffer(gl.ARRAY_BUFFER, data); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, step, from); gl.vertexAttribDivisor(i, each) }
      const load = list => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.STATIC_DRAW); return b }
      gl.bindVertexArray(shape); put(load(mesh), 0, 2, 0, 0, 0)
      const each = load(petals); put(each, 1, 4, 16, 0, 1); put(each, 2, 1, 16, 12, 1)
      const grains = gl.createVertexArray(), many = 90
      gl.bindVertexArray(grains); put(load(Array.from({ length: many }, () => [next() * 6.2832, .3 * Math.sqrt(next()), next(), next()]).flat()), 0, 4, 0, 0, 0)
      gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0)
      return ({ w, h, W, H, d, t }) => {
        far += (page.far() - far) * (calm ? 1 : .1)
        // The message stays at the top while the flower opens under it, and appears once it is clear of the petals.
        $('message').style.opacity = $('message').classList.contains('long') ? 1 : clamp((h * .34 - $('message').getBoundingClientRect().top) / (h * .2))
        const since = calm ? 9 : opened ? (performance.now() - opened) / 1000 : 0
        const open = .1 + .62 * smooth(since / 3.4) + .28 * smooth(far * 1.5), tilt = .5 + .72 * smooth(far * 1.25), spin = t * .045 + far * .9
        // The camera circles from the side to almost straight above.
        const away = 6.2, ex = 0, ey = -Math.cos(tilt) * away, ez = Math.sin(tilt) * away + .35, near = 1, distant = 14, unit = Math.min(w * .345, h * .235, 330) * (1 + .12 * far)
        const f = [0, Math.cos(tilt), -Math.sin(tilt)], up = [0, Math.sin(tilt), Math.cos(tilt)], c = Math.cos(spin), s = Math.sin(spin)
        const eye = [ex * c + ey * s, -ex * s + ey * c, ez], sun = [-.477 * c - .334 * s, .477 * s - .334 * c, .812]
        const see = [1, up[0], -f[0], 0, 0, up[1], -f[1], 0, 0, up[2], -f[2], 0, 0, -(up[1] * ey + up[2] * ez), f[1] * ey + f[2] * ez, 1]
        const zoom = 2 * unit * away, project = [zoom / w, 0, 0, 0, 0, zoom / h, 0, 0, 0, 1 - 2 * (h * (.655 - .02 * far)) / h, (distant + near) / (near - distant), -1, 0, 0, 2 * distant * near / (near - distant), 0]
        project[9] = -(1 - 2 * (.655 - .02 * far))
        const view = times(times(project, see), [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
        gl.useProgram(flower); gl.bindVertexArray(shape)
        gl.uniformMatrix4fv(flower.at('view'), false, view); gl.uniform3f(flower.at('eye'), ...eye); gl.uniform3f(flower.at('sun'), ...sun)
        for (const [name, v] of [['open', open], ['time', t], ['loose', smooth(far * 1.4 - .3)], ['wide', w / unit * .52]]) gl.uniform1f(flower.at(name), v)
        gl.drawArraysInstanced(gl.TRIANGLES, 0, mesh.length / 2, fixed + 12)
        gl.useProgram(middle); gl.bindVertexArray(grains); gl.uniformMatrix4fv(middle.at('view'), false, view); gl.uniform1f(middle.at('open'), open); gl.uniform1f(middle.at('dots'), unit * d * .085 * away)
        gl.drawArrays(gl.POINTS, 0, many)
      }
    }, { calm })
    if (calm) addEventListener('scroll', () => hold?.again(), { passive: true })
  },
  day(kit) {
    const { $, el, inv, place } = kit
    couple(kit, 6)
    $('events').replaceChildren(...inv.events.map(e => el('li', {}, el('time', { textContent: e.time }), el('div', {}, el('h3', { textContent: e.title }), ...place(e)))))
  },
  open({ quick }) { opened = performance.now() - (quick ? 1e5 : 0); hold?.again(); document.querySelector('.cover').classList.add('in') },
}
