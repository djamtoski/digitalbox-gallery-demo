const $ = id => document.getElementById(id)
const fields = ['title', 'date', 'place', 'theme', 'lang', 'focus']
const blank = { title: '', date: '', place: '', theme: 'black', lang: 'mk', focus: 50 }
let demo = false, folders = [], galleries = [], editing = null, coverId = null

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n }
function toast(text) { $('toast').textContent = text; $('toast').classList.add('on'); setTimeout(() => $('toast').classList.remove('on'), 3000) }
async function call(path, data) {
  const res = await demoApp.fetch(`/api/studio/${path}`, data === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })
  const out = await res.json()
  if (!res.ok) throw Object.assign(new Error({ email: 'Check the email address.', names: 'Add the couple’s names.' }[out.error] ?? out.error), { status: res.status })
  return out
}
const guard = fn => async (...a) => { try { await fn(...a) } catch (e) { toast(e.message) } }
async function copy(text, done) {
  try { await navigator.clipboard.writeText(text); toast(done) } catch { toast('Copying is blocked here. Select the text and copy it.') }
}

async function start() {
  try { ({ demo, folders, galleries } = await call('galleries')) } catch (e) {
    $('login').hidden = e.status !== 401
    if (e.status !== 401) toast(e.message)
    return
  }
  $('login').hidden = true; $('app').hidden = false; $('demo-note').hidden = !demo
  $('folderId').replaceChildren(...(folders.length ? folders.map(f => new Option(f.name, f.id)) : [new Option('No folders yet. Add one in Drive.', '')]))
  drawList()
  await Promise.all([reset(), drawInvites()])
}

async function loadCovers(selected) {
  const folder = $('folderId').value
  if (!folder) return
  $('strip').textContent = 'Loading photos…'
  const { sections } = await call(`folders/${folder}`)
  if (folder !== $('folderId').value) return
  const photos = sections.flatMap(s => s.items).filter(i => i.type === 'photo').slice(0, 60)
  if (!photos.length) { coverId = null; $('strip').textContent = 'This folder has no photos yet.'; return }
  coverId = photos.some(p => p.id === selected) ? selected : photos[0].id
  const buttons = photos.map(p => el('button', {
    type: 'button', ariaLabel: p.name, ariaPressed: String(p.id === coverId),
    onclick: e => { coverId = p.id; for (const b of buttons) b.ariaPressed = String(b === e.currentTarget); preview() },
  }, el('img', { src: demoApp.media('thumb', p.id), alt: '' })))
  $('strip').replaceChildren(...buttons)
  preview()
}

