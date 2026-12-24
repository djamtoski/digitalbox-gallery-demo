// Embroidery: names, times and patterns are cross-stitched, one stitch at a time. The motifs are our own, in the spirit of folk embroidery.
const RED = { w: '#fdf6ea', k: '#1d1013', y: '#eeb04a', r: '#8f1322' }, LINEN = { w: '#b9ab95', k: '#231b1b', y: '#cf8420', r: '#a5142a' }
const abs = Math.abs, mod = (a, n) => ((a % n) + n) % n

// Text becomes stitches by drawing it small and keeping the dark squares.
const paper = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
function letters(text, size, colour) {
  const font = `700 ${size}px Podkova`
  paper.font = font
  const w = Math.ceil(paper.measureText(text).width) + 4, h = Math.ceil(size * 1.5)
  paper.canvas.width = w; paper.canvas.height = h
  paper.font = font; paper.textBaseline = 'alphabetic'; paper.fillText(text, 2, Math.round(size * 1.08))
  const px = paper.getImageData(0, 0, w, h).data, out = []
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 118) out.push([x, y, colour])
  const xs = out.map(c => c[0]), ys = out.map(c => c[1]), x0 = Math.min(...xs), y0 = Math.min(...ys)
  return { cells: out.map(([x, y, c]) => [x - x0, y - y0, c]), w: Math.max(...xs) - x0 + 1, h: Math.max(...ys) - y0 + 1 }
}

// An eight-pointed star made of nested rings.
function star(x, y, r) {
  const a = Math.max(abs(x), abs(y)), d = abs(x) + abs(y), n = Math.min(a / .72, d / 1.02) / r
  if (n > 1) return null
  if (a === 0 || d <= 1) return 'k'
  return n > .86 ? 'w' : n > .74 ? null : n > .56 ? 'w' : n > .44 ? 'k' : n > .22 ? 'y' : 'w'
}
// A running border: linked diamonds with small crosses between them.
function border(x, y, h) {
  const m = (h - 1) / 2, P = h - 5, u = abs(mod(x, P) - (P >> 1)), v = abs(y - m), d = u + v, e = (P >> 1) - u + v
  if (y === 0 || y === h - 1) return mod(x, 2) ? null : 'w'
  if (y === 1 || y === h - 2) return 'w'
  const k = P >> 1
  if (d === k || d === k - 1) return 'k'
  if (d === k - 3) return 'w'
  if (d < k - 4) return d <= 1 ? 'k' : 'y'
  if (e <= 1) return 'w'
  if (d > k + 2 && mod(u + v, 2) === 0 && v > k - 3) return 'w'
  return null
}
const art = {
  church: ['.....y.....', '....yyy....', '.....y.....', '....rrr....', '...rrrrr...', '...rkrkr...', '...rkrkr...', '...rrrrr...', '..rrrrrrr..', '.rrrrrrrrr.', 'rrrrrrrrrrr', 'rrrkrrrkrrr', 'rrrkrrrkrrr', 'rrrrrkrrrrr', 'rrrrkkkrrrr', 'rrrrkkkrrrr', 'rrrrkkkrrrr'],
  glasses: ['...y...y...y...', '.......y.......', '...............', 'rrrrrrr.rrrrrrr', 'ryyyyyr.ryyyyyr', 'ryyyyyr.ryyyyyr', '.ryyyr...ryyyr.', '..rrr.....rrr..', '...r.......r...', '...r.......r...', '...r.......r...', '...r.......r...', '.rrrrr...rrrrr.'],
}
const woman = ['...kkk...', '...www...', '...www...', 'r..rrr..r', '.rrryrrr.', '...ryr...', '...rrr...', '..rrrrr..', '..ryryr..', '.rrrrrrr.', '.ryryryr.', 'rrrrrrrrr', '...k.k...', '..kk.kk..']
const man = ['...rrr...', '...www...', '...www...', 'k..kkk..k', '.kkkwkkk.', '...kwk...', '...kwk...', '...rrr...', '...kkk...', '...k.k...', '...k.k...', '...k.k...', '...k.k...', '..kk.kk..']
const rows = a => ({ cells: a.flatMap((r, y) => [...r].flatMap((c, x) => c === '.' ? [] : [[x, y, c]])), w: a[0].length, h: a.length })
// The oro: hand in hand, one dancer for each guest.
const dancers = n => ({ cells: Array.from({ length: n }, (_, i) => rows(i % 2 ? man : woman).cells.map(([x, y, c]) => [x + i * 8, y + (i % 4 === 1 || i % 4 === 2 ? 1 : 0), c])).flat(), w: n * 8 + 1, h: 15 })
const picture = title => /црк|church|kirch|венч|ceremon|trau/i.test(title) ? rows(art.church) : /пијал|коктел|пречек|drink|cocktail|toast|recept|empfang|sekt/i.test(title) ? rows(art.glasses) : /вечер|весел|забав|танц|оро|dinner|danc|party|feier|essen|tanz/i.test(title) ? dancers(5) : rosette(10)
function rosette(r) { const cells = []; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const c = star(x, y, r); if (c) cells.push([x + r, y + r, { w: 'r', k: 'k', y: 'y' }[c]]) } return { cells, w: 2 * r + 1, h: 2 * r + 1 } }

