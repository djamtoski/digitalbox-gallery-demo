const $ = id => document.getElementById(id), root = document.documentElement
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n }
let timer
function toast(text) { $('toast').textContent = text; $('toast').classList.add('on'); clearTimeout(timer); timer = setTimeout(() => $('toast').classList.remove('on'), 3500) }

function gate(name) {
  root.classList.add('arriving'); root.classList.remove('open')
  $('gate').hidden = false; $('top').hidden = true; $('app').hidden = true
  for (const s of document.querySelectorAll('[data-screen]')) s.hidden = s.dataset.screen !== name
}
const says = { email: 'Check the email address.', names: 'Add the couple’s names.' }
async function call(path, data) {
  const res = await demoApp.fetch(`/api/studio/${path}`, data === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })
  const out = await res.json()
  if (!res.ok) throw Object.assign(new Error(says[out.error] ?? out.error), { status: res.status, refused: out.refused })
  return out
}
const guard = fn => async (...a) => { try { await fn(...a) } catch (e) { if (e.status === 401) gate('signin'); else toast(e.status ? e.message : 'That did not work. Check your connection and try again.') } }

// The couple signs in with a code sent to their email, fills in the details and sends the invitation to their guests.
function ready(i) {
  $('message').value = {
    en: `Dear ${i.names},\n\nYour digital wedding invitation is ready. Add your details, photo and schedule here, then send it to your guests:\n${i.coupleLink}\n\nTo sign in, enter this email address and we will send you a code: ${i.emails.join(' / ')}\n\nDigital Box`,
    mk: `Почитувани ${i.names},\n\nВашата дигитална покана за свадба е подготвена. Додајте ги деталите, фотографијата и распоредот тука, па испратете ја до гостите:\n${i.coupleLink}\n\nЗа најава внесете ја оваа е-пошта и ќе ви испратиме код: ${i.emails.join(' / ')}\n\nDigital Box`,
    de: `Hallo ${i.names},\n\nIhre digitale Hochzeitseinladung ist bereit. Ergänzen Sie hier Angaben, Foto und Ablauf und schicken Sie sie dann an Ihre Gäste:\n${i.coupleLink}\n\nZum Anmelden geben Sie diese E-Mail-Adresse ein, dann schicken wir Ihnen einen Code: ${i.emails.join(' / ')}\n\nDigital Box`,
  }[i.lang]
  $('sample-couple').href = i.coupleLink
  $('ready').showModal()
}
let changing = null
function changeEmails(i) {
  changing = i.slug
  $('e-email').value = i.emails[0] ?? ''; $('e-email2').value = i.emails[1] ?? ''
  $('emails').showModal()
}
const day = iso => iso.split('-').reverse().join('.')
const replyCount = i => [i.replies ? `${i.replies} ${i.replies === 1 ? 'reply' : 'replies'}, ${i.coming} coming` : 'No replies yet', ...(i.waiting ? [`${i.waiting} not on the couple’s list`] : [])].join(', ')
async function draw() {
  const { email, problems, mail, invites } = await call('invites')
  $('who').textContent = email
  $('problems').replaceChildren(...[...problems, ...(mail ? [] : ['Email isn’t set up yet, so new invitations can’t be created.'])].map(textContent => el('p', { textContent })))
  $('invites').replaceChildren(...(invites.length ? invites.map(i => el('article', {},
    el('div', {}, el('strong', { textContent: i.names }), el('small', { textContent: [i.date && day(i.date), replyCount(i)].filter(Boolean).join(', ') }), el('small', { textContent: i.emails.join(', ') }), el('small', { textContent: `Deleted after ${day(i.deletedAfter)}` })),
    el('a', { className: 'btn quiet', href: i.guestLink, target: '_blank', textContent: 'Open invitation' }),
    el('button', { className: 'btn quiet', textContent: 'Message for the couple', onclick: () => ready(i) }),
    el('button', { className: 'btn quiet', textContent: 'Change email', onclick: () => changeEmails(i) }),
    el('button', { className: 'btn quiet', textContent: 'Delete', ariaLabel: `Delete the invitation of ${i.names}`, onclick: guard(async () => {
      if (!confirm(`Delete the invitation of ${i.names}? Its ${i.replies === 1 ? '1 reply' : `${i.replies} replies`}, guest list and photo are deleted too. This can’t be undone.`)) return
      await call(`invites/${i.slug}/delete`, {}); await draw(); toast('Invitation deleted')
    }) }))) : [el('p', { textContent: 'No invitations yet. Create the first one above.' })]))
}

$('invite-form').onsubmit = guard(async e => {
  e.preventDefault()
  const { invite } = await call('invites', { names: $('i-names').value, emails: [$('i-email').value, $('i-email2').value], date: $('i-date').value, lang: $('i-lang').value })
  $('invite-form').reset(); await draw(); ready(invite)
})
$('emails-cancel').onclick = () => $('emails').close()
$('emails-form').onsubmit = guard(async e => {
  e.preventDefault()
  await call(`invites/${changing}`, { emails: [$('e-email').value, $('e-email2').value] })
  $('emails').close(); await draw(); toast('Email changed')
})
$('copy').onclick = () => navigator.clipboard.writeText($('message').value).then(() => toast('Message copied'), () => toast('Copying is blocked here. Select the text and copy it.'))
$('sign-out').onclick = guard(async () => { await call('logout', {}); sessionStorage.removeItem('studio-open'); gate('out') })

// Fresh numbers when you come back to this tab.
document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('app').hidden) guard(draw)() })

const from = location.hash.slice(1)
if (from) history.replaceState(null, '', location.pathname)
draw().then(() => {
  const first = !sessionStorage.getItem('studio-open')
  if (first) { sessionStorage.setItem('studio-open', '1'); root.classList.add('arriving') }
  $('top').hidden = false; $('app').hidden = false
  if (first) setTimeout(() => root.classList.add('open'), 250)
}, err => {
  if (err.status !== 401) return gate('offline')
  $('refused').textContent = err.refused ?? ''
  gate(from === 'wrong' && err.refused ? 'wrong' : from === 'failed' ? 'failed' : 'signin')
})
