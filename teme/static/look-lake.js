// Lake: one illustrated view of Ohrid behind the whole invitation. Scrolling moves the clock through the couple's day,
// and the sun goes down at the real time for their date.
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k))
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
const parts = ['sky', 'glow', 'far', 'mid', 'lake', 'deep', 'rock', 'shade', 'tree', 'stone', 'roof', 'sun']
// Hours from sunset, then the colours above.
const light = [
  [-6, '#58b7d3 #d5f0ea #93bfc8 #5d9dab #2ba3b4 #0c6a82 #efd8ae #c39c6c #2c5d47 #f7e8ca #cc6238 #fffbe6'],
  [-2.2, '#74bfcf #fdeac2 #a3b9b6 #6c969c #43a4aa #12657a #f5d299 #ba8656 #345a3d #fae2b6 #cb572d #fff6cf'],
  [-.6, '#ee9d5e #ffdc91 #cc8f74 #8d6b74 #de9361 #3d5e77 #f2ad6b #98543f #3c4530 #fccf92 #b0432a #fff4c8'],
  [.15, '#b0456b #ff9d5e #8c4a68 #5d3960 #cb636b #2d3c66 #b8606a #5d3250 #2b293b #d98e7b #7b2e3d #ffc680'],
  [.8, '#3a2e6b #b45a80 #4b3b71 #352e5d #6b4a80 #1d2654 #5b4372 #2e254e #191a37 #8d6d91 #43284f #ffb27a'],
  [1.7, '#0a1135 #2c3065 #1f2550 #161b41 #1c2a59 #0a1130 #2e3262 #161a3e #0b0f2a #4d4e7e #262452 #ffb27a'],
].map(([h, c]) => [h, c.split(' ').map(rgb)])
const lum = c => c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0)

// Sunset in Ohrid (41.11 N, 20.80 E) as a local clock hour, good to a few minutes.
export function sunset(iso) {
  const date = new Date(`${iso || '2027-06-21'}T12:00:00Z`), rad = Math.PI / 180
  const n = Math.round((date - Date.UTC(date.getUTCFullYear(), 0, 0)) / 864e5), b = 2 * Math.PI * (n - 81) / 364
  const tilt = -23.44 * Math.cos(2 * Math.PI / 365 * (n + 10)) * rad, lat = 41.11 * rad
  const half = Math.acos((Math.sin(-.833 * rad) - Math.sin(lat) * Math.sin(tilt)) / (Math.cos(lat) * Math.cos(tilt))) / rad / 15
  const utc = 12 - 20.8 / 15 - (9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b)) / 60 + half
  return utc + Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Europe/Skopje' }).format(date)) - 12
}

const house = (x, y, w, h) => `<path fill="var(--stone)" d="M${x} ${y}v${-h}h${w}v${h}z"/><path fill="var(--roof)" d="M${x - 3} ${y - h}l5-7h${w - 4}l5 7z"/><path class="lit" d="M${x + 4} ${y - h + 6}h4v6h-4zM${x + w - 9} ${y - h + 6}h4v6h-4z"/>`
const cypress = (x, y, h) => `<path fill="var(--tree)" d="M${x} ${y - h}q${h * .15} ${h * .5} ${h * .08} ${h}h${-h * .16}q${-h * .07} ${-h * .5} ${h * .08} ${-h}z"/>`
const bush = (x, y, r) => `<path fill="var(--tree)" d="M${x - r} ${y}q${-r * .1} ${-r * .8} ${r * .6} ${-r * .8}q${r * .4} ${-r * .6} ${r * .9} ${-r * .05}q${r * .7} ${r * .1} ${r * .5} ${r * .85}z"/>`
const glints = [[0, 14, 74], [6, 30, 56], [-8, 47, 66], [4, 68, 42], [-5, 92, 52], [7, 121, 30], [-3, 154, 36], [2, 192, 18]]
const ripples = [[60, 560, 90], [250, 590, 60], [430, 575, 48], [540, 610, 34], [330, 640, 80], [120, 670, 120], [470, 706, 74], [250, 742, 110], [610, 742, 90], [820, 758, 120], [980, 776, 90], [560, 780, 60]]
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647
const stars = Array.from({ length: 90 }, () => `<circle cx="${(rnd() * 1200).toFixed(0)}" cy="${(rnd() ** 1.3 * 440).toFixed(0)}" r="${(.6 + rnd() * 1.1).toFixed(1)}"/>`).join('')