function shade(hex, k) { return `rgb(${[1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))))})` }
function sewer(canvas, w, h, s, palette) {
  const d = Math.min(3, devicePixelRatio || 1)
  canvas.width = Math.round(w * s * d); canvas.height = Math.round(h * s * d)
  canvas.style.width = `${w * s}px`; canvas.style.height = `${h * s}px`
  const g = canvas.getContext('2d'); g.scale(d, d); g.lineCap = 'round'
  const tones = Object.fromEntries(Object.entries(palette).map(([k, v]) => [k, [shade(v, .74), v]]))
  const line = (a, b, c, e, col, width) => { g.strokeStyle = col; g.lineWidth = width; g.beginPath(); g.moveTo(a, b); g.lineTo(c, e); g.stroke() }
  // One stitch: a lower thread, a short shadow, and the upper thread across it.
  return ([x, y, c]) => {
    const p = s * .16, l = x * s + p, r = (x + 1) * s - p, t = y * s + p, b = (y + 1) * s - p, [low, top] = tones[c]
    line(l, t, r, b, low, s * .36); line(l, b + s * .07, r, t + s * .07, '#0003', s * .36); line(l, b, r, t, top, s * .36)
  }
}
const still = (canvas, pic, s, palette) => { const sew = sewer(canvas, pic.w, pic.h, s, palette); pic.cells.forEach(sew); return canvas }
function sewSlowly(cells, sew, ms, calm) {
  if (calm) return cells.forEach(sew)
  let i = 0; const start = performance.now()
  const step = now => { const to = Math.min(cells.length, Math.ceil(cells.length * Math.min(1, (now - start) / ms))); while (i < to) sew(cells[i++]); if (i < cells.length) requestAnimationFrame(step) }
  requestAnimationFrame(step)
}

