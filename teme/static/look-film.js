// Film: the couple's photos as a photographer's contact sheet. One frame gets circled and becomes the cover.
const holes = '<i class="holes" aria-hidden="true"></i>'
const ring = '<svg class="ring" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M58 13C112-2 190 10 194 46c4 40-66 50-112 47C38 91 4 76 7 47 10 18 60 6 128 12"/></svg>'
let hero, frames, chosen
const nth = (list, i) => list[i % list.length]

export default {
  fonts: 'https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Roboto+Condensed:wght@400;500;600&display=swap',
  mount({ $, el, photos }) {
    const cover = document.querySelector('.cover'), used = new Set([photos[0]])
    const [cols, rows, pick] = innerWidth > innerHeight ? [5, 2, 4] : [3, 4, 5]
    // A sheet of ten or twelve frames. With fewer photos they repeat, the way a photographer takes a few of each.
    const sheet = el('div', { className: 'sheet-film', ariaHidden: 'true' })
    for (let c = 0; c < cols; c++) {
      const strip = el('div', { className: 'strip', innerHTML: holes })
      for (let r = 0; r < rows; r++) {
        const n = c * rows + r, main = n === pick, f = el('div', { className: 'frame' })
        const src = main ? photos[0] : photos.length > 1 ? nth(photos.slice(1), n) : photos[0]
        if (src) f.append(el('img', { src, alt: '' }))
        if (!main && used.has(src)) f.classList.add('again')
        used.add(src)
        f.append(el('small', { textContent: `${n + 1}` }))
        if (main) { f.insertAdjacentHTML('beforeend', ring); chosen = f }
        strip.append(f)
      }
      sheet.append(strip)
    }
    hero = $('photo'); if (photos[0]) hero.src = photos[0]
    sheet.style.setProperty('--cols', cols); sheet.style.setProperty('--rows', rows)
    cover.prepend(sheet)
    frames = el('div', { id: 'reel', tabIndex: 0, role: 'group' })
    $('message').after(frames)
    for (const s of document.querySelectorAll('.choice span')) s.insertAdjacentHTML('afterend', ring)
    // Only the main photo is worth waiting for. The rest of the sheet fills in as it arrives.
    const first = chosen.querySelector('img')
    return first && Promise.race([first.decode().catch(() => {}), new Promise(r => setTimeout(r, 2500))])
  },
  day({ $, el, inv, names, place, photos, lang }) {
    const [a, and, b] = names()
    $('names').replaceChildren(el('span', { textContent: a }), ...(b ? [' ', el('span', { textContent: `${and} ${b}` })] : []))
    $('names').style.setProperty('--long', Math.max(5, a.length, b ? `${and} ${b}`.length : 0))
    const rest = photos.slice(1)
    frames.hidden = !rest.length
    frames.ariaLabel = { mk: 'Фотографии', de: 'Fotos' }[lang] ?? 'Photos'
    const reel = el('div', { className: 'reel' })
    rest.forEach((src, i) => reel.append(el('div', { className: 'shot' }, el('img', { src, alt: '', loading: 'lazy' }), el('small', { textContent: `${i + 2}`, ariaHidden: 'true' }), el('small', { textContent: inv.names, ariaHidden: 'true' }))))
    frames.replaceChildren(reel)
    $('events').replaceChildren(...inv.events.map((e, i) => {
      const strip = el('div', { className: 'strip', innerHTML: holes, ariaHidden: 'true' }), f = el('div', { className: 'frame' })
      if (photos.length) f.append(el('img', { src: nth([...photos].reverse(), i), alt: '', loading: 'lazy' }))
      strip.append(f)
      return el('li', {}, strip, el('div', {}, el('time', { textContent: e.time }), el('h3', { textContent: e.title }), ...place(e)))
    }))
  },
  // Circle the frame, then let it grow into the cover.
  async open({ calm, quick, photos }) {
    const cover = document.querySelector('.cover'), end = () => { hero.hidden = false; cover.classList.add('picked') }
    if (calm || quick || !photos.length || !hero.animate) return end()
    await new Promise(r => setTimeout(r, 300))
    chosen.classList.add('circled')
    await new Promise(r => setTimeout(r, 1150))
    const box = cover.getBoundingClientRect(), f = chosen.querySelector('img').getBoundingClientRect(), s = Math.max(f.width / box.width, f.height / box.height)
    const w = f.width / s, h = f.height / s, x = (box.width - w) / 2, y = (box.height - h) / 2
    hero.hidden = false
    const grow = hero.animate([
      { transform: `translate(${f.left - box.left - x * s}px, ${f.top - box.top - y * s}px) scale(${s})`, clipPath: `inset(${y}px ${x}px)` },
      { transform: 'none', clipPath: 'inset(0)' },
    ], { duration: 1100, easing: 'cubic-bezier(.7, 0, .15, 1)' })
    // The names never wait longer than this, even if the browser pauses the animation.
    Promise.race([grow.finished, new Promise(r => setTimeout(r, 1600))]).then(end, end)
  },
}
