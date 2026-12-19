import { useEffect, useMemo, useRef, useState } from 'react'
import { ANY } from './engine/parse'
import { read, type Entry } from './engine/read'
import { timeline, triage, values, type Finding } from './engine/triage'
import { texts, type Lang } from './i18n'
import { sample } from './sample'

type Log = { name: string; text: string }
const firstLang = (): Lang => ((new URLSearchParams(location.search).get('lang') ?? navigator.language).startsWith('en') ? 'en' : 'vi')
const samples = (): [Log, Log] => [{ name: 'shop-18-12.log', text: sample(true) }, { name: 'shop-17-12.log', text: sample(false) }]
const CELLS = 48

export default function App() {
  const [lang, setLang] = useState(firstLang), t = texts[lang]
  const [logs, setLogs] = useState<[Log | null, Log | null]>(samples)
  const [pasting, setPasting] = useState<0 | 1 | null>(null), [draft, setDraft] = useState(''), [problem, setProblem] = useState(false), [find, setFind] = useState(''), [over, setOver] = useState<0 | 1 | null>(null)
  useEffect(() => { document.documentElement.lang = lang; document.title = `LogTriage: ${t.title}` }, [lang, t])

  const now = useMemo(() => read(logs[0]?.text ?? ''), [logs[0]]), usual = useMemo(() => read(logs[1]?.text ?? ''), [logs[1]])
  const found = useMemo(() => triage(now, usual), [now, usual])
  const shown = found.filter((f) => !find || f.tokens.join(' ').toLowerCase().includes(find.toLowerCase()))
  const put = (at: 0 | 1, log: Log | null) => setLogs((old) => (at ? [old[0], log] : [log, old[1]]))
  const open = async (at: 0 | 1, file?: File) => {
    if (!file) return
    try {
      if (file.size > 60e6) throw new Error()
      const text = await file.text()
      if (!text.trim() || text.slice(0, 2000).includes('\0')) throw new Error()
      put(at, { name: file.name, text }); setProblem(false)
    } catch { setProblem(true) }
  }
  const csv = () => {
    const cell = (v: string | number) => `"${String(v).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`
    const rows = [['state', 'count', 'usual_count', 'level', 'pattern'], ...found.map((f) => [f.state, f.rows.length, f.before, f.level, f.tokens.join(' ')])]
    const a = document.createElement('a'), url = URL.createObjectURL(new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }))
    a.href = url; a.download = 'log-patterns.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const groups = (usual.length ? (['new', 'more', 'same', 'gone'] as const) : (['same'] as const)).map((state) => ({ state, list: shown.filter((f) => f.state === state) })).filter((g) => g.list.length)

  return (
    <div className="paper">
      <header>
        <div className="bar"><strong>LogTriage</strong><button className="link" lang={t.switchTo} onClick={() => setLang(t.switchTo)}>{t.switch}</button></div>
        <h1>{t.title}</h1><p className="lead">{t.lead}</p>
        <div className="trays">{([0, 1] as const).map((at) => (
          <section key={at} aria-label={at ? t.usual : t.now} className={over === at ? 'tray over' : 'tray'} onDragOver={(e) => { e.preventDefault(); setOver(at) }} onDragLeave={() => setOver(null)} onDrop={(e) => { e.preventDefault(); setOver(null); void open(at, e.dataTransfer.files[0]) }}>
            <h2>{at ? t.usual : t.now}{at === 1 && <small>{t.optional}</small>}</h2>
            {over === at ? <p>{t.drop}</p> : logs[at] ? <p><b>{logs[at].name}</b> {t.lines((at ? usual : now).length)}</p> : <p>{t.drop}</p>}
            <p className="acts"><Pick label={t.open} id={`file${at}`} onFile={(f) => void open(at, f)} /><button onClick={() => { setPasting(at); setDraft('') }}>{t.paste}</button>{logs[at] && <button className="link" onClick={() => put(at, null)}>{t.clear}</button>}</p>
            {pasting === at && <form onSubmit={(e) => { e.preventDefault(); if (draft.trim()) put(at, { name: t.paste, text: draft }); setPasting(null) }}><textarea autoFocus aria-label={t.paste} rows={6} value={draft} onChange={(e) => setDraft(e.target.value)} /><button className="solid">{t.use}</button> <button type="button" className="link" onClick={() => setPasting(null)}>{t.cancel}</button></form>}
          </section>))}
        </div>
        {problem && <p role="alert" className="problem">{t.problem}</p>}
        <p className="private">{t.private} {!logs[0] && <button className="link" onClick={() => setLogs(samples())}>{t.sample}</button>}</p>
      </header>

      {now.length > 0 && <main>
        <div className="tools"><p>{t.summary(now.length, found.filter((f) => f.rows.length).length)}</p><input type="search" aria-label={t.search} placeholder={t.search} value={find} onChange={(e) => setFind(e.target.value)} /><button className="link" onClick={csv}>{t.csv}</button></div>
        {!usual.length && <p className="hint">{t.noUsual}</p>}
        {!groups.length && <p className="hint">{t.none}</p>}
        {groups.map(({ state, list }) => (
          <section key={state} className={`group ${state}`} aria-label={usual.length ? t.states[state] : t.all}>
            <h2>{usual.length ? t.states[state] : t.all} <span>{list.length}</span></h2>{usual.length > 0 && t.hints[state] && <p className="hint">{t.hints[state]}</p>}
            <ul>{list.map((f) => <Row key={f.id} f={f} now={now} usual={usual} t={t} />)}</ul>
          </section>))}
      </main>}
      <footer><a href="https://github.com/huvimal/LogTriageML">{t.code}</a></footer>
    </div>
  )
}