// The weave is drawn in whole screen dots, so it never turns into stripes on screens that scale the page.
function weave(name, paint) {
  const d = devicePixelRatio || 1, n = Math.max(2, Math.round(2 * d)), c = document.createElement('canvas')
  c.width = c.height = n
  const g = c.getContext('2d'), half = Math.floor(n / 2)
  g.fillStyle = paint[0]; g.fillRect(half, 0, n - half, n)
  g.fillStyle = paint[1]; g.fillRect(0, 0, n, half)
  document.body.style.setProperty(`--${name}`, `url(${c.toDataURL()}) 0 0 / ${n / d}px ${n / d}px`)
}
let cloth, kit, wide = 0, opened = false, run = 0
function drawCover(ms) {
  const cover = document.querySelector('.cover'), W = cover.clientWidth, H = cover.clientHeight, names = kit.names()
  const big = W > 700, s = big ? 6 : W / 92, cols = Math.ceil(W / s), high = Math.ceil(H / s), bh = big ? 25 : 21
  const sized = n => names.length === 3 ? [letters(names[0], n, 'w'), letters(names[1], Math.max(11, Math.round(n * .5)), 'y'), letters(names[2], n, 'w')] : names[0].split(' ').map(w => letters(w, n, 'w'))
  const lead = 5, foot = Math.ceil(150 / s), room = high - 2 * bh, tall = list => list.reduce((n, p) => n + p.h + lead, -lead)
  let size = big ? 34 : 30, one = sized(size)
  while (size > 9 && (Math.max(...one.map(p => p.w)) > Math.min(cols - 8, 150) || tall(one) > room - foot - 6)) one = sized(--size)
  const block = tall(one), R = big ? 19 : 17
  const showStar = room - foot > block + 2 * R + 14
  let y = bh + Math.max(4, Math.round((room - foot - block - (showStar ? 2 * R + 8 : 0)) / 2))
  const words = [], frame = [], mid = cols >> 1
  if (showStar) { for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const c = star(a, b, R); if (c) frame.push([mid + a, y + R + b, c, abs(a) + abs(b)]) } y += 2 * R + 8 }
  for (const p of one) { const x0 = Math.round(mid - p.w / 2); for (const [x, b, c] of p.cells) words.push([x0 + x, y + b, c]); y += p.h + lead }
  for (let b = 0; b < bh; b++) for (let x = 0; x < cols; x++) { const c = border(x - mid + ((bh - 5) >> 1), b, bh); if (c) { frame.push([x, b, c, abs(x - mid)]); frame.push([x, high - bh + b, c, abs(x - mid)]) } }
  words.sort((a, b) => a[0] - b[0] || a[1] - b[1]); frame.sort((a, b) => a[3] - b[3])
  cover.style.setProperty('--cell', `${s}px`); cover.style.setProperty('--band', `${bh * s}px`)
  const sew = sewer(cloth, cols, high, s, RED), id = ++run, only = c => { if (id === run) sew(c) }
  if (!ms || kit.calm) { frame.forEach(sew); words.forEach(sew); return }
  sewSlowly(words, only, ms); sewSlowly(frame, only, ms * 1.15)
}
function band(palette, h = 15) {
  const c = document.createElement('canvas'), P = h - 5, n = Math.ceil(innerWidth / 4 / P) * P, cells = []
  for (let y = 0; y < h; y++) for (let x = 0; x < n; x++) { const k = border(x, y, h); if (k) cells.push([x, y, k === 'w' ? 'r' : k]) }
  c.className = 'band'; c.ariaHidden = 'true'
  return still(c, { cells, w: n, h }, 4, palette)
}

export default {
  fonts: 'https://fonts.googleapis.com/css2?family=Podkova:wght@400;500;600;700&display=swap',
  async mount(k) {
    kit = k
    weave('cloth', ['#0000001c', '#ffffff0d']); weave('linen', ['#6b584010', '#6b584010'])
    // The names are sewn from this font, so it is worth a short wait.
    await Promise.race([k.fonts.then(() => document.fonts.load('700 20px Podkova', 'Ана abc 16:00')).catch(() => {}), new Promise(r => setTimeout(r, 4000))])
    cloth = k.el('canvas', { id: 'cloth', ariaHidden: 'true' })
    document.querySelector('.cover').prepend(cloth)
    k.$('names').className = 'sr'
    k.$('done').prepend(k.el('canvas', { id: 'oro', ariaHidden: 'true' }))
    k.$('reply').before(band(LINEN, 19))
    wide = innerWidth
    addEventListener('resize', () => { if (opened && abs(innerWidth - wide) > 4) { wide = innerWidth; drawCover(0) } })
  },
  day({ $, el, inv, place }) {
    if (opened) drawCover(0)
    $('events').replaceChildren(...inv.events.map(e => {
      const pic = picture(e.title), time = e.time && letters(e.time, 26, 'r')
      return el('li', {}, el('div', { className: 'pic', ariaHidden: 'true' }, still(el('canvas'), pic, 5, LINEN)),
        el('time', { ariaLabel: e.time }, ...(time ? [still(el('canvas', { ariaHidden: 'true' }), time, 4, LINEN)] : [])), el('h3', { textContent: e.title }), ...place(e))
    }))
  },
  open({ quick }) { opened = true; drawCover(quick ? 0 : 2600) },
  replied({ $, calm }, mine) {
    const c = $('oro'); if (!c) return
    c.hidden = !mine?.coming
    if (!mine?.coming) return
    const pic = dancers(mine.guests), s = Math.min(6, ($('reply').clientWidth - 48) / pic.w)
    pic.cells.sort((a, b) => a[0] - b[0] || a[1] - b[1])
    sewSlowly(pic.cells, sewer(c, pic.w, pic.h, s, LINEN), 350 + 260 * mine.guests, calm)
  },
}
