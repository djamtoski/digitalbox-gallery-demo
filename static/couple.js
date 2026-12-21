const words = {
  en: {
    share: 'Send your invitation', shareHelp: 'Guests only see the invitation. This page is just for the two of you, so keep its link private.', copy: 'Copy the link for guests', open: 'Open the invitation', copied: 'Link copied', noCopy: 'Copying is blocked here. Open the invitation and copy its address.',
    details: 'Change the details', names: 'Your names', date: 'Wedding date', replyBy: 'Reply by', place: 'City', language: 'Language of the invitation', message: 'Message to your guests', day: 'The day', title: 'What', where: 'Where', time: 'Time', add: 'Add a part of the day', remove: 'Remove', photo: 'Your photo (we make it smaller for you)', save: 'Save changes', saved: 'Changes saved',
    count: n => `${n} ${n === 1 ? 'guest is' : 'guests are'} coming`, more: (r, no) => `${r} ${r === 1 ? 'reply' : 'replies'} so far. ${no} can’t make it.`, none: 'No replies yet. Send the link to your guests and their replies will appear here.', no: 'Can’t come', ask: n => `Remove the reply from ${n}?`,
    key: 'This private link is not complete. Open the exact link you got from Digital Box.', needNames: 'Write your names first.', badPhoto: 'This photo could not be used. Try a JPG or PNG.', fail: 'That did not save. Check your connection and try again.',
  },
  mk: {
    share: 'Испратете ја поканата', shareHelp: 'Гостите ја гледаат само поканата. Оваа страница е само за вас двајца, затоа не го споделувајте нејзиниот линк.', copy: 'Копирај го линкот за гостите', open: 'Отвори ја поканата', copied: 'Линкот е копиран', noCopy: 'Копирањето не е дозволено тука. Отворете ја поканата и копирајте ја адресата.',
    details: 'Променете ги деталите', names: 'Вашите имиња', date: 'Датум на свадбата', replyBy: 'Одговор до', place: 'Град', language: 'Јазик на поканата', message: 'Порака до гостите', day: 'Денот', title: 'Што', where: 'Каде', time: 'Време', add: 'Додај дел од денот', remove: 'Отстрани', photo: 'Ваша фотографија (ние ја намалуваме)', save: 'Зачувај промени', saved: 'Промените се зачувани',
    count: n => n === 1 ? 'Доаѓа 1 гостин' : `Доаѓаат ${n} гости`, more: (r, no) => `Вкупно одговори: ${r}. Не можат да дојдат: ${no}.`, none: 'Сè уште нема одговори. Испратете го линкот до гостите и одговорите ќе се појават тука.', no: 'Не доаѓа', ask: n => `Да се отстрани одговорот од ${n}?`,
    key: 'Овој приватен линк не е целосен. Отворете го точниот линк од Digital Box.', needNames: 'Прво напишете ги вашите имиња.', badPhoto: 'Оваа фотографија не може да се користи. Пробајте JPG или PNG.', fail: 'Не се зачува. Проверете ја врската и обидете се повторно.',
  },
  de: {
    share: 'Einladung verschicken', shareHelp: 'Gäste sehen nur die Einladung. Diese Seite ist nur für Sie beide, teilen Sie den Link nicht.', copy: 'Link für Gäste kopieren', open: 'Einladung öffnen', copied: 'Link kopiert', noCopy: 'Kopieren ist hier gesperrt. Öffnen Sie die Einladung und kopieren Sie die Adresse.',
    details: 'Angaben ändern', names: 'Ihre Namen', date: 'Hochzeitsdatum', replyBy: 'Antwort bis', place: 'Stadt', language: 'Sprache der Einladung', message: 'Nachricht an die Gäste', day: 'Der Tag', title: 'Was', where: 'Wo', time: 'Uhrzeit', add: 'Programmpunkt hinzufügen', remove: 'Entfernen', photo: 'Ihr Foto (wir verkleinern es)', save: 'Änderungen speichern', saved: 'Änderungen gespeichert',
    count: n => `${n} ${n === 1 ? 'Gast kommt' : 'Gäste kommen'}`, more: (r, no) => `Antworten bisher: ${r}. Absagen: ${no}.`, none: 'Noch keine Antworten. Schicken Sie den Link an Ihre Gäste.', no: 'Kommt nicht', ask: n => `Antwort von ${n} entfernen?`,
    key: 'Dieser private Link ist unvollständig. Öffnen Sie genau den Link von Digital Box.', needNames: 'Bitte zuerst Ihre Namen eintragen.', badPhoto: 'Dieses Foto geht nicht. Versuchen Sie JPG oder PNG.', fail: 'Nicht gespeichert. Prüfen Sie die Verbindung.',
  },
}
const $ = id => document.getElementById(id)
const slug = demoApp.invite()
const api = `/api/i/${slug}`, guestLink = demoApp.inviteLink(slug)
let inv, t = words.en
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n }
let timer
function toast(text) { $('toast').textContent = text; $('toast').classList.add('on'); clearTimeout(timer); timer = setTimeout(() => $('toast').classList.remove('on'), 3500) }
function removeButton(label, onclick) {
  const b = el('button', { type: 'button', className: 'icon', ariaLabel: label, onclick })
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>'
  return b
}

