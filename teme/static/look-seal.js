// Seal: a closed envelope with the couple's initials in wax. The guest breaks the seal and the invitation comes out.
import { clamp, smooth, random, couple, kind } from './look-shared.js'

const FONT = 'Oranienbaum', COPPER = [168, 78, 44]
const say = { mk: ['Допрете го печатот', 'Отворете го пликот'], en: ['Tap the seal', 'Open the envelope'], de: ['Siegel antippen', 'Umschlag öffnen'] }

// What is pressed into the wax. Everything is drawn in a square from -1 to 1.
const leafAt = (g, x, y, a, l) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -l * .34, l, 0); g.quadraticCurveTo(l * .5, l * .34, 0, 0); g.fill(); g.restore() }
function wreath(g) {
  g.lineWidth = .018
  for (const side of [-1, 1]) {
    g.beginPath(); g.arc(0, 0, .56, Math.PI / 2, Math.PI / 2 - side * 2.45, side > 0); g.stroke()
    for (let i = 0; i < 9; i++) { const a = Math.PI / 2 - side * (.22 + i * .255), x = Math.cos(a) * .56, y = Math.sin(a) * .56, way = a - side * Math.PI / 2; leafAt(g, x, y, way + .55, .15); leafAt(g, x, y, way - .55, .15) }
  }
}
const emblems = {
  church(g) { g.fillRect(-.42, .02, .84, .42); g.beginPath(); g.moveTo(-.5, .04); g.lineTo(0, -.2); g.lineTo(.5, .04); g.fill(); g.fillRect(-.15, -.42, .3, .4); g.beginPath(); g.moveTo(-.2, -.4); g.lineTo(0, -.62); g.lineTo(.2, -.4); g.fill(); g.fillRect(-.022, -.82, .044, .24); g.fillRect(-.08, -.76, .16, .04); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(0, .22, .1, Math.PI, 0); g.lineTo(.1, .5); g.lineTo(-.1, .5); g.fill(); g.fillRect(-.04, -.32, .08, .16) },
  glasses(g) { g.lineWidth = .05; for (const s of [-1, 1]) { g.save(); g.translate(s * .27, -.05); g.rotate(s * .2); g.beginPath(); g.moveTo(-.17, -.45); g.lineTo(.17, -.45); g.quadraticCurveTo(.17, .08, 0, .1); g.quadraticCurveTo(-.17, .08, -.17, -.45); g.fill(); g.beginPath(); g.moveTo(0, .08); g.lineTo(0, .5); g.moveTo(-.15, .52); g.lineTo(.15, .52); g.stroke(); g.restore() } },
  music(g) { g.lineWidth = .06; for (const x of [-.3, .28]) { g.save(); g.translate(x, .38); g.rotate(-.35); g.beginPath(); g.ellipse(0, 0, .17, .12, 0, 0, 7); g.fill(); g.restore() } g.beginPath(); g.moveTo(-.16, .34); g.lineTo(-.16, -.4); g.moveTo(.42, .34); g.lineTo(.42, -.52); g.stroke(); g.beginPath(); g.moveTo(-.19, -.42); g.lineTo(.45, -.56); g.lineTo(.45, -.36); g.lineTo(-.19, -.22); g.fill() },
  rings(g) { g.lineWidth = .075; for (const x of [-.2, .2]) { g.beginPath(); g.arc(x, .06, .32, 0, 7); g.stroke() } },
}
const initials = (a, b) => g => {
  wreath(g)
  const text = b ? `${a}${b}` : a; let size = b ? .56 : .8
  g.font = `${size}px ${FONT}`; const w = g.measureText(text).width; if (w > .72) g.font = `${size *= .72 / w}px ${FONT}`
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(text, 0, size * .34)
}

