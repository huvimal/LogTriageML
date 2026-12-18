import { describe, expect, test } from 'vitest'
import { cut, parse, tokenize } from '../src/engine/parse'
import { read } from '../src/engine/read'
import { surprise, timeline, triage, values } from '../src/engine/triage'
import { sample } from '../src/sample'

test.each([
  ['Connection from 10.0.0.1:22 closed', 'Connection from <*> closed'], ['uid=0 euid=12', 'uid = <*> euid = <*>'], ['Deleted /var/log/app.log in 12.5 ms', 'Deleted <*> in <*> ms'],
  ['block blk_-695229 ok', 'block <*> ok'], ['job 550e8400-e29b-41d4-a716-446655440000 done', 'job <*> done'], ['error in feed', 'error in feed'],
])('values are found: %s', (text, want) => expect(tokenize(text).join(' ')).toBe(want))
test('the original values are kept', () => expect(cut('GET /api/a/1?x=2&y=3 took 12ms').raw).toEqual(['GET', '/api/a/1?x=2&y=3', 'took', '12ms']))
test('odd characters do not break a line', () => { expect(cut('a \ue100 b').raw).toEqual(['a', 'b']); expect(cut('').tokens).toEqual(['']) })
test('one statement gives one pattern, whatever its values', () => {
  const out = parse([...['anna', 'bob', 'carl', 'dung', 'eve'].map((n) => `User ${n} signed in from 1.2.3.4`), 'Disk full on sda', 'Disk full on sdb'])
  expect(out.map((t) => t.rows)).toEqual(expect.arrayContaining([[0, 1, 2, 3, 4]]))
})

describe('reading', () => {
  test.each([['2026-12-18 08:00:01,250 INFO a', Date.UTC(2026, 11, 18, 8, 0, 1, 250)], ['1.2.3.4 - - [18/Dec/2026:08:00:01 +0700] "GET /"', Date.UTC(2026, 11, 18, 8, 0, 1)], ['Dec  8 08:00:01 host sshd: x', Date.UTC(2000, 11, 8, 8, 0, 1)], ['no time here', null]])('time: %s', (line, want) => expect(read(line)[0]!.time).toBe(want))
  test('a stack trace belongs to its error', () => {
    const out = read('2026-12-18 08:00:01 ERROR boom\n    at f (a.ts:1)\nCaused by: x\n\n2026-12-18 08:00:02 INFO fine')
    expect(out).toHaveLength(2); expect(out[0]).toMatchObject({ level: 'error', line: 1 }); expect(out[0]!.text).toContain('Caused by'); expect(out[1]).toMatchObject({ level: 'other', line: 5 })
  })
})

describe('comparing', () => {
  const now = read(sample(true)), usual = read(sample(false)), found = triage(now, usual)
  test('the planted fault comes first', () => {
    expect(found[0]).toMatchObject({ state: 'new', level: 'error' }); expect(found[0]!.tokens.join(' ')).toContain('Charge for order <*> failed')
    expect(found.filter((f) => f.state === 'new')).toHaveLength(2)
    expect(found.filter((f) => f.state === 'more').map((f) => f.tokens.join(' ')).join()).toContain('Slow request')
  })
  test('every message is counted once', () => expect(found.reduce((n, f) => n + f.rows.length, 0)).toBe(now.length))
  test('a log compared with itself shows nothing new', () => expect(new Set(triage(usual, usual).map((f) => f.state))).toEqual(new Set(['same'])))
  test('the fault starts late in the hour', () => { const t = timeline(found[0]!.rows, now, 10); expect(t.slice(0, 4)).toEqual([0, 0, 0, 0]); expect(t.reduce((a, b) => a + b)).toBe(found[0]!.rows.length) })
  test('values are counted by place', () => expect(values(found[0]!, now).map((v) => v.name)).toEqual(['order', 'after']))
  test('small counts are not a surprise', () => { expect(surprise(2, 1, 100, 100)).toBeLessThan(10.8); expect(surprise(60, 10, 100, 100)).toBeGreaterThan(10.8) })
})
