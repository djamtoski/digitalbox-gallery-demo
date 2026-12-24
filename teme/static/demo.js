// Demo only: plays the part of the gallery server inside the visitor's browser.
// Nothing is sent anywhere and the PIN protects nothing. The real app checks it on a server.
{
  const { base, sections, gallery } = globalThis.demoData
  const { addReply, cleanEmails, coupleAction, coupleView, demoInvite, editInvite, guestView, newKey, setLook, upgrade } = globalThis.demoInvites
  const KEY = 'dbx-teme-1'
  const items = new Map(sections.flatMap(s => s.items.map(i => [i.id, { ...i, section: s.name }])))
  const publicSections = sections.map(s => ({ name: s.name, items: s.items.map(({ grid, full, ...i }) => i) }))

  let memory = [{ ...gallery, pin: '120926', picks: [] }]
  try { memory = JSON.parse(localStorage.getItem(KEY)) ?? memory } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(memory)) } catch {} }
  let invites = structuredClone(globalThis.demoInvites.samples)
  // Read again before every request, so a reply sent in one tab is not lost when another tab saves.
  let saved = true
  const loadInvites = () => { if (saved) try { invites = JSON.parse(localStorage.getItem(`${KEY}-invites`)) ?? invites } catch {} invites.forEach(upgrade) }
  loadInvites()
  const saveInvites = () => { try { localStorage.setItem(`${KEY}-invites`, JSON.stringify(invites)); saved = true } catch { saved = false } }
  function reset() {
    loadInvites()
    try {
      for (const i of invites) localStorage.removeItem(`box-reply-${i.slug}`)
      for (const k of ['invites', 'lang']) localStorage.removeItem(`${KEY}-${k}`)
      sessionStorage.removeItem(`${KEY}-couples`)
    } catch {}
  }
  const inviteLinks = i => ({ slug: i.slug, names: i.names, date: i.date, lang: i.lang, look: i.look ?? '', photo: !!i.photo, emails: i.emails, coming: coupleView(i).coming, waiting: coupleView(i).waiting, replies: i.replies.length, coupleLink: `couple.html?i=${i.slug}` })
  // The real app emails the code. Here the page shows it, and signing in only lasts for this visit.
  const codes = {}, couples = new Set()
  try { for (const s of JSON.parse(sessionStorage.getItem(`${KEY}-couples`)) ?? []) couples.add(s) } catch {}
  const saveCouples = () => { try { sessionStorage.setItem(`${KEY}-couples`, JSON.stringify([...couples])) } catch {} }
  const asDataUrl = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob) })
  async function respondInvite(slug, action, init, data) {
    const inv = invites.find(i => i.slug === slug)
    if (!inv) return reply({ error: 'missing' }, 404)
    try {
      if (!action) return reply(guestView(inv))
      if (action === 'reply') { const { id } = addReply(inv, data); saveInvites(); return reply({ id }) }
      if (action === 'login') {
        if (!inv.emails.includes(data.email.trim().toLowerCase())) return reply({ ok: true })
        codes[slug] = newPin()
        return reply({ ok: true, demoCode: codes[slug] })
      }
      if (action === 'login/code') {
        if (!codes[slug] || data.code.replace(/\s/g, '') !== codes[slug]) return reply({ error: 'code' }, 401)
        delete codes[slug]; couples.add(slug); saveCouples()
        return reply({ ok: true })
      }
      if (action === 'logout') { couples.delete(slug); saveCouples(); return reply({ ok: true }) }
      if (!couples.has(slug)) return reply({ error: 'login', demoEmail: inv.emails[0] }, 401)
      if (action === 'couple/photo') inv.photo = await asDataUrl(init.body)
      else if (data && !coupleAction(inv, action, data)) return reply({ error: 'missing' }, 404)
      saveInvites()
      return reply(coupleView(inv))
    } catch (err) { return reply({ error: err.message }, err.status ?? 500) }
  }
  const opened = new Set()
  try { for (const s of JSON.parse(sessionStorage.getItem(KEY)) ?? []) opened.add(s) } catch {}
  const markOpen = slug => { opened.add(slug); try { sessionStorage.setItem(KEY, JSON.stringify([...opened])) } catch {} }

  const reply = (data, status = 200) => ({ ok: status < 400, status, json: async () => structuredClone(data) })
  const newPin = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e6).padStart(6, '0')
  const find = slug => memory.find(g => g.slug === slug)
  const view = ({ pin, picks, ...g }) => ({ ...g, hasPin: true, picks: picks.length })
  const apply = (g, d) => Object.assign(g, { title: d.title.trim().slice(0, 80), date: d.date, place: d.place, theme: d.theme, lang: d.lang, focus: Number(d.focus), coverId: d.coverId })

  async function respond(url, init = {}) {
    const path = url.replace(/^\/api\//, ''), data = typeof init.body === 'string' ? JSON.parse(init.body) : null
    loadInvites()
    let m
    if ((m = path.match(/^i\/([\w-]+)(?:\/(.+))?$/))) return respondInvite(m[1], m[2], init, data)
    if (path === 'studio/invites') {
      if (!data) return reply({ invites: invites.map(inviteLinks) })
      const inv = editInvite({ slug: `invite-${newKey().slice(0, 6)}`, emails: cleanEmails(data.emails), photo: '', families: [], replies: [] }, data)
      invites.unshift(setLook(inv, data.look)); saveInvites()
      return reply({ invite: inviteLinks(inv) }, 201)
    }
    if ((m = path.match(/^studio\/invites\/([\w-]+)(\/delete)?$/))) {
      const inv = invites.find(i => i.slug === m[1])
      if (!inv) return reply({ error: 'Not found' }, 404)
      if (m[2]) { invites = invites.filter(i => i !== inv); saveInvites(); return reply({ ok: true }) }
      if ('look' in data) setLook(inv, data.look)
      else { inv.emails = cleanEmails(data.emails); couples.delete(inv.slug); saveCouples() }
      saveInvites()
      return reply({ invite: inviteLinks(inv) })
    }
    if ((m = path.match(/^g\/([\w-]*)(?:\/(\w+))?$/))) {
      const g = find(m[1])
      if (!g) return reply({ error: 'Not found' }, 404)
      if (m[2] === 'open') { if (data.pin !== g.pin) return reply({ error: 'Wrong PIN' }, 401); markOpen(g.slug); return reply({ ok: true }) }
      if (m[2] === 'picks') { g.picks = g.picks.filter(p => p !== data.id); if (data.on) g.picks.push(data.id); save(); return reply({ picks: g.picks }) }
      const { pin, ...rest } = g
      return reply(opened.has(g.slug) ? { ...rest, locked: false, sections: publicSections } : { title: g.title, theme: g.theme, lang: g.lang, locked: true })
    }
    if (path === 'studio/galleries' && !data) return reply({ demo: true, galleries: memory.map(view), folders: [{ id: gallery.folderId, name: 'Ana & Marko 12.09.2026' }] })
    if (path === 'studio/galleries') {
      const pin = newPin(), g = { slug: `box-${crypto.getRandomValues(new Uint32Array(1))[0].toString(36)}`, folderId: gallery.folderId, pin, picks: [] }
      apply(g, data); memory.unshift(g); save()
      return reply({ gallery: view(g), pin }, 201)
    }
    if (path.startsWith('studio/folders/')) return reply({ sections: publicSections })
    if ((m = path.match(/^studio\/galleries\/([\w-]+)(?:\/(pin|picks|delete))?$/)) && find(m[1])) {
      const g = find(m[1])
      if (m[2] === 'picks') return reply({ names: [...items.values()].filter(i => g.picks.includes(i.id)).map(i => i.name) })
      if (m[2] === 'delete') { memory = memory.filter(o => o !== g); save(); return reply({ ok: true }) }
      if (m[2] === 'pin') { g.pin = newPin(); save(); return reply({ pin: g.pin }) }
      apply(g, data); save()
      return reply({ gallery: view(g) })
    }
    return reply({ error: 'This does not exist in the demo.' }, 404)
  }

  const slug = () => new URLSearchParams(location.search).get('g') ?? gallery.slug
  const media = (kind, id) => base + (kind === 'thumb' ? items.get(id).grid : items.get(id).full)
  const invite = () => new URLSearchParams(location.search).get('i') ?? demoInvite.slug
  const invitePhoto = s => { const p = invites.find(i => i.slug === s).photo; return p === 'sample' ? 'static/invite-sample.jpg' : p }
  globalThis.demoApp = { fetch: respond, reset, slug, media, invite, invitePhoto, link: s => new URL(`./?g=${s}`, location.href).href, inviteLink: s => new URL(`invite.html?i=${s}`, location.href).href }

  // A minimal ZIP writer. Photos are already compressed, so they are stored as they are.
  const table = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n })
  const crc = bytes => { let c = -1; for (const b of bytes) c = table[(c ^ b) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0 }
  function zip(files) {
    const parts = [], central = []
    let offset = 0
    for (const f of files) {
      const name = new TextEncoder().encode(f.name), sum = crc(f.bytes), n = f.bytes.length
      const common = [[2, 20], [2, 0x800], [2, 0], [2, 0], [2, 0x5d8f], [4, sum], [4, n], [4, n], [2, name.length], [2, 0]]
      parts.push(record([[4, 0x04034b50], ...common]), name, f.bytes)
      central.push(record([[4, 0x02014b50], [2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]]), name)
      offset += 30 + name.length + n
    }
    const size = central.reduce((n, p) => n + p.length, 0)
    return new Blob([...parts, ...central, record([[4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, offset], [2, 0]])], { type: 'application/zip' })
  }
  function record(fields) {
    const out = new DataView(new ArrayBuffer(fields.reduce((n, [w]) => n + w, 0)))
    let at = 0
    for (const [w, v] of fields) { w === 2 ? out.setUint16(at, v, true) : out.setUint32(at, v, true); at += w }
    return new Uint8Array(out.buffer)
  }
  async function bytesOf(item) {
    const res = await fetch(media('file', item.id))
    if (!res.ok) throw new Error(`Photo not available: ${res.status}`)
    return new Uint8Array(await res.arrayBuffer())
  }
  function give(blob, name) {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name })
    document.body.append(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 60_000)
  }
  function failed() {
    const t = document.getElementById('toast')
    t.textContent = 'The download did not work. Check your connection and try again.'; t.classList.add('on')
    setTimeout(() => t.classList.remove('on'), 4000)
  }
  document.addEventListener('click', async e => {
    const a = e.target.closest?.('a[href]')
    if (!a) return
    const href = a.getAttribute('href')
    try {
      if (a.id === 'v-save') {
        e.preventDefault()
        const item = [...items.values()].find(i => media('file', i.id) === href)
        give(new Blob([await bytesOf(item)], { type: item.mime }), item.name)
      } else if (href.includes('/zip?set=')) {
        e.preventDefault()
        const set = new URL(href, location.href).searchParams.get('set'), g = find(slug())
        const chosen = [...items.values()].filter(i => set === 'all' || (set === 'picks' ? g.picks.includes(i.id) : `section:${i.section}` === set))
        const files = await Promise.all(chosen.map(async i => ({ name: `${i.section}/${i.name}`, bytes: await bytesOf(i) })))
        give(zip(files), `${g.title} - Digital Box.zip`)
      }
    } catch (err) { console.error(err); failed() }
  })
}