function Pick({ label, id, onFile }: { label: string; id: string; onFile: (f?: File) => void }) {
  const input = useRef<HTMLInputElement>(null)
  return <><button onClick={() => input.current!.click()}>{label}</button><input ref={input} data-testid={id} type="file" hidden onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = '' }} /></>
}

function Row({ f, now, usual, t }: { f: Finding; now: Entry[]; usual: Entry[]; t: (typeof texts)['vi'] }) {
  const [open, setOpen] = useState(false)
  const counts = useMemo(() => timeline(f.rows, now, CELLS), [f, now]), most = Math.max(...counts, 1)
  const details = useMemo(() => (open ? values(f, now) : []), [open, f, now]), first = f.rows.length ? now[f.rows[0]!]! : null
  return (
    <li className={f.level}>
      <button className="row" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="count">{(f.rows.length || f.before).toLocaleString(t.locale)}</span>
        <svg className="time" viewBox={`0 0 ${CELLS * 3} 24`} role="img" aria-label={t.when} preserveAspectRatio="none">{counts.map((c, i) => c > 0 && <rect key={i} x={i * 3} width="2.2" y={24 - Math.max(2, (c / most) * 24)} height={Math.max(2, (c / most) * 24)} />)}</svg>
        <span className="pattern"><Pattern tokens={f.tokens} /></span>
        <span className="note">{[t.level[f.level], f.state === 'more' && t.times(f.ratio)].filter(Boolean).join(', ')}</span>
      </button>
      {open && <div className="inside">
        {first && <><h3>{t.example} <small>{t.line} {first.line}</small></h3><pre>{first.text}</pre></>}
        {details.length > 0 && <dl>{details.map((v) => <div key={v.place}><dt>{v.name || ANY}</dt><dd>{v.top.map(([value, n]) => <span key={value}><code>{value}</code> {n.toLocaleString(t.locale)}</span>)}{v.distinct > v.top.length && <em>{t.more(v.distinct - v.top.length)}</em>}</dd></div>)}</dl>}
        {usual.length > 0 && <p>{t.before(f.before)}</p>}
      </div>}
    </li>
  )
}

/** The fixed words of a pattern as text, its open places as gaps. */
function Pattern({ tokens }: { tokens: string[] }) {
  return <>{tokens.map((x, i) => {
    const gap = i > 0 && !/^[,;:=)\]}]$/.test(x) && !/^[=([{]$/.test(tokens[i - 1]!)
    return <span key={i}>{gap && ' '}{x === ANY ? <i aria-label={ANY}>{'\u2003\u2002'}</i> : x}</span>
  })}</>
}
