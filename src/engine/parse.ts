/** Groups log lines that were printed by the same statement, after the Drain algorithm (He et al., 2017), with one setting for every kind of log. */
export const ANY = '<*>'
export interface Template { id: number; tokens: string[]; rows: number[] }

const VALUES: RegExp[] = [
  /(?<![\w])(?:[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12})(?![\w])/gi, // UUID
  /(?<![\w.])(?:\d{1,3}\.){3}\d{1,3}(?::\d+)?(?![\w])/g, // address
  /(?<![\w])(?:[\w-]+\.){2,}[a-z]{2,}(?::\d+)?(?![\w(])/gi, // host name
  /(?<![\w])(?:\/[\w.+@%~-]+){2,}\/?(?:\?[^\s"']*)?/g, // path, with its query
  /(?<![\w])(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)(?![\w])/g,
  /(?<![\w])0x[0-9a-f]+(?![\w])/gi,
  /(?<![\w])(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{6,}(?![\w])/gi, // long hexadecimal
  /(?<![\w])\w+_-?\d{3,}\w*/g, // blk_123, job_2015
  /(?<![A-Za-z_])[-+]?\d+(?:[.,:/]\d+)*(?![A-Za-z_]{3,})/g, // number, clock, date
]

const HELD = 0xe100
/** Splits a message into words and keeps what stood in each value's place. Signs such as = : , ( ) stay apart, so "uid=0" keeps "uid". */
export function cut(message: string): { tokens: string[]; raw: string[] } {
  const held: string[] = []
  const restore = (t: string): string => t.replace(/[\ue100-\uf8ff]/g, (c) => restore(held[c.charCodeAt(0) - HELD] ?? ''))
  let text = message.slice(0, 4000).replace(/[\ue000-\uf8ff]/g, ' ')
  for (const value of VALUES) text = text.replace(value, (m) => String.fromCharCode(HELD + held.push(m) - 1))
  const words = text.replace(/([=:,;()[\]{}"'|])/g, ' $1 ').trim().split(/\s+/)
  return { tokens: words.map((t) => (/[\ue100-\uf8ff]/.test(t) ? ANY : t)), raw: words.map(restore) }
}
export const tokenize = (message: string) => cut(message).tokens

const isValue = (t: string) => t === ANY || /\d/.test(t)
const isSign = (t: string) => /^[^\p{L}\p{N}<]+$/u.test(t)

/** Share of fixed places that agree. Signs say little about a message: they must match but do not count. */
function same(a: string[], b: string[]): { score: number; values: number } {
  let hit = 0, words = 0, values = 0
  for (let i = 0; i < a.length; i++) {
    if (isSign(a[i]!)) { if (a[i] !== b[i]) return { score: 0, values: 0 } }
    else if (a[i] === ANY) values++
    else { words++; if (a[i] === b[i]) hit++ }
  }
  return { score: words ? hit / words : values ? 1 : 0, values }
}

/** Chosen on six of the sixteen benchmark systems. See bench/run.ts. */
export const SETTINGS = { similar: 0.7, depth: 4, words: 5 }

export class Parser {
  readonly templates: Template[] = []
  private shelves = new Map<string, Template[]>()
  constructor(private settings = SETTINGS) {}

  add(message: string, row: number): Template {
    const tokens = tokenize(message), words = tokens.filter((t) => !isSign(t))
    const key = `${tokens.length} ${words.slice(0, this.settings.depth).map((t) => (isValue(t) ? ANY : t)).join(' ')}`
    let shelf = this.shelves.get(key)
    if (!shelf) this.shelves.set(key, (shelf = []))
    let best: Template | null = null, top = { score: 0, values: 0 }
    for (const t of shelf) { const s = same(t.tokens, tokens); if (s.score > top.score || (s.score === top.score && s.values > top.values)) { top = s; best = t } }
    if (best && top.score >= this.settings.similar) {
      best.rows.push(row)
      best.tokens.forEach((t, i) => { if (t !== tokens[i]) best!.tokens[i] = ANY })
      return best
    }
    const made = { id: this.templates.length, tokens, rows: [row] }
    this.templates.push(made); shelf.push(made)
    return made
  }
}

/** Joins templates that are equal once runs of values count as one: "users a , b" and "users a". */
function join(templates: Template[]): Template[] {
  const merged = new Map<string, Template>()
  for (const t of templates) {
    const key = t.tokens.join(' ').replace(/ [([{](?: <\*>)? [)\]}]/g, '').replace(/<\*>(?:(?: [^\p{L}\p{N}<\s]+)* <\*>)+/gu, ANY), there = merged.get(key)
    if (there) there.rows = there.rows.concat(t.rows); else merged.set(key, { ...t, rows: [...t.rows] })
  }
  return [...merged.values()].map((t, id) => ({ ...t, id, rows: t.rows.sort((a, b) => a - b) }))
}

/** Joins patterns that differ in one word only, when many words stand in that place: "User anna signed in", "User bob signed in". */
function fold(templates: Template[], least: number): Template[] {
  const groups = new Map<string, Template[]>()
  for (const t of templates) {
    if (t.tokens.filter((x) => x !== ANY && !isSign(x)).length < 4) continue
    t.tokens.forEach((x, i) => {
      if (x === ANY || isSign(x)) return
      const key = t.tokens.map((y, n) => (n === i ? '\0' : y)).join(' '), g = groups.get(key)
      if (g) g.push(t); else groups.set(key, [t])
    })
  }
  const gone = new Set<Template>(), made: Template[] = []
  for (const [key, list] of [...groups].filter(([, g]) => g.length >= least).sort((a, b) => b[1].length - a[1].length)) {
    const free = list.filter((t) => !gone.has(t))
    if (free.length < least) continue
    free.forEach((t) => gone.add(t))
    made.push({ id: 0, tokens: key.split(' ').map((x) => (x === '\0' ? ANY : x)), rows: free.flatMap((t) => t.rows) })
  }
  return [...templates.filter((t) => !gone.has(t)), ...made]
}

export function parse(messages: string[], settings = SETTINGS): Template[] {
  const parser = new Parser(settings)
  messages.forEach((m, i) => parser.add(m, i))
  return join(fold(parser.templates, settings.words))
}

