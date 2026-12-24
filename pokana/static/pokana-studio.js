// Sample only: a pretend sign-in and the studio's answers, all inside this browser. The real app checks Google accounts on a server.
{
  const KEY = 'dbx-pokana-studio', LIST = ['studio@example.com'], inner = demoApp.fetch
  let who = null, refused = null
  try { ({ who = null, refused = null } = JSON.parse(sessionStorage.getItem(KEY)) ?? {}) } catch {}
  const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ who, refused })) } catch {} }
  const answer = (data, status = 200) => ({ ok: status < 400, status, json: async () => data })
  const page = (name, slug) => new URL(`${name}.html?i=${slug}`, location.href).href
  // The same rule as the real app: 3 months after the wedding, or a year without a date, plus 14 days.
  function deletedAfter(date) {
    const d = new Date(date ? `${date}T12:00:00Z` : Date.now()), day = d.getUTCDate()
    d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + (date ? 3 : 12))
    d.setUTCDate(Math.min(day, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()))
    return new Date(Math.max(d, Date.now()) + 14 * 86_400_000).toISOString().slice(0, 10)
  }
  const full = i => ({ ...i, guestLink: page('invite', i.slug), coupleLink: page('couple', i.slug), deletedAfter: deletedAfter(i.date) })

  demoApp.fetch = async (url, init) => {
    const path = url.replace(/^\/api\/studio\//, '')
    if (path === 'logout') { who = refused = null; keep(); return answer({ ok: true }) }
    if (!who) return answer({ error: 'login', refused }, 401)
    const res = await inner(url, init), out = await res.json()
    if (out.invites) return answer({ email: who, problems: [], mail: true, invites: out.invites.map(full) })
    return answer(out.invite ? { invite: full(out.invite) } : out, res.status)
  }

  const choose = document.getElementById('choose')
  document.addEventListener('click', e => {
    if (e.target.closest('a[href="#sign-in"]')) { e.preventDefault(); choose.showModal() }
    const email = e.target.closest('[data-as]')?.dataset.as
    if (!email) return
    const fine = LIST.includes(email)
    who = fine ? email : null; refused = fine ? null : email; keep()
    history.replaceState(null, '', fine ? location.pathname : `${location.pathname}#wrong`)
    location.reload()
  })
  document.getElementById('sample-reset').onclick = () => {
    if (!confirm('Start over? Everything you created or changed in this sample is removed.')) return
    demoApp.reset(); location.reload()
  }
}
