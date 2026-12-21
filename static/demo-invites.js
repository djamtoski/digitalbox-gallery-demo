globalThis.demoInvites = (() => {
// The rules for wedding invitations. The server and the browser demo both use this file.
class InviteError extends Error { constructor(status, code) { super(code); this.status = status } }

const line = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
const day = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? v : ''
const clock = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : ''
const newKey = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('')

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

// What guests may see: never the replies or the couple's private key.
const guestView = ({ slug, names, date, replyBy, place, lang, message, events, photo }, now = Date.now()) =>
  ({ slug, names, date, replyBy, place, lang, message, events, photo, closed: isClosed(replyBy, now) })
const coupleView = inv => ({ ...guestView(inv), replies: inv.replies, coming: inv.replies.reduce((n, r) => n + r.guests, 0) })
const isClosed = (replyBy, now) => !!replyBy && now > Date.parse(`${replyBy}T23:59:59Z`)

// Spam protection, in order: a hidden field only bots fill in, a cap on new replies per 10 minutes, and a cap per wedding.
// The limits are per invitation, not per visitor, because all guests share one address behind a proxy.
const limits = { burst: 80, minutes: 10, total: 600 }
function addReply(inv, input, now = Date.now()) {
  if (input.website) return { id: newKey() } // looks like success to a bot, and nothing is saved
  if (isClosed(inv.replyBy, now)) throw new InviteError(403, 'closed')
  const name = line(input.name, 80)
  if (name.length < 2) throw new InviteError(400, 'name')
  const coming = input.coming === true
  const values = { name, coming, guests: coming ? Math.min(10, Math.max(1, Math.round(Number(input.guests)) || 1)) : 0, note: line(input.note, 300), at: now }
  const mine = input.id && inv.replies.find(r => r.id === input.id)
  if (mine) return Object.assign(mine, values)
  if (inv.replies.length >= limits.total) throw new InviteError(429, 'full')
  if (inv.replies.filter(r => now - r.at < limits.minutes * 60_000).length >= limits.burst) throw new InviteError(429, 'busy')
  const reply = { id: newKey(), ...values }
  inv.replies.push(reply)
  return reply
}
const removeReply = (inv, id) => { inv.replies = inv.replies.filter(r => r.id !== id) }

const demoInvite = {
  slug: 'ana-marko-2027', key: 'demo', names: 'Ana & Marko', date: '2027-06-19', replyBy: '2027-05-20', place: 'Ohrid', lang: 'en', photo: 'sample',
  message: 'We are getting married by the lake, and we would love to have you with us.',
  events: [
    { time: '16:00', title: 'Church ceremony', place: 'St. Sophia, Ohrid' },
    { time: '18:30', title: 'Drinks at sunset', place: 'By the lake, Ohrid' },
    { time: '20:30', title: 'Dinner and dancing', place: 'Restaurant by the lake, Ohrid' },
  ],
  replies: [
    { id: 's1', name: 'Elena and Petar', coming: true, guests: 2, note: '', at: 0 },
    { id: 's2', name: 'The Ristov family', coming: true, guests: 4, note: 'One child’s menu, please', at: 0 },
    { id: 's3', name: 'Jana', coming: false, guests: 0, note: 'We’ll be abroad. Congratulations!', at: 0 },
  ],
}

return { InviteError, newKey, editInvite, guestView, coupleView, limits, addReply, removeReply, demoInvite }
})()
