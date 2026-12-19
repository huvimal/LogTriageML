import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/** Loghub by Zhu et al. (ISSRE 2023): 16 systems, 2,000 lines each, with templates labelled by hand. Downloaded when needed, not copied here. */
const dir = process.env.LOGHUB ?? join(import.meta.dirname, 'cache', 'loghub')
export function systems(): { name: string; messages: string[]; events: string[] }[] {
  if (!existsSync(dir)) execFileSync('git', ['clone', '-q', '--depth', '1', 'https://github.com/logpai/loghub', dir], { stdio: 'inherit' })
  return readdirSync(dir).filter((name) => existsSync(join(dir, name, `${name}_2k.log_structured.csv`))).map((name) => {
    const [head, ...rows] = csv(readFileSync(join(dir, name, `${name}_2k.log_structured.csv`), 'utf8'))
    const c = head!.indexOf('Content'), e = head!.indexOf('EventId')
    return { name, messages: rows.map((r) => r[c]!), events: rows.map((r) => r[e]!) }
  })
}
function csv(text: string): string[][] {
  const rows: string[][] = [[]]
  for (const m of text.trimEnd().matchAll(/(?:"((?:[^"]|"")*)"|([^,\r\n]*))(,|\r?\n|$)/g)) {
    rows.at(-1)!.push(m[1] === undefined ? m[2]! : m[1].replace(/""/g, '"'))
    if (m[3] === '') break
    if (m[3] !== ',') rows.push([])
  }
  return rows
}