// The church of St John at Kaneo: a small cross-shaped body, gables, and a tall eight-sided drum under a folded roof.
const church = `<g transform="translate(694 500) scale(1.42)">
  <path fill="var(--stone)" d="M-44 0v-33h88V0z"/><path fill="var(--shade)" opacity=".5" d="M19 0v-33h25V0z"/>
  <path fill="var(--roof)" d="M-48-32l30-17v17zM48-32l-30-17v17z"/>
  <path fill="var(--stone)" d="M-19 0v-46L0-60l19 14V0z"/><path fill="var(--roof)" d="M-23-43L0-61l23 18v-5L0-67l-23 19z"/>
  <path fill="var(--stone)" d="M-15-56v-38h30v38L0-66z"/><path fill="var(--shade)" opacity=".55" d="M7-61v-33h8v38z"/><path fill="var(--rock)" opacity=".5" d="M-15-56v-38h8v33z"/>
  <path fill="var(--stone)" d="M-16-93l5-8 4 8zM-7-93l7-11 7 11zM7-93l4-8 5 8z"/>
  <path fill="var(--roof)" d="M-18-92l7-10 4 9 7-12 7 12 4-9 7 10L0-124z"/><path fill="var(--shade)" opacity=".45" d="M0-124L18-92l-7-10-4 9-7-12z"/>
  <path fill="none" stroke="var(--roof)" stroke-width="1.5" d="M0-123v-11M-3.4-130.500h6.800"/>
  <path fill="none" stroke="var(--roof)" stroke-width=".9" opacity=".6" d="M-44-10h25M-44-19h25M19-10h25M19-19h25M-19-38h38M-15-70h30M-15-88h30"/>
  <path class="lit" d="M-2.500-68v-13a2.500 2.500 0 0 1 5 0v13zM-12.500-68v-12a1.800 1.800 0 0 1 3.600 0v12zM9-68v-12a1.800 1.800 0 0 1 3.600 0v12zM-3-25v-11a3 3 0 0 1 6 0v11zM-34-13v-9a2.500 2.500 0 0 1 5 0v9zM29-13v-9a2.500 2.500 0 0 1 5 0v9z"/>
  <path fill="var(--roof)" d="M-5 0v-12a5 5 0 0 1 10 0V0z"/>
</g>`

