export type Level = 'error' | 'warn' | 'other'
export interface Entry { time: number | null; level: Level; text: string; line: number; message: string }

const MONTHS = 'JanFebMarAprMayJunJulAugSepOctNovDec'
type Clock = [pattern: RegExp, read: (m: RegExpExecArray) => number]
const utc = (y: number, mo: number, d: number, h: string, mi: string, s: string, ms = '0') => Date.UTC(y, mo, d, +h, +mi, +s, Math.round(+`0.${ms}` * 1000))
const CLOCKS: Clock[] = [
  [/(\d{4})[-/](\d{2})[-/](\d{2})[T ](\d{2}):(\d{2}):(\d{2})(?:[.,](\d+))?(?:Z|[+-]\d{2}:?\d{2})?/, (m) => utc(+m[1]!, +m[2]! - 1, +m[3]!, m[4]!, m[5]!, m[6]!, m[7])],
  [/(\d{2})\/([A-Z][a-z]{2})\/(\d{4}):(\d{2}):(\d{2}):(\d{2})(?: [+-]\d{4})?/, (m) => utc(+m[3]!, MONTHS.indexOf(m[2]!) / 3, +m[1]!, m[4]!, m[5]!, m[6]!)],
  [/(?:[A-Z][a-z]{2} )?([A-Z][a-z]{2}) {1,2}(\d{1,2}) (\d{2}):(\d{2}):(\d{2})(?:\.(\d+))?(?: (\d{4}))?/, (m) => utc(m[7] ? +m[7] : 2000, MONTHS.indexOf(m[1]!) / 3, +m[2]!, m[3]!, m[4]!, m[5]!, m[6])],
  [/(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})\.(\d{3})/, (m) => utc(2000, +m[1]! - 1, +m[2]!, m[3]!, m[4]!, m[5]!, m[6])],
  [/(\d{2}):(\d{2}):(\d{2})(?:[.,](\d+))?/, (m) => utc(2000, 0, 1, m[1]!, m[2]!, m[3]!, m[4])],
]
const CONTINUED = /^(?:\s+\S|at\s|Caused by:|Traceback|\.\.\. \d+ more|[}\])])/

/** One entry a message. Indented lines and stack traces belong to the message above them. */
export function read(text: string): Entry[] {
  const out: Entry[] = []
  let clock: Clock | undefined
  text.split(/\r?\n/).forEach((raw, i) => {
    if (!raw.trim()) return
    const last = out.at(-1)
    if (last && CONTINUED.test(raw)) { last.text += `\n${raw}`; return }
    const head = raw.slice(0, 60)
    let m = clock?.[0].exec(head)
    if (!m) { const found = CLOCKS.find(([p]) => p.test(head)); if (found) { clock = found; m = found[0].exec(head) } }
    const at = m && m.index < 25 ? m : null, rest = at ? `${raw.slice(0, at.index)} ${raw.slice(at.index + at[0].length)}` : raw
    const start = rest.slice(0, 160)
    const level: Level = /\b(?:ERROR|ERR|FATAL|CRITICAL|SEVERE|PANIC|Exception)\b|"level":\s*"(?:error|fatal)|\[(?:error|crit|alert|emerg)\]/.test(start) ? 'error' : /\bWARN(?:ING)?\b|"level":\s*"warn|\[warn\]/.test(start) ? 'warn' : 'other'
    const time = at ? clock![1](at) : null
    out.push({ time: Number.isNaN(time) ? null : time, level, text: raw, line: i + 1, message: rest.replace(/^[\s\[\]"|-]+/, '') })
  })
  return out
}
