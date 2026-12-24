const words = {
  en: {
    reply: 'Reply', yours: 'Your reply', day: 'The day', directions: 'Directions', question: 'Will you be there?', by: d => `Please reply by ${d}.`, yes: 'We’ll be there', no: 'We can’t make it',
    name: 'Your name', guests: 'How many of you are coming?', note: 'Anything they should know? Allergies, a child’s chair…', send: 'Send reply', fewer: 'One fewer', more: 'One more',
    thanksYes: n => `Thank you, ${n}. See you there!`, thanksNo: n => `Thank you for letting them know, ${n}.`, calendar: 'Add to calendar', change: 'Change reply',
    closed: 'Replies are closed. Please contact the couple directly.', busy: 'A lot of replies are arriving right now. Try again in 10 minutes.', full: 'Replies are full. Please contact the couple directly.',
    needName: 'Write your name so they know who is replying.', human: 'We couldn’t check that a person is replying. Wait a moment and try again, or open the invitation in another browser.',
    privacy: 'What happens to what I write?', privacyText: d => `The couple sees your name, how many are coming and your note. The person who looks after these invitations can access them only to help or fix a problem. They are used for this wedding only and deleted after ${d}; safety copies go two weeks later. To have your reply removed sooner, ask the couple. This page uses Google for its fonts and Cloudflare to keep out spam.`, fail: 'Your reply was not sent. Check your connection and try again.',
    missing: 'This invitation does not exist. Check the link you received.', getting: 'Getting married too?', check: 'Check your date with Digital Box',
  },
  mk: {
    reply: 'Одговорете', yours: 'Вашиот одговор', day: 'Денот', directions: 'Насоки', question: 'Ќе дојдете ли?', by: d => `Ве молиме одговорете до ${d}.`, yes: 'Ќе дојдеме', no: 'Не можеме да дојдеме',
    name: 'Вашето име', guests: 'Колкумина доаѓате?', note: 'Нешто што треба да знаат? Алергии, детско столче…', send: 'Испрати одговор', fewer: 'Еден помалку', more: 'Еден повеќе',
    thanksYes: n => `Ви благодариме, ${n}. Се гледаме!`, thanksNo: n => `Ви благодариме што јавивте, ${n}.`, calendar: 'Додај во календар', change: 'Промени одговор',
    closed: 'Рокот за одговор помина. Јавете им се на младенците.', busy: 'Во моментов пристигнуваат многу одговори. Обидете се повторно за 10 минути.', full: 'Нема место за нови одговори. Јавете им се на младенците.',
    needName: 'Напишете го вашето име за да знаат кој одговара.', human: 'Не можевме да провериме дали одговара човек. Почекајте малку и обидете се повторно или отворете ја поканата во друг прелистувач.',
    privacy: 'Што се случува со она што ќе го напишам?', privacyText: d => `Младенците го гледаат вашето име, колкумина доаѓате и вашата забелешка. Лицето што се грижи за поканите може да им пристапи само за да помогне или да реши проблем. Се користат само за оваа свадба и се бришат по ${d}, а резервните копии две недели подоцна. Ако сакате одговорот да се избрише порано, кажете им на младенците. Страницата користи Google за фонтовите и Cloudflare за заштита од спам.`, fail: 'Одговорот не е испратен. Проверете ја врската и обидете се повторно.',
    missing: 'Оваа покана не постои. Проверете го линкот што го добивте.', getting: 'И вие ќе се венчавате?', check: 'Проверете го вашиот датум кај Digital Box',
  },
  de: {
    reply: 'Antworten', yours: 'Ihre Antwort', day: 'Der Tag', directions: 'Wegbeschreibung', question: 'Sind Sie dabei?', by: d => `Bitte antworten Sie bis zum ${d}.`, yes: 'Wir sind dabei', no: 'Wir können nicht kommen',
    name: 'Ihr Name', guests: 'Wie viele kommen?', note: 'Etwas, das wichtig ist? Allergien, ein Kinderstuhl…', send: 'Antwort senden', fewer: 'Einer weniger', more: 'Einer mehr',
    thanksYes: n => `Danke, ${n}. Bis bald!`, thanksNo: n => `Danke für die Nachricht, ${n}.`, calendar: 'In den Kalender', change: 'Antwort ändern',
    closed: 'Die Frist ist vorbei. Bitte melden Sie sich direkt beim Paar.', busy: 'Gerade kommen viele Antworten an. Versuchen Sie es in 10 Minuten noch einmal.', full: 'Keine weiteren Antworten möglich. Bitte melden Sie sich direkt beim Paar.',
    needName: 'Bitte schreiben Sie Ihren Namen dazu.', human: 'Wir konnten nicht prüfen, ob ein Mensch antwortet. Warten Sie kurz und versuchen Sie es noch einmal, oder öffnen Sie die Einladung in einem anderen Browser.',
    privacy: 'Was passiert mit meinen Angaben?', privacyText: d => `Das Paar sieht Ihren Namen, die Zahl der Gäste und Ihre Notiz. Wer diese Einladungen betreut, kann nur darauf zugreifen, um zu helfen oder ein Problem zu beheben. Die Angaben dienen nur dieser Hochzeit und werden nach dem ${d} gelöscht, Sicherungskopien zwei Wochen später. Soll Ihre Antwort früher gelöscht werden, sagen Sie es dem Paar. Diese Seite nutzt Google für die Schriften und Cloudflare gegen Spam.`, fail: 'Nicht gesendet. Prüfen Sie die Verbindung und versuchen Sie es noch einmal.',
    missing: 'Diese Einladung existiert nicht. Prüfen Sie den Link.', getting: 'Heiraten Sie auch?', check: 'Datum bei Digital Box prüfen',
  },
}
const $ = id => document.getElementById(id)
const slug = demoApp.invite()
const api = `/api/i/${slug}`, KEY = `box-reply-${slug}`
let inv, t = words.en, lang = 'en', guests = 1, mine = null
try { mine = JSON.parse(localStorage.getItem(KEY)) } catch {}

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n }
const mkMonths = ['јануари', 'февруари', 'март', 'април', 'мај', 'јуни', 'јули', 'август', 'септември', 'октомври', 'ноември', 'декември']
function longDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  if (lang === 'mk') return `${d} ${mkMonths[m - 1]} ${y}`
  return new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso))
}