const scene = `<svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs>
  <linearGradient id="l-sky" x2="0" y2="1"><stop style="stop-color:var(--sky)"/><stop offset="1" style="stop-color:var(--glow)"/></linearGradient>
  <linearGradient id="l-lake" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="520" y2="800"><stop style="stop-color:var(--lake)"/><stop offset=".85" style="stop-color:var(--deep)"/></linearGradient>
  <clipPath id="l-above"><path d="M0-400h1200v920H0z"/></clipPath>
</defs>
<path fill="url(#l-sky)" d="M0-400h1200v921H0z"/>
<g class="stars" fill="#fff">${stars}</g>
<g clip-path="url(#l-above)"><circle class="moon" r="21" fill="#fdf3d6"/><g class="sun"><circle r="58" fill="var(--sun)" opacity=".22"/><circle r="36" fill="var(--sun)"/></g></g>
<path fill="var(--far)" d="M0 482l90-34 76 18 98-52 84 30 92-22 70 28 96-40 88 34 120-46 92 40 110-30 184 46v68H0z"/>
<path fill="var(--mid)" d="M0 505l120-26 110 18 130-24 120 24 150-15 140 18 150-24 280 26v20H0z"/>
<path fill="url(#l-lake)" d="M0 520h1200v280H0z"/>
<g class="path" stroke="var(--sun)" stroke-linecap="round" stroke-width="4">${glints.map(([x, y, w], i) => `<path style="--i:${i}" d="M${x - w / 2} ${y}h${w}"/>`).join('')}</g>
<g class="ripples" stroke="var(--glow)" stroke-linecap="round" stroke-width="2.500" opacity=".34">${ripples.map(([x, y, w], i) => `<path style="--i:${i}" d="M${x} ${y}h${w}"/>`).join('')}</g>
<g><path fill="var(--tree)" d="M0 402l70-26 90 10 84 40 60 46 44 50H0z"/><path fill="var(--shade)" d="M0 452l110-10 120 30 90 50H0z"/>
<path fill="var(--stone)" d="M20 392v-28h7v6h7v-6h7v6h7v-6h7v8l46 4v-10h7v6h7v-6h7v6h7v-6h7v36z"/>
${[[4, 440, 34, 22], [44, 448, 30, 26], [82, 440, 36, 24], [126, 456, 30, 22], [18, 476, 38, 26], [64, 484, 32, 24], [104, 480, 40, 28], [152, 486, 34, 24], [194, 488, 32, 24], [36, 512, 40, 26], [88, 514, 34, 26], [134, 516, 40, 28], [184, 517, 34, 24], [228, 517, 38, 26], [274, 518, 30, 20]].map(h => house(...h)).join('')}</g>
<g class="boat"><path fill="var(--roof)" d="M-54 0q54 16 112-8l-9 19q-46 12-90 2z"/><path fill="var(--stone)" d="M-54 0q54 16 112-8l-1 3Q4 20-52 4z"/>
  <path fill="#20202c" d="M-9 4l1-28q0-5 5-5t5 5l1 28z"/><circle cx="-3" cy="-34" r="4.600" fill="#20202c"/>
  <path fill="#fff" d="M3 5q0-18 4-28 4-4 7 0 8 12 11 26-10 4-22 2z"/><circle cx="9" cy="-30" r="4.300" fill="#5b3a2c"/><path fill="#fff" opacity=".7" d="M11-34q10 4 14 24-10-2-14-14z"/>
  <path stroke="var(--roof)" stroke-width="2.500" stroke-linecap="round" d="M-30 4l-26 20"/></g>
<path fill="var(--tree)" d="M700 480q40-30 90-28 50-46 120-44 60-40 130-26 70-20 160 6v140H700z"/>
<path fill="var(--rock)" d="M604 664l6-38-8-28 18-30 3-34 22-26 32-9 130 3 90-20 303-22v360H700z"/>
<path fill="var(--shade)" d="M604 664l6-38-8-28 18-30 14 22-4 32 14 20-6 32zM652 520l20 26-8 34 22 30-10 42 24 40-46-24-6-46 12-34-14-30zM748 512l16 40-10 38 26 34-4 60-30-30 4-40-18-34 14-32zM850 500l24 60-12 50 30 60-16 50-40-60 8-50-16-50zM980 486l30 80-20 70 30 90h-50l-10-90 18-60zM1100 480l20 120-10 160h-30l-4-150z"/>
<path fill="var(--tree)" d="M628 526l24-20 40-8h110l70-14 328-22v22l-300 22-60 18-90-6-60 10-30-6z" opacity=".9"/>
${bush(660, 640, 15)}${bush(716, 602, 13)}${bush(800, 650, 22)}${bush(930, 620, 26)}${bush(1050, 650, 30)}
${cypress(766, 500, 92)}${cypress(784, 498, 118)}${cypress(806, 498, 84)}${bush(630, 520, 10)}
${church}
${bush(744, 506, 13)}${bush(652, 508, 9)}
<path fill="url(#l-lake)" d="M560 700q60-44 130-26 60 20 130 20 90-4 160 26 100 20 220 14v90H560z"/><path fill="none" stroke="var(--glow)" stroke-width="3" stroke-linecap="round" opacity=".45" d="M596 672q40-14 86 0 70 22 140 20 90-4 160 26 100 20 220 14"/>
</svg>`

