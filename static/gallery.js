const words = {
  en: {
    pinLabel: 'Enter the PIN from Digital Box', open: 'Open', wrong: 'That PIN did not match. Check the message from Digital Box.',
    view: 'View the photos', download: 'Download', dlIntro: 'Original files, in full quality. On a phone, large downloads work best over Wi-Fi.',
    all: 'Everything', picks: 'Your favourites', favs: 'Favourites',
    none: 'No favourites yet. Tap the heart on a photo to add it here. Digital Box can see your choices, so this is also how you pick photos for your album.',
    thanks: 'Thank you for letting us be there.', photo: 'Photo', film: 'Film', of: 'of', add: 'Add to favourites', save: 'Download this file',
    close: 'Close', prev: 'Previous', next: 'Next', start: 'Your download is being prepared.', fail: 'That did not save. Check your connection and try again.',
    files: n => `${n} ${n === 1 ? 'file' : 'files'}`, missing: 'This gallery does not exist. Check the link from Digital Box.',
    error: 'The photos could not be loaded. Refresh the page to try again.', untitled: 'Photos',
  },
  mk: {
    pinLabel: 'Внесете го ПИН-кодот од Digital Box', open: 'Отвори', wrong: 'ПИН-кодот не е точен. Проверете ја пораката од Digital Box.',
    view: 'Погледнете ги фотографиите', download: 'Преземи', dlIntro: 'Оригинални датотеки, во полн квалитет. На телефон, користете Wi-Fi за големи преземања.',
    all: 'Сè', picks: 'Вашите омилени', favs: 'Омилени',
    none: 'Сè уште немате омилени. Допрете го срцето на фотографија за да ја додадете тука. Digital Box ги гледа вашите избори, па така избирате и фотографии за албумот.',
    thanks: 'Ви благодариме што бевме дел од вашиот ден.', photo: 'Фотографија', film: 'Филм', of: 'од', add: 'Додај во омилени', save: 'Преземи ја датотеката',
    close: 'Затвори', prev: 'Претходна', next: 'Следна', start: 'Преземањето се подготвува.', fail: 'Не се зачува. Проверете ја врската и обидете се повторно.',
    files: n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'датотека' : 'датотеки'}`, missing: 'Оваа галерија не постои. Проверете го линкот од Digital Box.',
    error: 'Фотографиите не се вчитаа. Освежете ја страницата.', untitled: 'Фотографии',
  },
  de: {
    pinLabel: 'PIN von Digital Box eingeben', open: 'Öffnen', wrong: 'Diese PIN stimmt nicht. Prüfen Sie die Nachricht von Digital Box.',
    view: 'Fotos ansehen', download: 'Herunterladen', dlIntro: 'Originaldateien in voller Qualität. Große Downloads am Handy am besten über WLAN.',
    all: 'Alles', picks: 'Ihre Favoriten', favs: 'Favoriten',
    none: 'Noch keine Favoriten. Tippen Sie auf das Herz eines Fotos. Digital Box sieht Ihre Auswahl, so wählen Sie auch Fotos für Ihr Album.',
    thanks: 'Danke, dass wir dabei sein durften.', photo: 'Foto', film: 'Film', of: 'von', add: 'Zu Favoriten hinzufügen', save: 'Diese Datei herunterladen',
    close: 'Schließen', prev: 'Zurück', next: 'Weiter', start: 'Ihr Download wird vorbereitet.', fail: 'Nicht gespeichert. Prüfen Sie die Verbindung.',
    files: n => `${n} ${n === 1 ? 'Datei' : 'Dateien'}`, missing: 'Diese Galerie existiert nicht. Prüfen Sie den Link von Digital Box.',
    error: 'Die Fotos konnten nicht geladen werden. Laden Sie die Seite neu.', untitled: 'Fotos',
  },
}
const $ = id => document.getElementById(id)
const api = `/api/g/${demoApp.slug()}`
let g, t = words.en, lang = 'en', picks = new Set(), onlyPicks = false, shown = [], at = 0

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n }
const post = (path, data) => demoApp.fetch(api + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })
let toastTimer
function toast(text) {
  $('toast').textContent = text; $('toast').classList.add('on')
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 3500)
}

function setLang(next) {
  lang = words[next] ? next : 'en'; t = words[lang]
  document.documentElement.lang = lang; $('lang').value = lang
  for (const n of document.querySelectorAll('[data-t]')) n.textContent = t[n.dataset.t]
  for (const [id, key] of [['v-pick', 'add'], ['v-save', 'save'], ['v-close', 'close'], ['v-prev', 'prev'], ['v-next', 'next']]) $(id).setAttribute('aria-label', t[key])
}

async function load() {
  const res = await demoApp.fetch(api)
  if (!res.ok) {
    $('gate').hidden = false; $('pin-form').hidden = true
    $('gate-title').textContent = res.status === 404 ? t.missing : t.error
    return
  }
  g = await res.json()
  document.title = `${g.title} | Digital Box`
  document.body.dataset.theme = g.theme
  let saved; try { saved = localStorage.getItem('box-lang') } catch {}
  setLang(saved ?? g.lang)
  if (g.locked) { $('gate-title').textContent = g.title; $('gate').hidden = false; return }
  await openBox()
}

async function openBox() {
  picks = new Set(g.picks)
  $('title').textContent = g.title
  drawWhen()
  $('gallery').hidden = false
  draw()
  const cover = $('cover-img')
  cover.style.objectPosition = `${g.focus}% 50%`
  if (g.coverId) {
    cover.src = demoApp.media('view', g.coverId)
    await Promise.race([cover.decode().catch(() => {}), new Promise(r => setTimeout(r, 6000))])
  }
  $('gate').classList.add('away')
  document.body.classList.add('opened')
  document.body.classList.remove('closed')
  setTimeout(() => { $('gate').hidden = true; document.body.classList.add('done') }, 1400)
}
// Written out because many browsers ship without Macedonian dates and fall back to English.
const mkMonths = ['јануари', 'февруари', 'март', 'април', 'мај', 'јуни', 'јули', 'август', 'септември', 'октомври', 'ноември', 'декември']
function longDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  if (lang === 'mk') return `${d} ${mkMonths[m - 1]} ${y}`
  return new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso))
}
function drawWhen() {
  $('when').textContent = [g.date && longDate(g.date), g.place].filter(Boolean).join(', ')
}

const nameOf = s => s.name || t.untitled
function draw() {
  shown = []
  const parts = []
  for (const [n, s] of g.sections.entries()) {
    const items = onlyPicks ? s.items.filter(i => picks.has(i.id)) : s.items
    if (!items.length) continue
    const rows = el('div', { className: 'rows' }, ...items.map(shot))
    parts.push(el('section', { id: `c${n}` }, el('h2', { textContent: nameOf(s) }), rows))
  }
  if (!parts.length) parts.push(el('p', { className: 'empty', textContent: t.none }))
  $('sections').replaceChildren(...parts)
  $('chapters').replaceChildren(...(onlyPicks || g.sections.length < 2 ? [] : g.sections.map((s, n) => el('a', { href: `#c${n}`, textContent: nameOf(s) }))))
  layout(); watchChapters(); drawPicks()
}