// The sky over the lake through the day, as [hour, red, green, blue].
const hours = [[0, 13, 16, 40], [5, 40, 42, 84], [7, 244, 205, 170], [10, 176, 212, 226], [14, 138, 190, 214], [17, 196, 214, 208], [18.5, 246, 196, 122], [20, 226, 122, 78], [21, 104, 56, 92], [22.5, 26, 26, 62], [24, 13, 16, 40]]
function sky(time) {
  if (!time) return [232, 225, 214]
  const [h, m] = time.split(':').map(Number), at = h + m / 60
  const i = Math.max(1, hours.findIndex(x => x[0] >= at)), a = hours[i - 1], b = hours[i], k = (at - a[0]) / (b[0] - a[0])
  return [1, 2, 3].map(c => Math.round(a[c] + (b[c] - a[c]) * k))
}
const light = rgb => rgb.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0)

// A template redraws the top of the page and the day. The reply form below stays the same for all of them.
const LOOKS = ['lake', 'film', 'stitch', 'seal', 'pearls', 'peony', 'shadow', 'sparks']
const mapLink = place => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`
let look = null
// A guest who has replied comes back for the time or the place, so the opening is not played again.
const quick = false
const kit = {
  quick,  $, el, longDate, photos: [], get inv() { return inv }, get t() { return t }, get lang() { return lang },
  calm: matchMedia('(prefers-reduced-motion: reduce)').matches,
  names: () => { const m = inv.names.match(/^(.+?)\s+(и|&|\+|and|und)\s+(.+)$/i); return m ? [m[1], m[2], m[3]] : [inv.names] },
  place: e => e.place ? [el('p', { textContent: e.place }), el('a', { href: mapLink(e.place), target: '_blank', rel: 'noopener', textContent: t.directions })] : [],
}

function drawDay() {
  $('day').hidden = !inv.events.length
  if (look) return look.day(kit)
  const colours = inv.events.map(e => sky(e.time))
  $('events').replaceChildren(...inv.events.map((e, i) => {
    const li = el('li', {}, el('time', { textContent: e.time }), el('div', {}, el('h3', { textContent: e.title }), ...kit.place(e)))
    li.style.setProperty('--sky', `rgb(${colours[i]})`)
    li.style.setProperty('--next', `rgb(${colours[i + 1] ?? colours[i]})`)
    li.style.setProperty('--on', light(colours[i]) > .18 ? '#000' : '#fff')
    return li
  }))
}
function drawReply() {
  const done = !!mine
  $('form').hidden = done || inv.closed; $('done').hidden = !done
  $('privacy').hidden = !inv.deletedAfter || (inv.closed && !done)
  if (inv.deletedAfter) $('privacy-text').textContent = t.privacyText(longDate(inv.deletedAfter))
  $('reply-by').textContent = inv.closed ? (done ? '' : t.closed) : inv.replyBy && !done ? t.by(longDate(inv.replyBy)) : ''
  $('change').hidden = inv.closed
  $('to-reply').textContent = done ? t.yours : t.reply; $('to-reply').hidden = inv.closed && !done
  $('calendar').hidden = !inv.date || !mine?.coming
  if (done) $('done-text').textContent = (mine.coming ? t.thanksYes : t.thanksNo)(mine.name)
  look?.replied?.(kit, mine)
}
function drawGuests() {
  $('guests').textContent = guests
  $('less').disabled = guests <= 1; $('more').disabled = guests >= 10
  $('guests-row').hidden = $('form').coming.value !== 'yes'
}
function setLang(next) {
  lang = words[next] ? next : 'en'; t = words[lang]
  document.documentElement.lang = lang; $('lang').value = lang
  for (const n of document.querySelectorAll('[data-t]')) n.textContent = t[n.dataset.t]
  $('less').ariaLabel = t.fewer; $('more').ariaLabel = t.more
  $('when').textContent = [inv.date && longDate(inv.date), inv.place].filter(Boolean).join(', ')
  drawDay(); drawReply(); drawGuests()
}

// Cloudflare's check that a person is replying. It stays out of sight unless it needs a tap.
let check = null, token = '', arrived = () => {}
function loadCheck() {
  if (!inv.botKey) return
  const script = el('script', { src: 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit', async: true })
  script.onload = () => {
    check = turnstile.render('#human', {
      sitekey: inv.botKey, language: lang, theme: 'light', appearance: 'interaction-only',
      callback: v => { token = v; arrived() }, 'expired-callback': () => { token = '' }, 'error-callback': () => { token = ''; return true },
    })
  }
  document.head.append(script)
}
const botToken = () => token || !inv.botKey ? token : new Promise(ok => { arrived = () => ok(token); setTimeout(() => ok(''), 8000) })

async function load() {
  const res = await demoApp.fetch(api).catch(() => null)
  if (!res?.ok) { $('missing').textContent = `${words.mk.missing} ${words.en.missing}`; $('missing').hidden = false; return }
  inv = await res.json()
  document.title = inv.names
  $('names').textContent = inv.names
  $('message').textContent = inv.message
  const photoUrl = inv.photo && (demoApp.invitePhoto(slug))
  if (LOOKS.includes(inv.look)) {
    kit.photos = inv.photos?.length ? inv.photos : photoUrl ? [photoUrl] : []
    const sheet = href => new Promise((r, no) => document.head.append(el('link', { rel: 'stylesheet', href, onload: r, onerror: no })))
    // If a template's files do not arrive, the guest still gets the standard invitation.
    try {
      const [module] = await Promise.all([import(`./look-${inv.look}.js`), sheet(new URL(`./look-${inv.look}.css`, import.meta.url))])
      kit.fonts = sheet(module.default.fonts).catch(() => {}) // never waited for here, so a slow font cannot hold up the invitation
      await module.default.mount(kit)
      look = module.default
      document.body.dataset.look = inv.look
    } catch (e) { console.error(e) }
  }
  let saved; try { saved = localStorage.getItem('dbx-pokana-2-lang') } catch {}
  setLang(saved ?? inv.lang)
  $('invite').hidden = false
  if (photoUrl && !look) {
    const photo = $('photo')
    photo.src = photoUrl
    photo.hidden = false
    await Promise.race([photo.decode().catch(() => { photo.hidden = true }), new Promise(r => setTimeout(r, 6000))])
  }
  loadCheck()
  // Long enough to see the logo, even when everything loads at once.
  if (look && !kit.calm && !quick) await new Promise(r => setTimeout(r, 900 - performance.now()))
  document.body.classList.add('opened'); document.body.classList.remove('closed')
  setTimeout(() => document.body.classList.add('done'), 1600)
  // The template's own opening starts once the box is mostly out of the way.
  if (look) setTimeout(() => look.open(kit), kit.calm || quick ? 0 : 1000)
}

$('to-reply').onclick = () => $('reply').scrollIntoView()
$('lang').onchange = e => { setLang(e.target.value); try { localStorage.setItem('dbx-pokana-2-lang', lang) } catch {} }
$('form').onchange = drawGuests
$('less').onclick = () => { guests--; drawGuests() }
$('more').onclick = () => { guests++; drawGuests() }
$('form').onsubmit = async e => {
  e.preventDefault()
  $('error').textContent = ''; $('send').disabled = true
  const reply = { id: $('form').dataset.id, name: $('name').value.trim(), coming: $('form').coming.value === 'yes', guests, note: $('note').value.trim() }
  const res = await demoApp.fetch(`${api}/reply`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...reply, website: $('website').value, ...(inv.botKey && { bot: await botToken() }) }) }).catch(() => null)
  const out = await res?.json().catch(() => null)
  $('send').disabled = false
  if (check !== null) { token = ''; turnstile.reset(check) } // each check is good for one reply
  if (!res?.ok || !out) { $('error').textContent = (out?.error === 'name' ? t.needName : t[out?.error]) ?? t.fail; return }
  mine = { ...reply, id: out.id }
  try { localStorage.setItem(KEY, JSON.stringify(mine)) } catch {}
  drawReply(); $('done').focus({ preventScroll: true }); $('reply').scrollIntoView()
}
$('change').onclick = () => {
  const f = $('form')
  f.dataset.id = mine.id; f.coming.value = mine.coming ? 'yes' : 'no'
  $('name').value = mine.name; $('note').value = mine.note; guests = mine.guests || 1
  mine = null; drawReply(); drawGuests(); $('name').focus()
}
// A calendar file with local time, so a guest abroad still sees the time in Ohrid.
$('calendar').onclick = () => {
  const day = inv.date.replaceAll('-', ''), first = inv.events.find(e => e.time), esc = s => s.replace(/[\\,;]/g, c => `\\${c}`)
  const next = new Date(Date.parse(inv.date) + 864e5).toISOString().slice(0, 10).replaceAll('-', '')
  const when = first ? [`DTSTART:${day}T${first.time.replace(':', '')}00`, `DTEND:${day}T235900`] : [`DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${next}`]
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Digital Box//Invite//EN', 'BEGIN:VEVENT', `UID:${slug}@digitalbox.mk`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, ...when, `SUMMARY:${esc(inv.names)}`, `LOCATION:${esc(first?.place || inv.place)}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n')
  const a = el('a', { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: 'wedding.ics' })
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
}
load()
