import { ANY, cut, parse, type Template } from './parse'
import type { Entry, Level } from './read'

export interface Finding { id: number; tokens: string[]; rows: number[]; before: number; level: Level; state: 'new' | 'more' | 'gone' | 'same'; /** How many times its usual share of the log. */ ratio: number }

/** Log-likelihood ratio: how surprising two counts are when both logs behave alike (Dunning, 1993). 10.8 is the 0.1% point. */
export function surprise(a: number, b: number, sizeA: number, sizeB: number): number {
  const e1 = (sizeA * (a + b)) / (sizeA + sizeB), e2 = (sizeB * (a + b)) / (sizeA + sizeB)
  return 2 * ((a ? a * Math.log(a / e1) : 0) + (b ? b * Math.log(b / e2) : 0))
}

/** Reads both logs with the same templates, so that a message counts as new only when the usual log never printed it. */
export function triage(now: Entry[], usual: Entry[] = []): Finding[] {
  const n = now.length, templates: Template[] = parse([...now, ...usual].map((e) => e.message))
  const out = templates.map((t): Finding => {
    const rows = t.rows.filter((r) => r < n), before = t.rows.length - rows.length
    const ratio = before && rows.length ? rows.length / n / (before / usual.length) : 0
    const state = !usual.length ? 'same' : !before ? 'new' : !rows.length ? 'gone' : ratio >= 2 && surprise(rows.length, before, n, usual.length) > 10.8 ? 'more' : 'same'
    const level = rows.some((r) => now[r]!.level === 'error') ? 'error' : rows.some((r) => now[r]!.level === 'warn') ? 'warn' : 'other'
    return { id: t.id, tokens: t.tokens, rows, before, level, state, ratio }
  })
  const weight = { error: 0, warn: 1, other: 2 }, group = { new: 0, more: 1, same: 2, gone: 3 }
  return out.sort((a, b) => group[a.state] - group[b.state] || (a.state === 'same' ? 0 : weight[a.level] - weight[b.level]) || b.rows.length - a.rows.length)
}

/** Counts over time in equal steps. Without times, steps follow the order of the lines. */
export function timeline(rows: number[], entries: Entry[], steps: number): number[] {
  const out = new Array<number>(steps).fill(0), timed = entries.every((e) => e.time !== null)
  let from = 0, to = entries.length
  if (timed) { from = Infinity; to = -Infinity; for (const e of entries) { from = Math.min(from, e.time!); to = Math.max(to, e.time!) } }
  for (const r of rows) out[Math.min(steps - 1, Math.floor((((timed ? entries[r]!.time! : r) - from) / (to - from || 1)) * steps))]!++
  return out
}

/** The values that stood in each open place of a template, most frequent first. */
export function values(f: Finding, entries: Entry[]): { place: number; name: string; top: [string, number][]; distinct: number }[] {
  const places = f.tokens.flatMap((t, i) => (t === ANY ? [i] : []))
  const counts = places.map(() => new Map<string, number>())
  for (const r of f.rows.slice(0, 5000)) {
    const { raw } = cut(entries[r]!.message)
    if (raw.length !== f.tokens.length) continue
    places.forEach((p, k) => counts[k]!.set(raw[p]!, (counts[k]!.get(raw[p]!) ?? 0) + 1))
  }
  return places.map((place, k) => ({ place, name: f.tokens.slice(0, place).filter((t) => /\p{L}{2}/u.test(t)).at(-1) ?? '', top: [...counts[k]!].sort((a, b) => b[1] - a[1]).slice(0, 4), distinct: counts[k]!.size })).filter((v) => v.distinct)
}