function shot(item) {
  const index = shown.push(item) - 1
  const label = `${item.type === 'video' ? t.film : t.photo} ${index + 1}`
  const img = el('img', { loading: 'lazy', alt: '', onload: e => e.target.classList.add('in') })
  img.src = demoApp.media('thumb', item.id)
  const open = el('button', { className: 'open', ariaLabel: label, onclick: () => view(index) }, img)
  const heart = el('button', { className: 'icon heart', ariaLabel: `${t.add}: ${label}`, onclick: () => toggle(item) })
  heart.dataset.id = item.id
  heart.innerHTML = $('v-pick').innerHTML
  const box = el('div', { className: `shot${item.type === 'video' ? ' film' : ''}` }, open, heart)
  box.ratio = item.w / item.h
  return box
}

// Justified rows: every photo keeps its own shape, nothing is cropped.
function layout() {
  const small = innerWidth <= 640, gap = small ? 4 : 6
  const target = small ? 250 : Math.min(520, Math.max(320, innerHeight * .52))
  for (const rows of document.querySelectorAll('.rows')) {
    const width = rows.clientWidth
    let row = [], sum = 0
    const fit = () => (width - gap * (row.length - 1) - 1) / sum
    const place = h => {
      for (const b of row) { b.style.width = `${Math.floor(b.ratio * h * 100) / 100}px`; b.style.height = `${h}px` }
      row = []; sum = 0
    }
    for (const b of rows.children) {
      row.push(b); sum += b.ratio
      if (fit() <= target) place(fit())
    }
    if (row.length) place(fit() <= target * 1.3 ? fit() : target)
  }
}
let seen = 0
new ResizeObserver(() => { const w = document.documentElement.clientWidth; if (w !== seen) { seen = w; layout() } }).observe(document.documentElement)

let watcher
function watchChapters() {
  watcher?.disconnect()
  watcher = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) for (const a of $('chapters').children) {
      if (a.hash === `#${e.target.id}`) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current')
    }
  }, { rootMargin: '-35% 0px -60%' })
  document.querySelectorAll('section').forEach(s => watcher.observe(s))
}