// Builds the wax as a height map and lights it from the top left.
// `bold` tints the raised parts, so a small picture is still clear.
function wax(canvas, size, draw, seed = 1, bold = 0) {
  const n = Math.round(size * Math.min(2, devicePixelRatio || 1)), pad = document.createElement('canvas'), g = pad.getContext('2d', { willReadFrequently: true })
  pad.width = pad.height = canvas.width = canvas.height = n; canvas.style.width = canvas.style.height = `${size}px`
  g.setTransform(n * .36, 0, 0, n * .36, n / 2, n / 2); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = 'round'; draw(g)
  const ink = g.getImageData(0, 0, n, n).data; let mark = new Float32Array(n * n)
  for (let i = 0; i < n * n; i++) mark[i] = ink[i * 4 + 3] / 255
  const reach = Math.max(1, Math.round(n * .0055)), soften = (from, dx) => { const to = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let k = -reach; k <= reach; k++) { const q = clamp((dx ? x : y) + k, 0, n - 1); s += from[dx ? y * n + q : q * n + x] } to[y * n + x] = s / (2 * reach + 1) } return to }
  mark = soften(soften(soften(soften(mark, 1), 0), 1), 0)
  const next = random(seed * 97 + 3), waves = [2, 3, 5, 8].map(k => [k, next() * 6.28, .02 / Math.sqrt(k)]), high = new Float32Array(n * n), cover = new Float32Array(n * n)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n - .5, v = y / n - .5, r = Math.hypot(u, v), a = Math.atan2(v, u), R = .455 + waves.reduce((s, [k, p, m]) => s + Math.sin(a * k + p) * m, 0), e = clamp((R - r) / .085)
    // A rounded lip where the wax was squeezed out, then the flat face left by the stamp.
    const face = smooth((.372 - r) / .022), ring = Math.exp(-(((r - .338) / .007) ** 2))
    high[y * n + x] = Math.sqrt(1 - (1 - e) ** 2) * 1.05 - face * .5 + face * (mark[y * n + x] * .36 + ring * .2) + .02 * Math.sin(u * 40 + Math.sin(v * 31) * 2)
    cover[y * n + x] = clamp((R - r) * n / 1.5)
  }
  const out = canvas.getContext('2d'), image = out.createImageData(n, n), deep = n * .052
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, dx = (high[y * n + Math.min(n - 1, x + 1)] - high[y * n + Math.max(0, x - 1)]) * deep, dy = (high[Math.min(n - 1, y + 1) * n + x] - high[Math.max(0, y - 1) * n + x]) * deep, l = 1 / Math.hypot(dx, dy, 1), nx = -dx * l, ny = -dy * l
    const lit = clamp(nx * -.48 + ny * -.62 + l * .62), shine = clamp(nx * -.27 + ny * -.35 + l * .9) ** 38, k = (.3 + .88 * lit) * (1 + bold * (mark[i] * 1.15 - .22 * smooth((.36 - Math.hypot(x / n - .5, y / n - .5)) / .03)))
    for (let c = 0; c < 3; c++) image.data[i * 4 + c] = COPPER[c] * k + shine * [118, 96, 78][c]
    image.data[i * 4 + 3] = cover[i] * 255
  }
  out.putImageData(image, 0, 0)
  return canvas
}
// Paper with a little tooth, as a tile that repeats without a seam.
function paper(strength) {
  const n = 200, c = document.createElement('canvas'), g = c.getContext('2d'), image = g.createImageData(n, n), next = random(77), h = new Float32Array(n * n)
  for (const [cell, amount] of [[50, 1], [20, .8], [8, .8], [4, .7], [2, .5]]) {
    const m = n / cell, grid = Float32Array.from({ length: m * m }, next)
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / cell, v = y / cell, i = Math.floor(u), j = Math.floor(v), a = smooth(u - i), b = smooth(v - j), at = (p, q) => grid[(q % m) * m + p % m]; h[y * n + x] += amount * ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b) }
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const s = h[y * n + (x + 1) % n] + h[((y + 1) % n) * n + x] - 2 * h[y * n + x], i = (y * n + x) * 4; image.data[i] = image.data[i + 1] = image.data[i + 2] = s > 0 ? 255 : 0; image.data[i + 3] = Math.min(60, Math.abs(s) * strength) }
  g.putImageData(image, 0, 0)
  return `url(${c.toDataURL()}) 0 0 / 200px 200px`
}
// Olive sprigs for the inside of the envelope.
const sprig = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0V-44" fill="none" stroke="#7f9a7c" stroke-width="1.500"/>${[0, 1, 2, 3, 4].map(i => `<path d="M0 ${-6 - i * 8}q9-10 17-9-4 9-17 9zM0 ${-10 - i * 8}q-9-10-17-9 4 9 17 9z"/>`).join('')}</g>`
const lining = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="110" height="130" fill="#7f9a7c">${sprig(28, 58, 18)}${sprig(83, 123, -18)}</svg>`)}")`

let cover, button, broken = false
function breakIt() {
  if (broken) return
  broken = true; button.disabled = true
  cover.classList.add('broken')
  const had = document.activeElement === button
  setTimeout(() => { cover.classList.add('out'); button.hidden = true; if (had) document.getElementById('to-reply').focus({ preventScroll: true }) }, cover.dataset.calm ? 0 : 900)
}
export default {
  fonts: 'https://fonts.googleapis.com/css2?family=Oranienbaum&family=Golos+Text:wght@400;500;600&display=swap',
  async mount(kit) {
    const { $, el, calm, names } = kit
    cover = document.querySelector('.cover'); if (calm) cover.dataset.calm = 1
    await Promise.race([kit.fonts.then(() => document.fonts.load(`40px ${FONT}`, 'АМab')).catch(() => {}), new Promise(r => setTimeout(r, 4000))])
    document.body.style.setProperty('--grain', paper(34)); document.body.style.setProperty('--lining', lining)
    const [a, , b] = names(), big = clamp(Math.min(innerWidth * .44, innerHeight * .25), 140, 210), stamp = () => wax(el('canvas'), big, initials([...a][0], b && [...b][0]), 4)
    const whole = stamp(), copy = () => { const c = el('canvas', { width: whole.width, height: whole.height }); c.style.cssText = whole.style.cssText; c.getContext('2d').drawImage(whole, 0, 0); return c }
    cover.style.setProperty('--wax', `${big}px`)
    const part = (name, ...kids) => el('div', { className: name, ariaHidden: 'true' }, ...kids)
    button = el('button', { id: 'seal', type: 'button', onclick: breakIt }, el('span', { id: 'seal-hint' }))
    const card = el('div', { className: 'letter' }, $('names'), $('when'))
    cover.prepend(part('inside'), card, part('pocket', part('sides'), part('bottom')), part('half low', copy()), part('flap', part('face'), part('back'), part('half high', copy())), button)
    $('done').prepend(el('div', { id: 'stamp', ariaHidden: 'true' }, wax(el('canvas'), 132, initials([...a][0], b && [...b][0]), 9)))
  },
  day(kit) {
    const { $, el, inv, place, lang } = kit
    couple(kit, 6)
    $('seal-hint').textContent = say[lang][0]; button.ariaLabel = say[lang][1]
    $('events').replaceChildren(...inv.events.map((e, i) => el('li', {}, wax(el('canvas', { ariaHidden: 'true' }), 96, g => { g.scale(1.22, 1.22); emblems[kind(e.title)](g) }, i + 2, 1), el('div', {}, el('time', { textContent: e.time }), el('h3', { textContent: e.title }), ...place(e)))))
  },
  open({ calm, quick }) { cover.classList.add('ready'); if (calm || quick) breakIt() },
}