function preview() {
  const date = $('date').value && new Date($('date').value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  $('pv-title').textContent = $('title').value || 'Ana & Marko'
  $('pv-when').textContent = [date, $('place').value].filter(Boolean).join(', ')
  if (coverId) $('pv-img').src = demoApp.media('thumb', coverId)
  $('pv-img').style.objectPosition = `${$('focus').value}% 50%`
}

async function reset(g = null) {
  editing = g
  $('form-title').textContent = g ? `Edit ${g.title}` : 'New gallery'
  $('save').textContent = g ? 'Save changes' : 'Create gallery'
  $('cancel').hidden = !g
  $('folder-row').hidden = !!g
  $('edit').querySelector('.error').textContent = ''
  for (const k of fields) $(k).value = (g ?? blank)[k]
  if (g) $('folderId').value = g.folderId
  await loadCovers(g?.coverId)
}

function ready(g, pin) {
  const link = demoApp.link(g.slug)
  $('message').value = {
    en: `Dear ${g.title},\n\nYour photos are ready. Open your box here:\n${link}\n\nPIN: ${pin}\n\nDigital Box`,
    mk: `Почитувани ${g.title},\n\nВашите фотографии се подготвени. Отворете ја вашата кутија тука:\n${link}\n\nПИН: ${pin}\n\nDigital Box`,
    de: `Hallo ${g.title},\n\nIhre Fotos sind fertig. Öffnen Sie Ihre Box hier:\n${link}\n\nPIN: ${pin}\n\nDigital Box`,
  }[g.lang]
  $('ready-help').textContent = 'Copy this message now. The PIN is shown only once, but you can make a new one at any time.'
  $('ready').showModal()
}

// The couple signs in with a code sent to their email, fills in the details and sends the invitation to their guests.
function readyInvite(i) {
  const link = new URL(i.coupleLink, location.href).href
  $('message').value = {
    en: `Dear ${i.names},\n\nYour digital wedding invitation is ready. Add your details, photo and schedule here, then send it to your guests:\n${link}\n\nTo sign in, enter this email address and we will send you a code: ${i.emails.join(' / ')}\n\nDigital Box`,
    mk: `Почитувани ${i.names},\n\nВашата дигитална покана за свадба е подготвена. Додајте ги деталите, фотографијата и распоредот тука, па испратете ја до гостите:\n${link}\n\nЗа најава внесете ја оваа е-пошта и ќе ви испратиме код: ${i.emails.join(' / ')}\n\nDigital Box`,
    de: `Hallo ${i.names},\n\nIhre digitale Hochzeitseinladung ist bereit. Ergänzen Sie hier Angaben, Foto und Ablauf und schicken Sie sie dann an Ihre Gäste:\n${link}\n\nZum Anmelden geben Sie diese E-Mail-Adresse ein, dann schicken wir Ihnen einen Code: ${i.emails.join(' / ')}\n\nDigital Box`,
  }[i.lang]
  $('ready-help').textContent = 'Send this message to the couple. They fill in the rest themselves.'
  $('ready').showModal()
}
let changing = null
function changeEmails(i) {
  changing = i.slug
  $('e-email').value = i.emails[0] ?? ''; $('e-email2').value = i.emails[1] ?? ''
  $('emails').showModal()
}
const replyCount = i => [i.replies ? `${i.replies} ${i.replies === 1 ? 'reply' : 'replies'}, ${i.coming} coming` : 'No replies yet', ...(i.waiting ? [`${i.waiting} not on the couple’s list`] : [])].join(', ')
async function drawInvites() {
  const { invites } = await call('invites')
  $('invites').replaceChildren(...invites.map(i => el('article', {},
    el('div', {}, el('strong', { textContent: i.names }), el('small', { textContent: replyCount(i) }), el('small', { textContent: i.emails.join(', ') || 'No email yet, so the couple can’t sign in' })),
    el('a', { className: 'btn quiet', href: demoApp.inviteLink(i.slug), target: '_blank', textContent: 'Open invitation' }),
    el('a', { className: 'btn quiet', href: i.coupleLink, target: '_blank', textContent: 'Open couple’s page' }),
    el('button', { className: 'btn quiet', textContent: 'Message for the couple', onclick: () => readyInvite(i) }),
    el('button', { className: 'btn quiet', textContent: 'Change email', onclick: () => changeEmails(i) }))))
}

function drawList() {
  const button = (textContent, fn, disabled = false) => el('button', { className: 'btn quiet', textContent, disabled, onclick: guard(fn) })
  $('list').replaceChildren(...(galleries.length ? galleries.map(g => el('article', {},
    el('div', {}, el('strong', { textContent: g.title }), el('small', { textContent: g.picks ? `${g.picks} favourites chosen` : 'No favourites chosen yet' })),
    el('a', { className: 'btn quiet', href: demoApp.link(g.slug), target: '_blank', textContent: 'Open' }),
    button('Edit', async () => { await reset(g); $('title').focus() }),
    button('New PIN', async () => {
      if (confirm(`Make a new PIN for ${g.title}? The old PIN stops working.`)) ready(g, (await call(`galleries/${g.slug}/pin`, {})).pin)
    }),
    button('Copy favourite filenames', async () => copy((await call(`galleries/${g.slug}/picks`)).names.join('\n'), 'Filenames copied'), !g.picks),
  )) : [el('p', { textContent: 'No galleries yet. Choose a Drive folder above to make the first one.' })]))
}

$('edit').oninput = preview
$('folderId').onchange = guard(() => loadCovers())
$('cancel').onclick = guard(() => reset())
$('copy').onclick = () => copy($('message').value, 'Message copied')
$('edit').onsubmit = async e => {
  e.preventDefault()
  const error = $('edit').querySelector('.error')
  error.textContent = ''
  $('save').disabled = true
  try {
    const data = { coverId, folderId: $('folderId').value, ...Object.fromEntries(fields.map(k => [k, $(k).value])) }
    const out = await call(editing ? `galleries/${editing.slug}` : 'galleries', data)
    ;({ galleries } = await call('galleries'))
    drawList()
    if (out.pin) ready(out.gallery, out.pin); else toast('Changes saved')
    await reset()
  } catch (err) { error.textContent = err.message } finally { $('save').disabled = false }
}
$('invite-form').onsubmit = guard(async e => {
  e.preventDefault()
  const { invite } = await call('invites', { names: $('i-names').value, emails: [$('i-email').value, $('i-email2').value], date: $('i-date').value, lang: $('i-lang').value })
  $('invite-form').reset(); await drawInvites(); readyInvite(invite)
})
$('emails-cancel').onclick = () => $('emails').close()
$('emails-form').onsubmit = guard(async e => {
  e.preventDefault()
  await call(`invites/${changing}`, { emails: [$('e-email').value, $('e-email2').value] })
  $('emails').close(); await drawInvites(); toast('Email changed')
})
$('login').onsubmit = async e => {
  e.preventDefault()
  try { await call('login', { password: $('password').value }); $('password').value = ''; await start() } catch (err) { $('login').querySelector('.error').textContent = err.message }
}
start()
