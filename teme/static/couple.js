import { readExcel } from './excel.js'

const words = {
  en: {
    loginHelp: 'Sign in with the email address you gave Digital Box. We’ll send you a code.', email: 'Your email', sendCode: 'Send code', sent: 'If this address belongs to the invitation, a code arrives within a minute. Check your spam folder too. The code works for 10 minutes.', code: 'The 6-digit code', signIn: 'Sign in', again: 'Send a new code', badCode: 'That code is wrong or too old. Check it, or ask for a new one.', signOut: 'Sign out', deleted: d => `The invitation, the guest list and all replies are deleted after ${d}. Write down anything you want to keep before then.`, demoCode: c => `This demo sends no email. Your code is ${c}.`,
    replied: 'Replied', silent: 'Haven’t replied yet', waiting: 'Not on your list', waitingHelp: 'These replies are not counted until you accept them. Remove the ones you don’t know.', accept: 'Accept', clear: 'Remove all of these', askClear: n => `Remove all ${n} replies that are not on your list?`, newOnList: 'Someone new', replaces: 'replaces their reply', belongs: n => `Who is ${n}?`, invited: n => `You invited ${n}`, listed: n => `On your list: ${n}`,
    addGuests: 'Add guests to your list', guestsHelp: 'One family per line, with how many you invite. You can paste from Excel or your phone.', example: 'Ristov family, 4\nElena and Petar, 2', excel: 'Choose an Excel file', checkList: 'Check the list, then add it', badExcel: 'This file could not be read. Save it as .xlsx, or copy the rows and paste them here.', addToList: 'Add to the list', added: 'Your list is updated', long: 'The list can have 400 families at most.', askUnlist: n => `Take ${n} off your list?`,
    listMore: (r, all, no) => `${r} of ${all} on your list ${r === 1 ? 'has' : 'have'} replied. ${no} can’t make it.`, noList: 'Add your guest list to see who hasn’t replied yet, and to keep strangers out of the count.',
    share: 'Send your invitation', shareHelp: 'Guests only see the invitation. Only the two of you can sign in to this page.', copy: 'Copy the link for guests', open: 'Open the invitation', copied: 'Link copied', noCopy: 'Copying is blocked here. Open the invitation and copy its address.',
    details: 'Change the details', names: 'Your names', date: 'Wedding date', replyBy: 'Reply by', place: 'City', language: 'Language of the invitation', message: 'Message to your guests', day: 'The day', title: 'What', where: 'Where', time: 'Time', add: 'Add a part of the day', remove: 'Remove', photo: 'Your photo (we make it smaller for you)', photoUnseen: 'Your invitation’s design doesn’t show a photo. It appears only in the preview when you send the link.', photoNeeded: 'This design is built around your photo. Add it before you send the link.', save: 'Save changes', saved: 'Changes saved',
    count: n => `${n} ${n === 1 ? 'guest is' : 'guests are'} coming`, more: (r, no) => `${r} ${r === 1 ? 'reply' : 'replies'} so far. ${no} can’t make it.`, none: 'No replies yet. Send the link to your guests and their replies will appear here.', no: 'Can’t come', ask: n => `Remove the reply from ${n}?`,
    missing: 'This invitation does not exist. Check the link you got from Digital Box.', needNames: 'Write your names first.', badPhoto: 'This photo could not be used. Try a JPG or PNG.', fail: 'That did not work. Check your connection and try again.',
  },
  mk: {
    loginHelp: 'Најавете се со е-поштата што му ја дадовте на Digital Box. Ќе ви испратиме код.', email: 'Вашата е-пошта', sendCode: 'Испрати код', sent: 'Ако оваа адреса е запишана за поканата, кодот пристигнува за една минута. Проверете и во спам. Кодот важи 10 минути.', code: '6-цифрениот код', signIn: 'Најави се', again: 'Испрати нов код', badCode: 'Кодот е погрешен или истечен. Проверете го или побарајте нов.', signOut: 'Одјави се', deleted: d => `Поканата, списокот на гости и сите одговори се бришат по ${d}. Дотогаш запишете го она што сакате да го зачувате.`, demoCode: c => `Демото не испраќа е-пошта. Вашиот код е ${c}.`,
    replied: 'Одговориле', silent: 'Сè уште не одговориле', waiting: 'Не се на вашиот список', waitingHelp: 'Овие одговори не се бројат додека не ги прифатите. Отстранете ги оние што не ги познавате.', accept: 'Прифати', clear: 'Отстрани ги сите овие', askClear: n => `Да се отстранат сите одговори што не се на списокот (${n})?`, newOnList: 'Некој нов', replaces: 'го заменува нивниот одговор', belongs: n => `Кој е ${n}?`, invited: n => `Поканети: ${n}`, listed: n => `На списокот: ${n}`,
    addGuests: 'Додајте гости на списокот', guestsHelp: 'По едно семејство во секој ред, со бројот на поканети. Може да залепите од Excel или од телефон.', example: 'Семејство Ристови, 4\nЕлена и Петар, 2', excel: 'Избери Excel датотека', checkList: 'Проверете го списокот, па додајте го', badExcel: 'Датотеката не може да се прочита. Зачувајте ја како .xlsx или копирајте ги редовите и залепете ги тука.', addToList: 'Додај на списокот', added: 'Списокот е ажуриран', long: 'Списокот може да има најмногу 400 семејства.', askUnlist: n => `Да се отстрани ${n} од списокот?`,
    listMore: (r, all, no) => `Одговориле ${r} од ${all} на списокот. Не можат да дојдат: ${no}.`, noList: 'Додајте список на гости за да видите кој сè уште не одговорил и за да не се бројат непознати.',
    share: 'Испратете ја поканата', shareHelp: 'Гостите ја гледаат само поканата. На оваа страница можете да се најавите само вие двајца.', copy: 'Копирај го линкот за гостите', open: 'Отвори ја поканата', copied: 'Линкот е копиран', noCopy: 'Копирањето не е дозволено тука. Отворете ја поканата и копирајте ја адресата.',
    details: 'Променете ги деталите', names: 'Вашите имиња', date: 'Датум на свадбата', replyBy: 'Одговор до', place: 'Град', language: 'Јазик на поканата', message: 'Порака до гостите', day: 'Денот', title: 'Што', where: 'Каде', time: 'Време', add: 'Додај дел од денот', remove: 'Отстрани', photo: 'Ваша фотографија (ние ја намалуваме)', photoUnseen: 'Дизајнот на вашата покана не прикажува фотографија. Таа се гледа само во прегледот кога го испраќате линкот.', photoNeeded: 'Овој дизајн е направен околу вашата фотографија. Додајте ја пред да го испратите линкот.', save: 'Зачувај промени', saved: 'Промените се зачувани',
    count: n => n === 1 ? 'Доаѓа 1 гостин' : `Доаѓаат ${n} гости`, more: (r, no) => `Вкупно одговори: ${r}. Не можат да дојдат: ${no}.`, none: 'Сè уште нема одговори. Испратете го линкот до гостите и одговорите ќе се појават тука.', no: 'Не доаѓа', ask: n => `Да се отстрани одговорот од ${n}?`,
    missing: 'Оваа покана не постои. Проверете го линкот од Digital Box.', needNames: 'Прво напишете ги вашите имиња.', badPhoto: 'Оваа фотографија не може да се користи. Пробајте JPG или PNG.', fail: 'Не успеа. Проверете ја врската и обидете се повторно.',
  },
  de: {
    loginHelp: 'Melden Sie sich mit der E-Mail-Adresse an, die Sie Digital Box gegeben haben. Wir schicken Ihnen einen Code.', email: 'Ihre E-Mail', sendCode: 'Code senden', sent: 'Wenn diese Adresse zur Einladung gehört, kommt der Code in einer Minute. Schauen Sie auch im Spam-Ordner nach. Der Code gilt 10 Minuten.', code: 'Der 6-stellige Code', signIn: 'Anmelden', again: 'Neuen Code senden', badCode: 'Der Code ist falsch oder abgelaufen. Prüfen Sie ihn oder fordern Sie einen neuen an.', signOut: 'Abmelden', deleted: d => `Die Einladung, die Gästeliste und alle Antworten werden nach dem ${d} gelöscht. Notieren Sie sich vorher, was Sie behalten möchten.`, demoCode: c => `Diese Demo verschickt keine E-Mail. Ihr Code ist ${c}.`,
    replied: 'Geantwortet', silent: 'Noch keine Antwort', waiting: 'Nicht auf Ihrer Liste', waitingHelp: 'Diese Antworten zählen erst, wenn Sie sie annehmen. Entfernen Sie alle, die Sie nicht kennen.', accept: 'Annehmen', clear: 'Alle diese entfernen', askClear: n => `Alle ${n} Antworten entfernen, die nicht auf Ihrer Liste stehen?`, newOnList: 'Jemand Neues', replaces: 'ersetzt ihre Antwort', belongs: n => `Wer ist ${n}?`, invited: n => `Eingeladen: ${n}`, listed: n => `Auf Ihrer Liste: ${n}`,
    addGuests: 'Gäste zur Liste hinzufügen', guestsHelp: 'Eine Familie pro Zeile, mit der Zahl der Eingeladenen. Sie können aus Excel oder vom Handy einfügen.', example: 'Familie Ristov, 4\nElena und Petar, 2', excel: 'Excel-Datei auswählen', checkList: 'Prüfen Sie die Liste und fügen Sie sie hinzu', badExcel: 'Diese Datei konnte nicht gelesen werden. Speichern Sie sie als .xlsx oder fügen Sie die Zeilen hier ein.', addToList: 'Zur Liste hinzufügen', added: 'Ihre Liste ist aktualisiert', long: 'Die Liste kann höchstens 400 Familien haben.', askUnlist: n => `${n} von der Liste nehmen?`,
    listMore: (r, all, no) => `${r} von ${all} auf Ihrer Liste haben geantwortet. Absagen: ${no}.`, noList: 'Fügen Sie Ihre Gästeliste hinzu. Dann sehen Sie, wer noch fehlt, und Fremde werden nicht mitgezählt.',
    share: 'Einladung verschicken', shareHelp: 'Gäste sehen nur die Einladung. Auf dieser Seite können sich nur Sie beide anmelden.', copy: 'Link für Gäste kopieren', open: 'Einladung öffnen', copied: 'Link kopiert', noCopy: 'Kopieren ist hier gesperrt. Öffnen Sie die Einladung und kopieren Sie die Adresse.',
    details: 'Angaben ändern', names: 'Ihre Namen', date: 'Hochzeitsdatum', replyBy: 'Antwort bis', place: 'Stadt', language: 'Sprache der Einladung', message: 'Nachricht an die Gäste', day: 'Der Tag', title: 'Was', where: 'Wo', time: 'Uhrzeit', add: 'Programmpunkt hinzufügen', remove: 'Entfernen', photo: 'Ihr Foto (wir verkleinern es)', photoUnseen: 'Das Design Ihrer Einladung zeigt kein Foto. Es erscheint nur in der Vorschau, wenn Sie den Link verschicken.', photoNeeded: 'Dieses Design lebt von Ihrem Foto. Fügen Sie es hinzu, bevor Sie den Link verschicken.', save: 'Änderungen speichern', saved: 'Änderungen gespeichert',
    count: n => `${n} ${n === 1 ? 'Gast kommt' : 'Gäste kommen'}`, more: (r, no) => `Antworten bisher: ${r}. Absagen: ${no}.`, none: 'Noch keine Antworten. Schicken Sie den Link an Ihre Gäste.', no: 'Kommt nicht', ask: n => `Antwort von ${n} entfernen?`,
    missing: 'Diese Einladung existiert nicht. Prüfen Sie den Link von Digital Box.', needNames: 'Bitte zuerst Ihre Namen eintragen.', badPhoto: 'Dieses Foto geht nicht. Versuchen Sie JPG oder PNG.', fail: 'Das hat nicht geklappt. Prüfen Sie die Verbindung.',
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

async function send(path, body, type = 'application/json') {
  const res = await demoApp.fetch(`${api}${path}`, body ? { method: 'POST', headers: { 'content-type': type }, body: type === 'application/json' ? JSON.stringify(body) : body } : {})
  const out = await res.json()
  if (!res.ok) throw Object.assign(new Error(out.error), { status: res.status, demoEmail: out.demoEmail })
  return out
}
async function call(path = '', body, type) {
  try { return await send(`/couple${path}`, body, type) } catch (err) {
    if (err.message === 'login' && inv) location.reload() // signed out in another tab, or the address changed
    throw err
  }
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

// A name, a number and a few notes. Everything the guests typed goes in as plain text.
const row = (name, value, notes, ...actions) => el('article', {}, el('strong', { textContent: name }), el('span', { textContent: value }), ...notes.filter(Boolean).map(textContent => el('small', { textContent })), ...actions)
const change = (path, input) => call(path, input).then(out => { inv = out; drawReplies(); return true }, err => { toast(t[err.message] ?? t.fail); return false })
const answer = r => r.coming ? r.guests : t.no
const remover = r => removeButton(`${t.remove}: ${r.name}`, () => confirm(t.ask(r.name)) && change('/remove', { id: r.id }))

function waitingRow(r) {
  const pick = el('select', { ariaLabel: t.belongs(r.name) }, new Option(t.newOnList, ''),
    ...inv.families.toSorted((a, b) => a.name.localeCompare(b.name)).map(f => new Option(f.replied ? `${f.name} (${t.replaces})` : f.name, f.id)))
  pick.value = r.suggest ?? ''
  return row(r.name, answer(r), [r.note], el('div', { className: 'actions' }, pick,
    el('button', { className: 'btn primary', textContent: t.accept, onclick: () => change('/accept', { id: r.id, family: pick.value }) })), remover(r))
}
function repliedRow(r) {
  const f = inv.families.find(f => f.id === r.family)
  return row(r.name, answer(r), [r.note, f && f.name !== r.name && t.listed(f.name), f?.guests && r.guests > f.guests && t.invited(f.guests)], remover(r))
}
const silentRow = f => row(f.name, f.guests ?? '', [], removeButton(`${t.remove}: ${f.name}`, () => confirm(t.askUnlist(f.name)) && change('/unlist', { id: f.id })))
function drawReplies() {
  const list = inv.families, waiting = inv.replies.filter(r => r.waiting), counted = inv.replies.filter(r => !r.waiting), silent = list.filter(f => !f.replied)
  const no = counted.filter(r => !r.coming).length
  $('count').textContent = t.count(inv.coming)
  $('count-more').textContent = list.length ? t.listMore(list.length - silent.length, list.length, no) : `${counted.length ? t.more(counted.length, no) : t.none} ${t.noList}`
  const fill = (id, rows) => { $(id).replaceChildren(...rows); $(`${id}-box`).hidden = !rows.length }
  fill('waiting', waiting.toReversed().map(waitingRow))
  $('clear').hidden = waiting.length < 3
  fill('replied', counted.toReversed().map(repliedRow))
  fill('silent', silent.map(silentRow))
}
function speak({ lang, names }) {
  t = words[lang]
  document.documentElement.lang = lang; document.title = names
  for (const n of document.querySelectorAll('[data-t]')) n.textContent = t[n.dataset.t]
  $('heading').textContent = names
  $('lines').placeholder = t.example
}
function draw() {
  speak(inv)
  $('open').href = guestLink
  for (const k of ['names', 'date', 'replyBy', 'place', 'lang', 'message']) $(k).value = inv[k]
  $('events').replaceChildren(...inv.events.map(eventRow)); limitRows()
  $('photo-help').textContent = !inv.look ? '' : inv.look !== 'film' ? t.photoUnseen : inv.photo ? '' : t.photoNeeded
  $('photo-help').hidden = !$('photo-help').textContent
  $('deleted').hidden = !inv.deletedAfter
  if (inv.deletedAfter) $('deleted').textContent = t.deleted(inv.deletedAfter.split('-').reverse().join('.'))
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

$('guests-form').onsubmit = async e => {
  e.preventDefault()
  if (await change('/guests', { text: $('lines').value })) { $('lines').value = ''; $('add-guests').open = false; toast(t.added) }
}
$('excel').onchange = async e => {
  const file = e.target.files[0]
  if (!file) return
  try {
    const text = await readExcel(await file.arrayBuffer())
    if (!text) throw new Error('Empty sheet')
    $('lines').value = text; $('lines').focus(); toast(t.checkList)
  } catch (err) { console.error(err); toast(t.badExcel) }
  e.target.value = ''
}
$('clear').onclick = () => confirm(t.askClear(inv.waiting)) && change('/clear', {})
$('sign-out').onclick = () => send('/logout', {}).then(() => location.reload(), () => toast(t.fail))

$('ask').onsubmit = async e => {
  e.preventDefault()
  $('login-error').textContent = ''
  try {
    const { demoCode } = await send('/login', { email: $('email').value })
    $('demo-code').hidden = !demoCode; $('demo-code').textContent = demoCode ? t.demoCode(demoCode) : ''
    $('ask').hidden = true; $('enter').hidden = false; $('code').value = ''; $('code').focus()
  } catch { $('login-error').textContent = t.fail }
}
$('again').onclick = () => { $('login-error').textContent = ''; $('enter').hidden = true; $('ask').hidden = false; $('email').focus() }
$('enter').onsubmit = async e => {
  e.preventDefault()
  $('login-error').textContent = ''
  try { await send('/login/code', { email: $('email').value, code: $('code').value }); await open() } catch (err) { $('login-error').textContent = err.message === 'code' ? t.badCode : t.fail }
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
async function open() {
  inv = await call()
  draw(); $('login').hidden = true; $('app').hidden = false
  $('add-guests').open = !inv.families.length
}
open().catch(async err => {
  if (err.message === 'login') {
    try { speak(await send('')); $('email').value = err.demoEmail ?? ''; $('login').hidden = false; return } catch (e) { err = e }
  }
  const text = err.message === 'missing' ? 'missing' : 'fail'
  $('heading').textContent = 'Digital Box'
  $('blocked').textContent = `${words.mk[text]} ${words.en[text]}`
  $('blocked').hidden = false
})