let stage, marks = [], down = 20, queued = false, risen = 0, words = []
export default {
  fonts: 'https://fonts.googleapis.com/css2?family=Yeseva+One&family=Golos+Text:wght@400;500;600&display=swap',
  mount({ $, el, inv, calm, quick }) {
    risen = calm || quick ? 1 : 0; $('message').classList.toggle('long', inv.message.length > 140)
    down = sunset(inv.date)
    stage = el('div', { className: 'stage', innerHTML: scene })
    const trip = el('div', { className: 'trip' })
    $('invite').prepend(trip)
    trip.append(el('div', { className: 'behind' }, stage), document.querySelector('.cover'), $('message'), $('day'))
    addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon)
  },
  day({ $, el, inv, names, place }) {
    const [a, and, b] = names()
    $('names').replaceChildren(el('span', { textContent: a }), ...(b ? [' ', el('span', { textContent: `${and} ${b}` })] : []))
    $('names').style.setProperty('--long', Math.max(6, ...$('names').textContent.split(' ').map(w => w.length), b ? `${and} ${b}`.length : 0))
    $('events').replaceChildren(...inv.events.map(e => el('li', {}, el('time', { textContent: e.time }), el('h3', { textContent: e.title }), ...place(e))))
    const clock = e => { const [h, m] = e.time.split(':').map(Number); return h + m / 60 }
    const timed = inv.events.filter(e => e.time), first = timed.length ? clock(timed[0]) : down - 4
    let last = first
    marks = [[document.querySelector('.cover'), Math.max(7, first - 1.5)]]
    inv.events.forEach((e, i) => { if (e.time) last = clock(e); marks.push([$('events').children[i], last]) })
    marks.push([$('reply'), Math.max(last + .8, down + 2)])
    words = [$('message'), ...$('events').children]
    soon()
  },
  // The invitation opens at sunrise: the light goes from gold to day while the boat comes in.
  open({ calm, quick }) {
    if (calm || quick) return draw()
    const from = performance.now()
    ;(function rise(now) { const k = Math.min(1, Math.max(0, now - from) / 3200); risen = 1 - (1 - k) ** 3; draw(); if (k < 1) requestAnimationFrame(rise) })(from)
  },
}
function soon() { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw() }) } }
function draw() {
  const centre = innerHeight / 2, at = marks.map(([n, h], i) => { const r = n.getBoundingClientRect(); return [i === marks.length - 1 ? r.top + centre * .4 : r.top + r.height / 2, h] })
  let i = at.findIndex(([y]) => y > centre); if (i < 0) i = at.length
  const a = at[Math.max(0, i - 1)], b = at[Math.min(at.length - 1, i)], k = b[0] === a[0] ? 0 : Math.min(1, Math.max(0, (centre - a[0]) / (b[0] - a[0])))
  const real = a[1] + (b[1] - a[1]) * k - down, off = real < -.6 ? -.6 + (real + .6) * risen : real
  let j = light.findIndex(([h]) => h > off); if (j < 0) j = light.length
  const c = light[Math.max(0, j - 1)], d = light[Math.min(light.length - 1, j)], q = c === d ? 0 : (off - c[0]) / (d[0] - c[0])
  const trip = stage.closest('.trip'), now = c[1].map((v, n) => mix(v, d[1][n], q)), set = (n, v) => trip.style.setProperty(n, v)
  parts.forEach((p, n) => set(`--${p}`, `rgb(${now[n]})`))
  set('--on', lum(mix(now[0], now[1], .35)) > .2 ? '#08141c' : '#fff')
  const clamp = v => Math.min(1, Math.max(0, v)), high = Math.sin(clamp(-off / 7) * Math.PI / 2)
  const sunY = off < 0 ? 520 - 440 * high : 520 + off * 90, whole = clamp(scrollY / Math.max(1, trip.offsetHeight - innerHeight))
  stage.querySelector('.sun').setAttribute('transform', `translate(500 ${sunY})`)
  stage.querySelector('.moon').setAttribute('transform', `translate(${470 + 40 * clamp(off - .8)} ${470 - 330 * clamp((off - .7) / 1.6)})`)
  stage.querySelector('.moon').style.opacity = clamp((off - .7) * 3)
  stage.querySelector('.stars').style.opacity = clamp((off - .6) / .9)
  const path = stage.querySelector('.path'); path.setAttribute('transform', `translate(500 522) scale(${.55 + .6 * (1 - high)} 1)`)
  path.style.opacity = off < .3 ? .9 : clamp(1 - (off - .3) * 2) * .9 + clamp((off - 1) / 1) * .4
  stage.querySelector('.boat').setAttribute('transform', `translate(${486 - 130 * (1 - risen) + 52 * whole} ${640 + 14 * whole})`)
  set('--lit', clamp((off + .3) / .8))
  // Words over the water are hard to read, so each part appears as it reaches the sky.
  for (const n of words) { const top = n.getBoundingClientRect().top + parseFloat(getComputedStyle(n).paddingTop); n.style.opacity = clamp((innerHeight * .6 - top) / (innerHeight * .16)) }
}