async function call(path = '', body, type = 'application/json') {
  const headers = { 'x-couple-key': location.hash.slice(1) }
  if (body) headers['content-type'] = type
  const res = await demoApp.fetch(`${api}/couple${path}`, body ? { method: 'POST', headers, body: type === 'application/json' ? JSON.stringify(body) : body } : { headers })
  const out = await res.json()
  if (!res.ok) throw Object.assign(new Error(out.error), { status: res.status })
  return out
}

function eventRow(e = {}) {
  const row = el('div', {},
    el('input', { type: 'time', value: e.time ?? '', ariaLabel: t.time }),
    el('input', { value: e.title ?? '', placeholder: t.title, ariaLabel: t.title, maxLength: 60 }),
    el('input', { value: e.place ?? '', placeholder: t.where, ariaLabel: t.where, maxLength: 120 }))
  row.append(removeButton(t.remove, () => { row.remove(); limitRows() }))
  return row
}
const limitRows = () => { $('add').hidden = $('events').children.length >= 6 }

function drawReplies() {
  $('count').textContent = t.count(inv.coming)
  $('count-more').textContent = inv.replies.length ? t.more(inv.replies.length, inv.replies.filter(r => !r.coming).length) : t.none
  $('replies').replaceChildren(...inv.replies.toReversed().map(r => el('article', {},
    el('strong', { textContent: r.name }),
    el('span', { className: r.coming ? '' : 'no', textContent: r.coming ? r.guests : t.no }),
    ...(r.note ? [el('small', { textContent: r.note })] : []),
    removeButton(`${t.remove}: ${r.name}`, async () => {
      if (!confirm(t.ask(r.name))) return
      try { inv = await call('/remove', { id: r.id }); drawReplies() } catch { toast(t.fail) }
    }))))
}
function draw() {
  t = words[inv.lang]
  document.documentElement.lang = inv.lang; document.title = inv.names
  for (const n of document.querySelectorAll('[data-t]')) n.textContent = t[n.dataset.t]
  $('heading').textContent = inv.names
  $('open').href = guestLink
  for (const k of ['names', 'date', 'replyBy', 'place', 'lang', 'message']) $(k).value = inv[k]
  $('events').replaceChildren(...inv.events.map(eventRow)); limitRows()
  drawReplies()
}

// Phone photos are often 3 to 12 MB. This makes them a few hundred KB before they are uploaded.
async function shrink(file) {
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const k = Math.min(1, 1600 / Math.max(img.width, img.height))
  const c = el('canvas', { width: Math.round(img.width * k), height: Math.round(img.height * k) })
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('photo')), 'image/jpeg', .8))
}

$('add').onclick = () => { const row = eventRow(); $('events').append(row); limitRows(); row.querySelector('input').focus() }
$('copy').onclick = () => navigator.clipboard.writeText(guestLink).then(() => toast(t.copied), () => toast(t.noCopy))
$('edit').onsubmit = async e => {
  e.preventDefault()
  $('error').textContent = ''; $('save').disabled = true
  try {
    const events = [...$('events').children].map(r => { const [time, title, place] = [...r.querySelectorAll('input')].map(i => i.value); return { time, title, place } })
    const file = $('file').files[0]
    if (file) await call('/photo', await shrink(file).catch(() => { throw new Error('photo') }), 'image/jpeg')
    inv = await call('', { ...Object.fromEntries(['names', 'date', 'replyBy', 'place', 'lang', 'message'].map(k => [k, $(k).value])), events })
    $('file').value = ''
    draw(); toast(t.saved)
  } catch (err) { $('error').textContent = { names: t.needNames, photo: t.badPhoto }[err.message] ?? t.fail } finally { $('save').disabled = false }
}
call().then(out => { inv = out; draw(); $('app').hidden = false }, err => {
  $('heading').textContent = 'Digital Box'
  $('blocked').textContent = err.status ? `${words.mk.key} ${words.en.key}` : `${words.mk.fail} ${words.en.fail}`
  $('blocked').hidden = false
})
