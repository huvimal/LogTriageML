/** Grouping accuracy on Loghub: a line counts as right when its group holds exactly the lines that people gave the same template. */
import { writeFileSync } from 'node:fs'
import { parse } from '../src/engine/parse'
import { systems } from './data'

/** Settings and rules were worked out on these six. The other ten were scored afterwards: once, then again after one more rule was tuned on these six. */
const DEV = new Set(['Android', 'BGL', 'Hadoop', 'Linux', 'OpenStack', 'Zookeeper'])
/** Drain, the usual choice, as reported by github.com/logpai/logparser/tree/main/logparser/Drain. It was tuned for each system separately. */
const DRAIN: Record<string, number> = { HDFS: 0.998, Hadoop: 0.948, Spark: 0.92, Zookeeper: 0.967, BGL: 0.963, HPC: 0.887, Thunderbird: 0.955, Windows: 0.997, Linux: 0.69, Android: 0.911, HealthApp: 0.78, Apache: 1, Proxifier: 0.527, OpenSSH: 0.788, OpenStack: 0.733, Mac: 0.787 }
/** Drain3 with its default settings on the same lines, from bench/score_drain3.py. */
const DRAIN3: Record<string, number> = { Android: 0.605, Apache: 1.0, BGL: 0.969, HDFS: 0.998, HPC: 0.741, Hadoop: 0.954, HealthApp: 0.576, Linux: 0.684, Mac: 0.715, OpenSSH: 0.718, OpenStack: 0.309, Proxifier: 0.025, Spark: 0.922, Thunderbird: 0.955, Windows: 0.571, Zookeeper: 0.967 }

export function accuracy(events: string[], groups: number[][]): number {
  const size = new Map<string, number>()
  for (const e of events) size.set(e, (size.get(e) ?? 0) + 1)
  let right = 0
  for (const g of groups) { const e = events[g[0]!]!; if (g.length === size.get(e) && g.every((r) => events[r] === e)) right += g.length }
  return right / events.length
}
const mean = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length
const all = systems().map((s) => ({ ...s, dev: DEV.has(s.name), templates: parse(s.messages) })).map((s) => ({ ...s, score: accuracy(s.events, s.templates.map((t) => t.rows)) }))
const row = (s: (typeof all)[number]) => `| ${s.name} | ${new Set(s.events).size} | ${s.templates.length} | ${(100 * s.score).toFixed(1)}% | ${(100 * DRAIN3[s.name]!).toFixed(1)}% | ${(100 * DRAIN[s.name]!).toFixed(1)}% |`
const block = (dev: boolean) => { const list = all.filter((s) => s.dev === dev); return `| System | Templates by people | Templates found | LogTriage | Drain3, defaults | Drain, tuned |\n| --- | ---: | ---: | ---: | ---: | ---: |\n${list.map(row).join('\n')}\n| **Mean** | | | **${(100 * mean(list.map((s) => s.score))).toFixed(1)}%** | **${(100 * mean(list.map((s) => DRAIN3[s.name]!))).toFixed(1)}%** | **${(100 * mean(list.map((s) => DRAIN[s.name]!))).toFixed(1)}%** |` }

const lines = all.flatMap((s) => s.messages), big = Array.from({ length: 10 }, () => lines).flat(), start = performance.now()
parse(big)
const speed = big.length / (performance.now() - start)

const report = `# Results

Grouping accuracy on [Loghub](https://github.com/logpai/loghub): 16 systems, 2,000 lines each, with templates labelled by people. A line is right only when its group holds exactly the same lines as theirs. LogTriage and Drain3 use one setting for every system. The last column is the result published by the [logparser project](https://github.com/logpai/logparser/tree/main/logparser/Drain#benchmark), where settings were chosen for each system.

## Ten systems not used during development

${block(false)}

## Six systems used during development

${block(true)}

Speed: about ${Math.round(speed / 5) * 5 || 1},000 lines a second on the machine that ran this, measured on ${big.length.toLocaleString('en')} lines.
`
console.log(report)
if (process.argv.includes('--save')) writeFileSync(new URL('../reports/benchmark.md', import.meta.url), report)
