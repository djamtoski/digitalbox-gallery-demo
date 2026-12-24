// Reads the first sheet of an .xlsx file in the browser, so the guest list never has to be uploaded as a file.
// An .xlsx is a ZIP of XML files. Returns one line per row, with tabs between the cells, just like pasting from Excel.
async function unzip(buffer) {
  const view = new DataView(buffer), bytes = new Uint8Array(buffer), files = new Map()
  let end = buffer.byteLength - 22
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--
  if (end < 0) throw new Error('Not an .xlsx file')
  let at = view.getUint32(end + 16, true)
  for (let n = view.getUint16(end + 10, true); n > 0; n--) {
    const nameLength = view.getUint16(at + 28, true)
    files.set(new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameLength)), { method: view.getUint16(at + 10, true), size: view.getUint32(at + 20, true), start: view.getUint32(at + 42, true) })
    at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true)
  }
  return async name => {
    const f = files.get(name)
    if (!f) return ''
    const from = f.start + 30 + view.getUint16(f.start + 26, true) + view.getUint16(f.start + 28, true)
    const data = new Blob([bytes.subarray(from, from + f.size)])
    return new Response(f.method === 8 ? data.stream().pipeThrough(new DecompressionStream('deflate-raw')) : data).text()
  }
}
const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }
const plain = xml => xml.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, dec, name) => name ? named[name] ?? all : String.fromCodePoint(hex ? parseInt(hex, 16) : Number(dec)))
const tags = (xml, name) => [...xml.matchAll(new RegExp(`<(?:\\w+:)?${name}(?=[\\s/>])([^>]*?)(?:/>|>([\\s\\S]*?)</(?:\\w+:)?${name}>)`, 'g'))].map(m => ({ attrs: m[1], inner: m[2] ?? '' }))
const attr = (attrs, name) => plain(attrs.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1] ?? '')
const textOf = xml => tags(xml.replace(/<(?:\w+:)?rPh[\s>][\s\S]*?<\/(?:\w+:)?rPh>/g, ''), 't').map(t => plain(t.inner)).join('')

export async function readExcel(buffer) {
  const file = await unzip(buffer)
  const first = tags(await file('xl/workbook.xml'), 'sheet')[0]
  if (!first) throw new Error('No sheet found')
  const target = attr(tags(await file('xl/_rels/workbook.xml.rels'), 'Relationship').find(r => attr(r.attrs, 'Id') === attr(first.attrs, 'r:id'))?.attrs ?? '', 'Target')
  const shared = tags(await file('xl/sharedStrings.xml'), 'si').map(s => textOf(s.inner))
  const sheet = await file(target.startsWith('/') ? target.slice(1) : `xl/${target}`)
  return tags(sheet, 'row').map(row => {
    const cells = []
    for (const c of tags(row.inner, 'c')) {
      const letters = attr(c.attrs, 'r').replace(/\d/g, ''), type = attr(c.attrs, 't')
      const at = letters ? [...letters].reduce((n, l) => n * 26 + l.charCodeAt(0) - 64, 0) - 1 : cells.length
      const value = plain(tags(c.inner, 'v')[0]?.inner ?? '')
      if (at < 50) cells[at] = (type === 's' ? shared[Number(value)] ?? '' : type === 'inlineStr' ? textOf(c.inner) : value).replace(/\s+/g, ' ').trim()
    }
    return Array.from(cells, c => c ?? '').join('\t').trimEnd()
  }).filter(line => line.trim()).join('\n')
}
