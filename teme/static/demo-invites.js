globalThis.demoInvites = (() => {
// The rules for wedding invitations. The server and the browser demo both use this file.
class InviteError extends Error { constructor(status, code) { super(code); this.status = status } }

const line = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
const day = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? v : ''
const clock = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : ''
const newKey = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('')

// Up to two addresses, entered by the studio. Only these can sign in to the couple's page.
function cleanEmails(list) {
  const emails = [...new Set((Array.isArray(list) ? list : []).map(e => String(e ?? '').trim().toLowerCase()).filter(Boolean))]
  if (!emails.length || emails.length > 2 || !emails.every(e => e.length <= 120 && /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;".]+$/.test(e))) throw new InviteError(400, 'email')
  return emails
}

// The studio chooses the template. It is kept apart from editInvite, so nothing the couple saves can change it.
const looks = ['lake', 'film', 'stitch', 'seal', 'pearls', 'peony', 'shadow', 'sparks']
const lookFiles = ['shared', ...looks].flatMap(l => [`look-${l}.js`, `look-${l}.css`])
const lookPictures = ['standard', ...looks].map(l => `look-${l}.jpg`)
function setLook(inv, look) {
  if (look && !looks.includes(look)) throw new InviteError(400, 'look')
  if (look) inv.look = look; else delete inv.look
  return inv
}

function editInvite(inv, input) {
  const names = line(input.names, 80)
  if (!names) throw new InviteError(400, 'names')
  return Object.assign(inv, {
    names, date: day(input.date), replyBy: day(input.replyBy), place: line(input.place, 80),
    lang: ['en', 'mk', 'de'].includes(input.lang) ? input.lang : 'mk',
    message: String(input.message ?? '').trim().slice(0, 400),
    events: (Array.isArray(input.events) ? input.events : []).slice(0, 6)
      .map(e => ({ time: clock(e?.time), title: line(e?.title, 60), place: line(e?.place, 120) })).filter(e => e.title)
      .sort((a, b) => (a.time || '99').localeCompare(b.time || '99')),
  })
}

// What guests may see: never the replies, the guest list or the couple's email.
const guestView = ({ slug, names, date, replyBy, place, lang, message, events, photo, look, photos }, now = Date.now()) =>
  ({ slug, names, date, replyBy, place, lang, message, events, photo, ...(look && { look, photos }), closed: isClosed(replyBy, now) })
// With a guest list, a reply that matches nobody on it waits for the couple and is not counted.
// Without one, every reply counts.
const isWaiting = (inv, r) => inv.families.length > 0 && !r.family
function coupleView(inv) {
  const known = inv.families.map(f => ({ ...f, words: nameWords(f.name), replied: inv.replies.some(r => r.family === f.id) }))
  const counted = inv.replies.filter(r => !isWaiting(inv, r))
  return {
    ...guestView(inv), coming: counted.reduce((n, r) => n + r.guests, 0), waiting: inv.replies.length - counted.length,
    families: known.map(({ words, ...f }) => f),
    replies: inv.replies.map(r => isWaiting(inv, r) ? { ...r, waiting: true, suggest: closest(known, r.name) } : r),
  }
}
const isClosed = (replyBy, now) => !!replyBy && now > Date.parse(`${replyBy}T23:59:59Z`)

const cyr = { а:'a',б:'b',в:'v',г:'g',д:'d',ѓ:'gj',е:'e',ж:'zh',з:'z',ѕ:'dz',и:'i',ј:'j',к:'k',л:'l',љ:'lj',м:'m',н:'n',њ:'nj',о:'o',п:'p',р:'r',с:'s',т:'t',ќ:'kj',у:'u',ф:'f',х:'h',ц:'c',ч:'ch',џ:'dj',ш:'sh' }
const toLatin = text => [...text.normalize('NFC').toLowerCase()].map(c => cyr[c] ?? c).join('').normalize('NFD').replace(/[\u0300-\u036f]/g, '')

// So that "Семејство Ристови", "Ristovi" and "The Ristovi family" are the same name, and Ќ, Ḱ and Kj are the same letter.
const extra = new Set(['the', 'family', 'fam', 'familie', 'familija', 'semejstvo', 'and', 'und', 'i'])
const letters = [[/dzh|dz|dj/g, 'z'], [/zh/g, 'z'], [/sh/g, 's'], [/ch/g, 'c'], [/([gkln])j/g, '$1'], [/y/g, 'j'], [/x/g, 'ks'], [/w/g, 'v']]
function nameWords(name) {
  const all = toLatin(name).split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  const kept = all.filter(w => !extra.has(w))
  return [...new Set((kept.length ? kept : all).map(w => letters.reduce((s, [from, to]) => s.replace(from, to), w)))].sort()
}
const sameName = (a, b) => { const x = nameWords(a).join(' '); return !!x && x === nameWords(b).join(' ') }

// Only a suggestion for the couple, never decided for them: one letter wrong, or endings such as Ristov, Ristova and Ristovi.
function alike(a, b) {
  if (a === b) return true
  if (Math.min(a.length, b.length) < 4) return false
  let i = 0; while (i < a.length && a[i] === b[i]) i++
  if (i >= 4 && i >= Math.min(a.length, b.length) - 1) return true
  const rest = (s, n) => s.slice(i + n)
  return rest(a, 1) === rest(b, 1) || rest(a, 1) === rest(b, 0) || rest(a, 0) === rest(b, 1)
}
function closest(known, name) {
  const words = nameWords(name)
  let best = null, top = 0
  for (const f of known) {
    const hits = words.filter(w => f.words.some(x => alike(w, x))).length
    const score = hits / Math.max(words.length, f.words.length) - (f.replied ? .01 : 0)
    if (hits && score > top) { top = score; best = f.id }
  }
  return best
}
// A second reply for a family that already answered is not matched, so nobody can quietly overwrite or double a reply.
const familyFor = (inv, name, own) => inv.families.find(f => sameName(f.name, name) && !inv.replies.some(r => r.family === f.id && r.id !== own))?.id ?? null

// Rows from Excel have tabs between the cells. The name is everything before the first number, and later columns are ignored.
// The first row is a heading when it has a word where the second row has a number.
function fromTable(rows) {
  const cells = rows.map(r => r.split('\t').map(c => c.trim())), number = c => /^\d+([.)]|[.,]0+)?$/.test(c ?? '')
  const heading = cells.length > 1 && cells[0].length > 1 && cells[0].some((c, i) => c && !number(c) && number(cells[1][i]))
  return rows.map((row, i) => {
    if (i === 0 && heading) return ''
    if (cells[i].length < 2) return row
    const from = cells[i].findIndex(c => c && !number(c))
    if (from < 0) return ''
    const rest = cells[i].slice(from), at = rest.findIndex(c => /\d/.test(c) && !/\p{L}/u.test(c))
    const count = at < 0 ? '' : rest[at].replace(/[.,]0+$/, '')
    return `${rest.slice(0, at < 0 ? undefined : at).join(' ')}${/^\d{1,2}$/.test(count) ? `, ${count}` : ''}`
  })
}
// One family per line, such as "Ristovi, 4". Also takes columns pasted from Excel and numbered lists.
function addFamilies(inv, text) {
  for (const row of fromTable(String(text ?? '').split(/\r?\n/).filter(r => r.trim()))) {
    const [, words, count] = row.replace(/^\s*(?:\d+[.)]|[-•*])\s+/, '').match(/^(.*?)(?:[\s,;:(–-]+(\d{1,2})\s*\)?)?[\s,;]*$/)
    const name = line(words, 80), guests = Number(count) || null
    if (!nameWords(name).length) continue
    const old = inv.families.find(f => sameName(f.name, name))
    if (old) { if (guests) old.guests = guests; continue }
    if (inv.families.length >= 400) throw new InviteError(400, 'long')
    inv.families.push({ id: newKey(), name, guests })
  }
  for (const r of inv.replies) r.family ??= familyFor(inv, r.name, r.id)
}
// The couple decides about a waiting reply: it belongs to a family on the list, and replaces their earlier reply, or it is someone new.
function accept(inv, id, family) {
  const r = inv.replies.find(r => r.id === id)
  if (!r || r.family) throw new InviteError(404, 'missing')
  if (family) {
    if (!inv.families.some(f => f.id === family)) throw new InviteError(404, 'missing')
    inv.replies = inv.replies.filter(o => o.family !== family)
    r.family = family
  } else {
    const f = { id: newKey(), name: r.name, guests: r.guests || null }
    inv.families.push(f); r.family = f.id
  }
}
// Everything the couple can do except the photo. Returns false for an unknown action.
function coupleAction(inv, action, input) {
  if (action === 'couple') editInvite(inv, input)
  else if (action === 'couple/guests') addFamilies(inv, input.text)
  else if (action === 'couple/accept') accept(inv, input.id, input.family)
  else if (action === 'couple/remove') inv.replies = inv.replies.filter(r => r.id !== input.id)
  else if (action === 'couple/clear') inv.replies = inv.replies.filter(r => !isWaiting(inv, r))
  else if (action === 'couple/unlist') {
    inv.families = inv.families.filter(f => f.id !== input.id)
    for (const r of inv.replies) if (r.family === input.id) r.family = null
  } else return false
  return true
}

// Spam protection, in order: a hidden field only bots fill in, a cap on new replies per 10 minutes, and a cap per wedding.
// The limits are per invitation, not per visitor, because all guests share one address behind a proxy.
// Replies that match the guest list skip the limits, so a flood of made-up names cannot lock out invited guests.
const limits = { burst: 80, minutes: 10, total: 600 }
function addReply(inv, input, now = Date.now()) {
  if (input.website) return { id: newKey() } // looks like success to a bot, and nothing is saved
  if (isClosed(inv.replyBy, now)) throw new InviteError(403, 'closed')
  const name = line(input.name, 80)
  if (name.length < 2) throw new InviteError(400, 'name')
  const coming = input.coming === true
  const values = { name, coming, guests: coming ? Math.min(10, Math.max(1, Math.round(Number(input.guests)) || 1)) : 0, note: line(input.note, 300), at: now }
  const mine = input.id && inv.replies.find(r => r.id === input.id)
  if (mine) {
    if (!sameName(mine.name, name)) mine.family = familyFor(inv, name, mine.id)
    return Object.assign(mine, values)
  }
  const family = familyFor(inv, name)
  if (!family) {
    const others = inv.replies.filter(r => !r.family)
    if (others.length >= limits.total) throw new InviteError(429, 'full')
    if (others.filter(r => now - r.at < limits.minutes * 60_000).length >= limits.burst) throw new InviteError(429, 'busy')
  }
  const reply = { id: newKey(), ...values, family }
  inv.replies.push(reply)
  return reply
}

const demoInvite = {
  slug: 'ana-marko-2027', emails: ['ana@example.com'], names: 'Ana & Marko', date: '2027-06-19', replyBy: '2027-05-20', place: 'Ohrid', lang: 'en', photo: 'sample',
  message: 'We are getting married by the lake, and we would love to have you with us.',
  events: [
    { time: '16:00', title: 'Church ceremony', place: 'St. Sophia, Ohrid' },
    { time: '18:30', title: 'Drinks at sunset', place: 'By the lake, Ohrid' },
    { time: '20:30', title: 'Dinner and dancing', place: 'Restaurant by the lake, Ohrid' },
  ],
  families: [
    { id: 'f1', name: 'Elena and Petar', guests: 2 }, { id: 'f2', name: 'Ristov family', guests: 4 }, { id: 'f3', name: 'Jana', guests: 1 },
    { id: 'f4', name: 'Stefan and Ivana', guests: 2 }, { id: 'f5', name: 'Nikolovski family', guests: 5 }, { id: 'f6', name: 'Aunt Vera', guests: 1 },
  ],
  replies: [
    { id: 's1', name: 'Elena and Petar', coming: true, guests: 2, note: '', at: 0, family: 'f1' },
    { id: 's2', name: 'The Ristov family', coming: true, guests: 4, note: 'One child’s menu, please', at: 0, family: 'f2' },
    { id: 's3', name: 'Jana', coming: false, guests: 0, note: 'We’ll be abroad. Congratulations!', at: 0, family: 'f3' },
    { id: 's4', name: 'Stefan', coming: true, guests: 2, note: 'Ivana and I can’t wait!', at: 0, family: null },
    { id: 's5', name: 'Win a free phone', coming: true, guests: 10, note: '', at: 0, family: null },
  ],
}
// Invitations saved before the guest list existed.
function upgrade(inv) {
  const sample = inv.slug === demoInvite.slug ? demoInvite : { emails: [], families: [], replies: [] }
  delete inv.key
  inv.emails ??= [...sample.emails]
  if (!inv.families) {
    inv.families = structuredClone(sample.families)
    inv.replies.push(...structuredClone(sample.replies.filter(r => !r.family)))
    addFamilies(inv, '')
  }
  return inv
}

return { InviteError, newKey, cleanEmails, looks, lookFiles, lookPictures, setLook, editInvite, guestView, coupleView, toLatin, nameWords, addFamilies, coupleAction, limits, addReply, demoInvite, upgrade }
})()
demoInvites.samples = [
 {
  "slug": "tema-ezero",
  "emails": [
   "ana@example.com"
  ],
  "names": "Ана и Марко",
  "date": "2027-06-19",
  "replyBy": "2027-05-20",
  "place": "Охрид",
  "lang": "mk",
  "photo": "",
  "message": "Се венчаваме покрај езерото и би сакале да бидете со нас.",
  "events": [
   {
    "time": "16:00",
    "title": "Венчавка во црква",
    "place": "Света Софија, Охрид"
   },
   {
    "time": "18:30",
    "title": "Пијалак на зајдисонце",
    "place": "Покрај езерото, Охрид"
   },
   {
    "time": "20:30",
    "title": "Вечера и веселба",
    "place": "Ресторан покрај езерото, Охрид"
   }
  ],
  "families": [
   {
    "id": "f1",
    "name": "Елена и Петар",
    "guests": 2
   },
   {
    "id": "f2",
    "name": "Семејство Ристови",
    "guests": 4
   },
   {
    "id": "f3",
    "name": "Јана",
    "guests": 1
   },
   {
    "id": "f4",
    "name": "Стефан и Ивана",
    "guests": 2
   },
   {
    "id": "f5",
    "name": "Семејство Николовски",
    "guests": 5
   },
   {
    "id": "f6",
    "name": "Тетка Вера",
    "guests": 1
   }
  ],
  "replies": [
   {
    "id": "s1",
    "name": "Елена и Петар",
    "coming": true,
    "guests": 2,
    "note": "",
    "at": 0,
    "family": "f1"
   },
   {
    "id": "s2",
    "name": "Семејство Ристови",
    "coming": true,
    "guests": 4,
    "note": "Едно детско мени, ве молиме",
    "at": 0,
    "family": "f2"
   },
   {
    "id": "s3",
    "name": "Јана",
    "coming": false,
    "guests": 0,
    "note": "Ќе бидеме во странство. Честитки!",
    "at": 0,
    "family": "f3"
   },
   {
    "id": "s4",
    "name": "Стефан",
    "coming": true,
    "guests": 2,
    "note": "Ивана и јас едвај чекаме!",
    "at": 0,
    "family": null
   },
   {
    "id": "s5",
    "name": "Освојте телефон",
    "coming": true,
    "guests": 10,
    "note": "",
    "at": 0,
    "family": null
   }
  ],
  "look": "lake"
 },
 {
  "slug": "tema-film",
  "emails": [
   "ana@example.com"
  ],
  "names": "Ана и Марко",
  "date": "2027-06-19",
  "replyBy": "2027-05-20",
  "place": "Охрид",
  "lang": "mk",
  "photo": "sample",
  "message": "Се венчаваме покрај езерото и би сакале да бидете со нас.",
  "events": [
   {
    "time": "16:00",
    "title": "Венчавка во црква",
    "place": "Света Софија, Охрид"
   },
   {
    "time": "18:30",
    "title": "Пијалак на зајдисонце",
    "place": "Покрај езерото, Охрид"
   },
   {
    "time": "20:30",
    "title": "Вечера и веселба",
    "place": "Ресторан покрај езерото, Охрид"
   }
  ],
  "families": [
   {
    "id": "f1",
    "name": "Елена и Петар",
    "guests": 2
   },
   {
    "id": "f2",
    "name": "Семејство Ристови",
    "guests": 4
   },
   {
    "id": "f3",
    "name": "Јана",
    "guests": 1
   },
   {
    "id": "f4",
    "name": "Стефан и Ивана",
    "guests": 2
   },
   {
    "id": "f5",
    "name": "Семејство Николовски",
    "guests": 5
   },
   {
    "id": "f6",
    "name": "Тетка Вера",
    "guests": 1
   }
  ],
  "replies": [
   {
    "id": "s1",
    "name": "Елена и Петар",
    "coming": true,
    "guests": 2,
    "note": "",
    "at": 0,
    "family": "f1"
   },
   {
    "id": "s2",
    "name": "Семејство Ристови",
    "coming": true,
    "guests": 4,
    "note": "Едно детско мени, ве молиме",
    "at": 0,
    "family": "f2"
   },
   {
    "id": "s3",
    "name": "Јана",
    "coming": false,
    "guests": 0,
    "note": "Ќе бидеме во странство. Честитки!",
    "at": 0,
    "family": "f3"
   },
   {
    "id": "s4",
    "name": "Стефан",
    "coming": true,
    "guests": 2,
    "note": "Ивана и јас едвај чекаме!",
    "at": 0,
    "family": null
   },
   {
    "id": "s5",
    "name": "Освојте телефон",
    "coming": true,
    "guests": 10,
    "note": "",
    "at": 0,
    "family": null
   }
  ],
  "look": "film",
  "photos": [
   "static/shots/sail-tall.jpg",
   "static/shots/doors.jpg",
   "static/shots/kiss.jpg",
   "static/shots/cliff.jpg",
   "static/shots/stairs.jpg",
   "static/shots/rings.jpg",
   "static/shots/sky.jpg",
   "static/shots/terrace.jpg"
  ]
 },
 {
  "slug": "tema-vez",
  "emails": [
   "ana@example.com"
  ],
  "names": "Ана и Марко",
  "date": "2027-06-19",
  "replyBy": "2027-05-20",
  "place": "Охрид",
  "lang": "mk",
  "photo": "",
  "message": "Се венчаваме покрај езерото и би сакале да бидете со нас.",
  "events": [
   {
    "time": "16:00",
    "title": "Венчавка во црква",
    "place": "Света Софија, Охрид"
   },
   {
    "time": "18:30",
    "title": "Пијалак на зајдисонце",
    "place": "Покрај езерото, Охрид"
   },
   {
    "time": "20:30",
    "title": "Вечера и веселба",
    "place": "Ресторан покрај езерото, Охрид"
   }
  ],
  "families": [
   {
    "id": "f1",
    "name": "Елена и Петар",
    "guests": 2
   },
   {
    "id": "f2",
    "name": "Семејство Ристови",
    "guests": 4
   },
   {
    "id": "f3",
    "name": "Јана",
    "guests": 1
   },
   {
    "id": "f4",
    "name": "Стефан и Ивана",
    "guests": 2
   },
   {
    "id": "f5",
    "name": "Семејство Николовски",
    "guests": 5
   },
   {
    "id": "f6",
    "name": "Тетка Вера",
    "guests": 1
   }
  ],
  "replies": [
   {
    "id": "s1",
    "name": "Елена и Петар",
    "coming": true,
    "guests": 2,
    "note": "",
    "at": 0,
    "family": "f1"
   },
   {
    "id": "s2",
    "name": "Семејство Ристови",
    "coming": true,
    "guests": 4,
    "note": "Едно детско мени, ве молиме",
    "at": 0,
    "family": "f2"
   },
   {
    "id": "s3",
    "name": "Јана",
    "coming": false,
    "guests": 0,
    "note": "Ќе бидеме во странство. Честитки!",
    "at": 0,
    "family": "f3"
   },
   {
    "id": "s4",
    "name": "Стефан",
    "coming": true,
    "guests": 2,
    "note": "Ивана и јас едвај чекаме!",
    "at": 0,
    "family": null
   },
   {
    "id": "s5",
    "name": "Освојте телефон",
    "coming": true,
    "guests": 10,
    "note": "",
    "at": 0,
    "family": null
   }
  ],
  "look": "stitch"
 },
 {
  "slug": "tema-pecat",
  "emails": [
   "ana@example.com"
  ],
  "names": "Ана и Марко",
  "date": "2027-06-19",
  "replyBy": "2027-05-20",
  "place": "Охрид",
  "lang": "mk",
  "photo": "",
  "message": "Се венчаваме покрај езерото и би сакале да бидете со нас.",
  "events": [
   {
    "time": "16:00",
    "title": "Венчавка во црква",
    "place": "Света Софија, Охрид"
   },
   {
    "time": "18:30",
    "title": "Пијалак на зајдисонце",
    "place": "Покрај езерото, Охрид"
   },
   {
    "time": "20:30",
    "title": "Вечера и веселба",
    "place": "Ресторан покрај езерото, Охрид"
   }
  ],
  "families": [
   {
    "id": "f1",
    "name": "Елена и Петар",
    "guests": 2
   },
   {
    "id": "f2",
    "name": "Семејство Ристови",
    "guests": 4
   },
   {
    "id": "f3",
    "name": "Јана",
    "guests": 1
   },
   {
    "id": "f4",
    "name": "Стефан и Ивана",
    "guests": 2
   },
   {
    "id": "f5",
    "name": "Семејство Николовски",
    "guests": 5
   },
   {
    "id": "f6",
    "name": "Тетка Вера",
    "guests": 1
   }
  ],
  "replies": [
   {
    "id": "s1",
    "name": "Елена и Петар",
    "coming": true,
    "guests": 2,
    "note": "",
    "at": 0,
    "family": "f1"
   },
   {
    "id": "s2",
    "name": "Семејство Ристови",
    "coming": true,
    "guests": 4,
    "note": "Едно детско мени, ве молиме",
    "at": 0,
    "family": "f2"
   },
   {
    "id": "s3",
    "name": "Јана",
    "coming": false,
    "guests": 0,
    "note": "Ќе бидеме во странство. Честитки!",
    "at": 0,
    "family": "f3"
   },
   {
    "id": "s4",
    "name": "Стефан",
    "coming": true,
    "guests": 2,
    "note": "Ивана и јас едвај чекаме!",
    "at": 0,
    "family": null
   },
   {
    "id": "s5",
    "name": "Освојте телефон",
    "coming": true,
    "guests": 10,
    "note": "",
    "at": 0,
    "family": null
   }
  ],
  "look": "seal"
 },
 {
  "slug": "tema-biseri",
  "emails": [
   "ana@example.com"
  ],
  "names": "Ана и Марко",
  "date": "2027-06-19",
  "replyBy": "2027-05-20",
  "place": "Охрид",
  "lang": "mk",
  "photo": "",
  "message": "Се венчаваме покрај езерото и би сакале да бидете со нас.",
  "events": [
   {
    "time": "16:00",
    "title": "Венчавка во црква",
    "place": "Света Софија, Охрид"
   },
   {
    "time": "18:30",
    "title": "Пијалак на зајдисонце",
    "place": "Покрај езерото, Охрид"
   },
   {
    "time": "20:30",
    "title": "Вечера и веселба",
    "place": "Ресторан покрај езерото, Охрид"
   }
  ],
  "families": [
   {
    "id": "f1",
    "name": "Елена и Петар",
    "guests": 2
   },
   {
    "id": "f2",
    "name": "Семејство Ристови",
    "guests": 4
   },
   {
    "id": "f3",
    "name": "Јана",
    "guests": 1
   },
   {
    "id": "f4",
    "name": "Стефан и Ивана",
    "guests": 2
   },
   {
    "id": "f5",
    "name": "Семејство Николовски",
    "guests": 5
   },
   {
    "id": "f6",
    "name": "Тетка Вера",
    "guests": 1
   }
  ],
  "replies": [
   {
    "id": "s1",
    "name": "Елена и Петар",
    "coming": true,
    "guests": 2,
    "note": "",
    "at": 0,
    "family": "f1"
   },
   {
    "id": "s2",
    "name": "Семејство Ристови",
    "coming": true,
    "guests": 4,
    "note": "Едно детско мени, ве молиме",
    "at": 0,
    "family": "f2"
   },
   {
    "id": "s3",
    "name": "Јана",
    "coming": false,
    "guests": 0,
    "note": "Ќе бидеме во странство. Честитки!",
    "at": 0,
    "family": "f3"
   },
   {
    "id": "s4",
    "name": "Стефан",
    "coming": true,
    "guests": 2,
    "note": "Ивана и јас едвај чекаме!",
    "at": 0,
    "family": null
   },
   {
    "id": "s5",
    "name": "Освојте телефон",
    "coming": true,
    "guests": 10,
    "note": "",
    "at": 0,
    "family": null
   }
  ],
  "look": "pearls"
 },
 {
  "slug": "tema-bozur",
  "emails": [
   "ana@example.com"
  ],
  "names": "Ана и Марко",
  "date": "2027-06-19",
  "replyBy": "2027-05-20",
  "place": "Охрид",
  "lang": "mk",
  "photo": "",
  "message": "Се венчаваме покрај езерото и би сакале да бидете со нас.",
  "events": [
   {
    "time": "16:00",
    "title": "Венчавка во црква",
    "place": "Света Софија, Охрид"
   },
   {
    "time": "18:30",
    "title": "Пијалак на зајдисонце",
    "place": "Покрај езерото, Охрид"
   },
   {
    "time": "20:30",
    "title": "Вечера и веселба",
    "place": "Ресторан покрај езерото, Охрид"
   }
  ],
  "families": [
   {
    "id": "f1",
    "name": "Елена и Петар",
    "guests": 2
   },
   {
    "id": "f2",
    "name": "Семејство Ристови",
    "guests": 4
   },
   {
    "id": "f3",
    "name": "Јана",
    "guests": 1
   },
   {
    "id": "f4",
    "name": "Стефан и Ивана",
    "guests": 2
   },
   {
    "id": "f5",
    "name": "Семејство Николовски",
    "guests": 5
   },
   {
    "id": "f6",
    "name": "Тетка Вера",
    "guests": 1
   }
  ],
  "replies": [
   {
    "id": "s1",
    "name": "Елена и Петар",
    "coming": true,
    "guests": 2,
    "note": "",
    "at": 0,
    "family": "f1"
   },
   {
    "id": "s2",
    "name": "Семејство Ристови",
    "coming": true,
    "guests": 4,
    "note": "Едно детско мени, ве молиме",
    "at": 0,
    "family": "f2"
   },
   {
    "id": "s3",
    "name": "Јана",
    "coming": false,
    "guests": 0,
    "note": "Ќе бидеме во странство. Честитки!",
    "at": 0,
    "family": "f3"
   },
   {
    "id": "s4",
    "name": "Стефан",
    "coming": true,
    "guests": 2,
    "note": "Ивана и јас едвај чекаме!",
    "at": 0,
    "family": null
   },
   {
    "id": "s5",
    "name": "Освојте телефон",
    "coming": true,
    "guests": 10,
    "note": "",
    "at": 0,
    "family": null
   }
  ],
  "look": "peony"
 },
 {
  "slug": "tema-senka",
  "emails": [
   "ana@example.com"
  ],
  "names": "Ана и Марко",
  "date": "2027-06-19",
  "replyBy": "2027-05-20",
  "place": "Охрид",
  "lang": "mk",
  "photo": "",
  "message": "Се венчаваме покрај езерото и би сакале да бидете со нас.",
  "events": [
   {
    "time": "16:00",
    "title": "Венчавка во црква",
    "place": "Света Софија, Охрид"
   },
   {
    "time": "18:30",
    "title": "Пијалак на зајдисонце",
    "place": "Покрај езерото, Охрид"
   },
   {
    "time": "20:30",
    "title": "Вечера и веселба",
    "place": "Ресторан покрај езерото, Охрид"
   }
  ],
  "families": [
   {
    "id": "f1",
    "name": "Елена и Петар",
    "guests": 2
   },
   {
    "id": "f2",
    "name": "Семејство Ристови",
    "guests": 4
   },
   {
    "id": "f3",
    "name": "Јана",
    "guests": 1
   },
   {
    "id": "f4",
    "name": "Стефан и Ивана",
    "guests": 2
   },
   {
    "id": "f5",
    "name": "Семејство Николовски",
    "guests": 5
   },
   {
    "id": "f6",
    "name": "Тетка Вера",
    "guests": 1
   }
  ],
  "replies": [
   {
    "id": "s1",
    "name": "Елена и Петар",
    "coming": true,
    "guests": 2,
    "note": "",
    "at": 0,
    "family": "f1"
   },
   {
    "id": "s2",
    "name": "Семејство Ристови",
    "coming": true,
    "guests": 4,
    "note": "Едно детско мени, ве молиме",
    "at": 0,
    "family": "f2"
   },
   {
    "id": "s3",
    "name": "Јана",
    "coming": false,
    "guests": 0,
    "note": "Ќе бидеме во странство. Честитки!",
    "at": 0,
    "family": "f3"
   },
   {
    "id": "s4",
    "name": "Стефан",
    "coming": true,
    "guests": 2,
    "note": "Ивана и јас едвај чекаме!",
    "at": 0,
    "family": null
   },
   {
    "id": "s5",
    "name": "Освојте телефон",
    "coming": true,
    "guests": 10,
    "note": "",
    "at": 0,
    "family": null
   }
  ],
  "look": "shadow"
 },
 {
  "slug": "tema-prskalki",
  "emails": [
   "ana@example.com"
  ],
  "names": "Ана и Марко",
  "date": "2027-06-19",
  "replyBy": "2027-05-20",
  "place": "Охрид",
  "lang": "mk",
  "photo": "",
  "message": "Се венчаваме покрај езерото и би сакале да бидете со нас.",
  "events": [
   {
    "time": "16:00",
    "title": "Венчавка во црква",
    "place": "Света Софија, Охрид"
   },
   {
    "time": "18:30",
    "title": "Пијалак на зајдисонце",
    "place": "Покрај езерото, Охрид"
   },
   {
    "time": "20:30",
    "title": "Вечера и веселба",
    "place": "Ресторан покрај езерото, Охрид"
   }
  ],
  "families": [
   {
    "id": "f1",
    "name": "Елена и Петар",
    "guests": 2
   },
   {
    "id": "f2",
    "name": "Семејство Ристови",
    "guests": 4
   },
   {
    "id": "f3",
    "name": "Јана",
    "guests": 1
   },
   {
    "id": "f4",
    "name": "Стефан и Ивана",
    "guests": 2
   },
   {
    "id": "f5",
    "name": "Семејство Николовски",
    "guests": 5
   },
   {
    "id": "f6",
    "name": "Тетка Вера",
    "guests": 1
   }
  ],
  "replies": [
   {
    "id": "s1",
    "name": "Елена и Петар",
    "coming": true,
    "guests": 2,
    "note": "",
    "at": 0,
    "family": "f1"
   },
   {
    "id": "s2",
    "name": "Семејство Ристови",
    "coming": true,
    "guests": 4,
    "note": "Едно детско мени, ве молиме",
    "at": 0,
    "family": "f2"
   },
   {
    "id": "s3",
    "name": "Јана",
    "coming": false,
    "guests": 0,
    "note": "Ќе бидеме во странство. Честитки!",
    "at": 0,
    "family": "f3"
   },
   {
    "id": "s4",
    "name": "Стефан",
    "coming": true,
    "guests": 2,
    "note": "Ивана и јас едвај чекаме!",
    "at": 0,
    "family": null
   },
   {
    "id": "s5",
    "name": "Освојте телефон",
    "coming": true,
    "guests": 10,
    "note": "",
    "at": 0,
    "family": null
   }
  ],
  "look": "sparks"
 }
]
demoInvites.demoInvite = demoInvites.samples[0]