function drawPicks() {
  $('only-picks').textContent = `${t.favs}${picks.size ? ` (${picks.size})` : ''}`
  $('only-picks').setAttribute('aria-pressed', onlyPicks)
  for (const h of document.querySelectorAll('.heart')) h.setAttribute('aria-pressed', picks.has(h.dataset.id))
  if (shown[at]) $('v-pick').setAttribute('aria-pressed', picks.has(shown[at].id))
}
async function toggle(item) {
  const on = !picks.has(item.id)
  on ? picks.add(item.id) : picks.delete(item.id)
  drawPicks()
  const res = await post('/picks', { id: item.id, on }).catch(() => null)
  if (!res?.ok) { on ? picks.delete(item.id) : picks.add(item.id); drawPicks(); toast(t.fail) }
}

function view(index) {
  at = index
  const item = shown[at]
  if (item.type === 'video') {
    $('stage').replaceChildren(el('video', { src: demoApp.media('play', item.id), poster: demoApp.media('view', item.id), controls: true, playsInline: true }))
  } else {
    // the grid preview shows at once, then the sharp version replaces it
    const soft = el('img', { src: demoApp.media('thumb', item.id), alt: '' }), sharp = el('img', { alt: `${t.photo} ${at + 1}` })
    sharp.onload = () => soft.remove()
    sharp.src = demoApp.media('view', item.id)
    $('stage').replaceChildren(soft, sharp)
  }
  $('v-count').textContent = `${at + 1} ${t.of} ${shown.length}`
  $('v-save').href = demoApp.media('file', item.id)
  $('v-prev').disabled = at === 0; $('v-next').disabled = at === shown.length - 1
  drawPicks()
  if (!$('viewer').open) $('viewer').showModal()
  for (const n of [at + 1, at - 1]) if (shown[n]?.type === 'photo') new Image().src = demoApp.media('view', shown[n].id)
}
const step = by => { if (shown[at + by]) view(at + by) }
$('v-prev').onclick = () => step(-1)
$('v-next').onclick = () => step(1)
$('v-close').onclick = () => $('viewer').close()
$('v-pick').onclick = () => toggle(shown[at])
$('v-save').onclick = () => toast(t.start)
$('viewer').onkeydown = e => {
  if (e.target.tagName === 'VIDEO') return
  if (e.key === 'ArrowRight') step(1)
  if (e.key === 'ArrowLeft') step(-1)
}
$('viewer').onclose = () => {
  $('stage').replaceChildren()
  if (onlyPicks) draw()
  document.querySelectorAll('.shot > .open')[at]?.focus()
}
let from = null
$('stage').onpointerdown = e => { from = e.isPrimary && e.pointerType === 'touch' ? [e.clientX, e.clientY] : null }
$('stage').onpointerup = e => {
  if (!from || visualViewport.scale > 1.05) return
  const dx = e.clientX - from[0], dy = e.clientY - from[1]
  from = null
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1)
}

function weight(items) {
  const bytes = items.reduce((n, i) => n + i.size, 0)
  return bytes ? `, ${bytes > 1e9 ? (bytes / 1e9).toFixed(1) + ' GB' : Math.ceil(bytes / 1e6) + ' MB'}` : ''
}
function showDownloads() {
  const all = g.sections.flatMap(s => s.items), liked = all.filter(i => picks.has(i.id))
  const line = (name, items, set) => el('a', { href: `${api}/zip?set=${encodeURIComponent(set)}`, onclick: () => { $('downloads').close(); toast(t.start) } },
    el('span', { textContent: name }), el('span', { textContent: t.files(items.length) + weight(items) }))
  $('dl-list').replaceChildren(
    line(t.all, all, 'all'),
    ...(liked.length ? [line(t.picks, liked, 'picks')] : []),
    ...(g.sections.length > 1 ? g.sections.map(s => line(nameOf(s), s.items, `section:${s.name}`)) : []))
  $('downloads').showModal()
}
for (const b of document.querySelectorAll('[data-open=downloads]')) b.onclick = showDownloads
$('downloads').onclick = e => { if (e.target === $('downloads')) $('downloads').close() }
$('only-picks').onclick = () => { onlyPicks = !onlyPicks; draw(); $('sections').scrollIntoView({ behavior: 'instant' }) }
$('lang').onchange = e => {
  setLang(e.target.value)
  try { localStorage.setItem('box-lang', lang) } catch {}
  drawWhen(); draw()
}
$('pin-form').onsubmit = async e => {
  e.preventDefault()
  $('pin-error').textContent = ''
  const res = await post('/open', { pin: $('pin').value.trim() }).catch(() => null)
  if (!res?.ok) {
    $('pin-error').textContent = res?.status === 401 ? t.wrong : res ? (await res.json()).error : t.fail
    $('pin').select()
    return
  }
  const fresh = await demoApp.fetch(api)
  if (!fresh.ok) { $('pin-error').textContent = t.error; return }
  g = await fresh.json()
  openBox()
}
setLang('en')
load()
