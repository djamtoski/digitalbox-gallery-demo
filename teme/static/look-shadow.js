// Shadow: afternoon light through an arched window, with olive leaves outside, crossing a plaster wall. Scrolling moves the sun.
import { stage, full, noise, smooth, couple, behind } from './look-shared.js'

const wall = `${noise}
uniform vec2 size; uniform float time, sun, dawn; out vec4 colour;
// How much light gets past an edge. The shadow is softer the further it falls from the window.
float edge(float d, float soft) { return smoothstep(soft, -soft, d); }
float leaf(vec2 p, vec2 at, float turn, float len, float soft) {
  p -= at; float c = cos(turn), s = sin(turn); p = mat2(c, -s, s, c) * p; p.x -= len;
  float w = .21 * len * clamp(1. - .25 * p.x / len, .7, 1.3);
  return edge((length(p / vec2(len, w)) - 1.) * w, soft);
}
void main() {
  vec2 p = (gl_FragCoord.xy * 2. - size) / size.y;
  float wide = size.x / size.y, narrow = smoothstep(1.2, .5, wide);
  vec2 q = p - vec2(mix(-.55, .75, sun) * mix(wide, .5, narrow) * .6, mix(.02, -.2, sun)) + vec2(.3, .1) * (1. - dawn);
  q.x += q.y * mix(.34, .85, sun); q.y *= mix(.82, 1.12, sun); q *= mix(.92, 1.3, narrow);
  float soft = mix(.012, .034, clamp(.5 - q.y * .5, 0., 1.)) * mix(1., 1.6, sun);
  // The window: an arch over two columns of panes.
  float W = .52, top = .34, d = q.y > top ? length(q - vec2(0., top)) - W : max(abs(q.x) - W, -.98 - q.y);
  float light = edge(d, soft), bar = abs(q.x);
  if (q.y < top) bar = min(bar, abs(fract((q.y - top) / .44 + .5) - .5) * .44);
  else { vec2 r = q - vec2(0., top); float a = atan(r.y, r.x); bar = min(min(bar, r.y), min(abs(length(r) - .22), length(r) * abs(sin(a - .785398)) + step(length(r), .22))); bar = min(bar, length(r) * abs(sin(a - 2.356194)) + step(length(r), .22)); }
  light *= 1. - edge(bar - .017, soft * .8);
  // Three olive branches, moving in a light wind.
  float shade = 0.;
  for (int b = 0; b < 3; b++) {
    float f = float(b), wind = sin(time * (.5 + f * .13) + f * 2.) * .035 + sin(time * 1.3 + f) * .012;
    vec2 from = b == 0 ? vec2(.78, .98) : b == 1 ? vec2(-.8, .42) : vec2(.76, -.18), to = b == 0 ? vec2(-.3, .3) : b == 1 ? vec2(.02, -.12) : vec2(.16, -.66);
    to += vec2(wind, wind * 1.6); vec2 way = normalize(to - from); float turn = atan(way.y, way.x), blur = soft * (1.1 + f * .35);
    vec2 r = q - from; float along = clamp(dot(r, way), 0., length(to - from)), bend = .1 * sin(along * 2.6 + f);
    vec2 side = vec2(-way.y, way.x);
    shade = max(shade, .85 * edge(length(r - way * along - side * bend) - .006, blur * .7));
    for (int i = 0; i < 13; i++) {
      float n = (float(i) + .6) / 13., at = n * length(to - from), s = i % 2 == 0 ? 1. : -1.;
      vec2 c = from + way * at + side * .1 * sin(at * 2.6 + f);
      if (length(q - c) < .3) shade = max(shade, leaf(q, c, -(turn + s * (.62 + .2 * sin(float(i) * 2.3)) + sin(time * 1.1 + float(i) * 1.7 + f) * .07), .082 + .024 * sin(float(i) * 4.1 + f), blur));
    }
  }
  light *= (1. - shade * .93) * dawn;
  // Hand-laid plaster: broad trowel marks and a fine grain, lit from the side.
  vec2 g = p * 2.2; float e = .02, h = fbm(g * vec2(1., 1.7) + fbm(g * .8)), hx = fbm((g + vec2(e, e * .4)) * vec2(1., 1.7) + fbm((g + vec2(e, e * .4)) * .8));
  float relief = clamp((h - hx) * 5., -.5, .5), grain = hash(floor(gl_FragCoord.xy * .5)) - .5;
  vec3 lit = sun < .5 ? mix(vec3(1., .965, .89), vec3(1., .87, .67), sun * 2.) : mix(vec3(1., .87, .67), vec3(1., .72, .53), sun * 2. - 1.);
  vec3 dim = sun < .5 ? mix(vec3(.765, .757, .765), vec3(.735, .665, .665), sun * 2.) : mix(vec3(.735, .665, .665), vec3(.71, .575, .605), sun * 2. - 1.);
  vec3 c = mix(dim + (h - .5) * .05, lit, light * (.94 + .06 * h));
  c += relief * mix(.03, .1, light) + grain * .016;
  colour = vec4(c, 1.);
}`

let hold, sun = 0, opened = 0
export default {
  fonts: 'https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;600&display=swap',
  mount(kit) {
    const { $, el, calm } = kit, canvas = el('canvas', { ariaHidden: 'true' })
    const page = behind(kit, canvas, [document.querySelector('.cover'), $('message'), $('day')])
    hold = stage(canvas, (gl, program) => {
      const p = program(full, wall)
      return ({ W, H, t }) => {
        sun += (page.far() - sun) * (calm ? 1 : .08)
        gl.useProgram(p); gl.uniform2f(p.at('size'), W, H); gl.uniform1f(p.at('time'), t); gl.uniform1f(p.at('sun'), sun)
        gl.uniform1f(p.at('dawn'), calm ? 1 : opened ? .12 + .88 * smooth((performance.now() - opened) / 2600) : .12) // the sun comes out
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      }
    }, { calm, sharp: 1.25 })
    if (calm) addEventListener('scroll', () => hold?.again(), { passive: true })
  },
  day(kit) {
    const { $, el, inv, place } = kit
    couple(kit, 6)
    $('events').replaceChildren(...inv.events.map(e => el('li', {}, el('time', { textContent: e.time }), el('div', {}, el('h3', { textContent: e.title }), ...place(e)))))
  },
  open({ quick }) { opened = performance.now() - (quick ? 1e5 : 0); hold?.again(); document.querySelector('.cover').classList.add('in') },
}
