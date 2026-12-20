import { useEffect, useMemo, useRef, useState } from 'react'
import { iso, pad, read, todayStr } from '../lib/tasksUtil'
import { Check, Download, Flame, Keyboard, Languages, Moon, Pause, Play, RotateCcw, Search, Sun, Timer, Target, Bookmark, X } from 'lucide-react'

const rank = { urgent: 0, high: 1, medium: 2, low: 3 }

/* ---------- Today ---------- */
export function TodayPage({ tasks, projects, t, onToggle, onFocus, onOpen, onAdd }) {
  const td = todayStr()
  const open = tasks.filter((x) => !x.completed)
  const sort = (a, b) => (rank[a.priority] ?? 2) - (rank[b.priority] ?? 2)
  const overdue = open.filter((x) => x.due_date && x.due_date < td).sort(sort)
  const due = open.filter((x) => x.due_date === td).sort(sort)
  const doneToday = read('clearday-done-log', []).filter((x) => x.d === td).length
  const total = overdue.length + due.length
  const pct = total + doneToday ? Math.round((doneToday / (total + doneToday)) * 100) : 0
  const pname = (id) => projects.find((p) => p.id === id)?.name
  const Row = ({ task }) => (
    <li className={`cd-today-row p-${task.priority || 'medium'}`}>
      <button className="cd-check" onClick={() => onToggle(task)} aria-label={t('done')}><Check size={15} /></button>
      <button className="cd-today-title" onClick={() => onOpen(task)}>{task.title}{pname(task.project_id) && <small>{pname(task.project_id)}</small>}</button>
      <span className={`priority-tag priority-${task.priority || 'medium'}`}>{task.priority || 'medium'}</span>
      <button className="cd-mini" onClick={() => onFocus(task)} title={t('focus')}><Target size={15} /> {t('focus')}</button>
    </li>
  )
  return (
    <section className="workspace-card cd-today">
      <div className="section-header">
        <div><h2>{t('todayTitle')}</h2><p>{new Intl.DateTimeFormat(document.documentElement.lang, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}</p></div>
        <div className="cd-ring" style={{ '--p': pct }} aria-label={`${pct}%`}><b>{pct}%</b></div>
      </div>
      {!total ? (
        <div className="empty-state"><h3>{t('clear')}</h3><p>{t('clearSub')}</p><button className="add-btn" onClick={onAdd}>{t('newTask')}</button></div>
      ) : (
        <>
          {overdue.length > 0 && <><h3 className="cd-group late">{t('overdue')} · {overdue.length}</h3><ul className="cd-list">{overdue.map((x) => <Row key={x.id} task={x} />)}</ul></>}
          {due.length > 0 && <><h3 className="cd-group">{t('dueToday')} · {due.length}</h3><ul className="cd-list">{due.map((x) => <Row key={x.id} task={x} />)}</ul></>}
        </>
      )}
    </section>
  )
}

/* ---------- Streak + weekly chart ---------- */
export function StreakPanel({ tasks, t }) {
  const { streak, best, week } = useMemo(() => {
    const days = new Set(read('clearday-done-log', []).map((x) => x.d))
    tasks.forEach((x) => { if (x.completed) { const d = (x.completed_at || x.updated_at || '').slice(0, 10); if (d) days.add(d) } })
    const has = (d) => days.has(iso(d))
    let s = 0; const c = new Date(); if (!has(c)) c.setDate(c.getDate() - 1)
    while (has(c)) { s++; c.setDate(c.getDate() - 1) }
    const sorted = [...days].sort(); let b = 0, run = 0, prev = null
    sorted.forEach((d) => { const cur = new Date(d); run = prev && Math.round((cur - prev) / 864e5) === 1 ? run + 1 : 1; b = Math.max(b, run); prev = cur })
    const counts = {}; read('clearday-done-log', []).forEach((x) => { counts[x.d] = (counts[x.d] || 0) + 1 })
    tasks.forEach((x) => { if (x.completed) { const d = (x.completed_at || x.updated_at || '').slice(0, 10); if (d && !read('clearday-done-log', []).some((l) => l.id === x.id)) counts[d] = (counts[d] || 0) + 1 } })
    const w = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return { d, n: counts[iso(d)] || 0 } })
    return { streak: s, best: Math.max(b, s), week: w }
  }, [tasks])
  const max = Math.max(1, ...week.map((x) => x.n))
  return (
    <section className="workspace-card cd-streak">
      <div className="cd-streak-top"><Flame size={26} /><div><strong>{streak}</strong><span>{t('streak')}</span></div><div className="cd-best">{t('best')}: {best} {t('days')}</div></div>
      <h3 className="cd-group">{t('week')}</h3>
      <div className="cd-bars">{week.map(({ d, n }) => <div key={iso(d)}><i style={{ height: `${(n / max) * 100}%` }} title={n} /><small>{new Intl.DateTimeFormat(document.documentElement.lang, { weekday: 'narrow' }).format(d)}</small></div>)}</div>
    </section>
  )
}

/* ---------- Command palette ---------- */
export function CommandPalette({ open, onClose, commands, t }) {
  const [q, setQ] = useState(''); const [i, setI] = useState(0); const ref = useRef(null)
  useEffect(() => { if (open) { setQ(''); setI(0); setTimeout(() => ref.current?.focus(), 30) } }, [open])
  const list = commands.filter((c) => c.label.toLowerCase().includes(q.toLowerCase())).slice(0, 9)
  if (!open) return null
  const run = (c) => { onClose(); c?.run() }
  return (
    <div className="cd-overlay" onMouseDown={onClose}>
      <div className="cd-palette" role="dialog" aria-label="Command palette" onMouseDown={(e) => e.stopPropagation()}>
        <div className="cd-palette-input"><Search size={18} /><input ref={ref} value={q} placeholder={t('search')} onChange={(e) => { setQ(e.target.value); setI(0) }}
          onKeyDown={(e) => { if (e.key === 'Escape') onClose(); else if (e.key === 'ArrowDown') { e.preventDefault(); setI((v) => Math.min(v + 1, list.length - 1)) } else if (e.key === 'ArrowUp') { e.preventDefault(); setI((v) => Math.max(v - 1, 0)) } else if (e.key === 'Enter') run(list[i]) }} /></div>
        <ul>{list.length ? list.map((c, n) => <li key={c.id}><button className={n === i ? 'on' : ''} onMouseEnter={() => setI(n)} onClick={() => run(c)}><span>{c.label}</span>{c.hint && <kbd>{c.hint}</kbd>}</button></li>) : <li className="none">{t('noResults')}</li>}</ul>
      </div>
    </div>
  )
}

export function ShortcutsHelp({ open, onClose, t }) {
  if (!open) return null
  const rows = [['N', t('newTask')], ['/', 'Search'], ['T', t('today')], ['F', t('focusTimer')], ['Ctrl/⌘ K', t('search')], ['?', t('shortcuts')]]
  return <div className="cd-overlay" onMouseDown={onClose}><div className="cd-palette cd-help" onMouseDown={(e) => e.stopPropagation()}><h3><Keyboard size={18} /> {t('shortcuts')}</h3><dl>{rows.map(([k, v]) => <div key={k}><dt><kbd>{k}</kbd></dt><dd>{v}</dd></div>)}</dl></div></div>
}

/* ---------- Pomodoro ---------- */
export function Pomodoro({ open, setOpen, tasks, taskId, setTaskId, t }) {
  const [mode, setMode] = useState('focus'); const [left, setLeft] = useState(25 * 60); const [run, setRun] = useState(false)
  const [count, setCount] = useState(() => read('clearday-focus', {})[todayStr()] || 0)
  useEffect(() => {
    if (!run) return
    const id = setInterval(() => setLeft((s) => s - 1), 1000)
    return () => clearInterval(id)
  }, [run])
  useEffect(() => {
    if (left > 0) return
    setRun(false)
    if (mode === 'focus') { const log = read('clearday-focus', {}); log[todayStr()] = (log[todayStr()] || 0) + 1; localStorage.setItem('clearday-focus', JSON.stringify(log)); setCount(log[todayStr()]) }
    try { if ('Notification' in window && Notification.permission === 'granted') new Notification(mode === 'focus' ? 'Clearday: focus session done' : 'Clearday: break is over') } catch { /* ignore */ }
    const next = mode === 'focus' ? 'break' : 'focus'; setMode(next); setLeft(next === 'focus' ? 25 * 60 : 5 * 60)
  }, [left, mode])
  const text = `${pad(Math.floor(Math.max(left, 0) / 60))}:${pad(Math.max(left, 0) % 60)}`
  const reset = () => { setRun(false); setLeft(mode === 'focus' ? 25 * 60 : 5 * 60) }
  if (!open) return <button className={`cd-fab ${run ? 'run' : ''}`} onClick={() => setOpen(true)} aria-label={t('focusTimer')}><Timer size={18} />{run && <span>{text}</span>}</button>
  const task = tasks.find((x) => x.id === taskId)
  return (
    <div className="cd-pomo" role="dialog" aria-label={t('focusTimer')}>
      <button className="cd-x" onClick={() => setOpen(false)} aria-label="Close"><X size={16} /></button>
      <small>{mode === 'focus' ? t('focusTimer') : t('breakTime')} · {count} {t('sessions')}</small>
      <div className="cd-time">{text}</div>
      <select value={taskId || ''} onChange={(e) => setTaskId(e.target.value)}><option value="">{t('pickTask')}</option>{tasks.filter((x) => !x.completed).map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select>
      {task && <p className="cd-cur">{task.title}</p>}
      <div className="cd-pomo-btns"><button className="add-btn" onClick={() => setRun(!run)}>{run ? <><Pause size={16} /> {t('pause')}</> : <><Play size={16} /> {t('start')}</>}</button><button className="cd-mini" onClick={reset}><RotateCcw size={15} /> {t('reset')}</button></div>
    </div>
  )
}

/* ---------- Onboarding ---------- */
export function Onboarding({ open, onDone, t }) {
  const [p, setP] = useState(''); const [k, setK] = useState('')
  if (!open) return null
  return (
    <div className="cd-overlay"><form className="cd-palette cd-onboard" onSubmit={(e) => { e.preventDefault(); onDone(p.trim(), k.trim()) }}>
      <img src={`${import.meta.env.BASE_URL}mark.png`} alt="" width="54" /><h2>{t('welcome')}</h2><p>{t('welcomeSub')}</p>
      <input value={p} onChange={(e) => setP(e.target.value)} placeholder={t('projectName')} autoFocus />
      <input value={k} onChange={(e) => setK(e.target.value)} placeholder={t('taskName')} />
      <div className="cd-pomo-btns"><button className="add-btn" type="submit">{t('letsGo')}</button><button type="button" className="cd-mini" onClick={() => onDone('', '')}>{t('skip')}</button></div>
    </form></div>
  )
}

/* ---------- Header controls ---------- */
export function QuickControls({ lang, setLang, theme, setTheme, onSearch, t }) {
  return (
    <div className="cd-controls">
      <button onClick={onSearch} aria-label={t('search')} title="Ctrl/⌘ K"><Search size={17} /></button>
      <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} aria-label={t('language')} title={t('language')}><Languages size={17} /><b>{lang === 'ar' ? 'EN' : 'ع'}</b></button>
      <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={t('theme')} title={t('theme')}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
    </div>
  )
}

/* ---------- Saved views + export ---------- */
export function ViewsBar({ views, onApply, onSave, onRemove, onExport, t }) {
  return (
    <div className="cd-views">
      {views.map((v) => <span className="cd-chip" key={v.name}><button onClick={() => onApply(v)}><Bookmark size={13} /> {v.name}</button><button onClick={() => onRemove(v.name)} aria-label="Remove">×</button></span>)}
      <button type="button" className="cd-mini" onClick={onSave}><Bookmark size={14} /> {t('saveView')}</button>
      <button type="button" className="cd-mini" onClick={() => onExport('csv')}><Download size={14} /> CSV</button>
      <button type="button" className="cd-mini" onClick={() => onExport('json')}><Download size={14} /> JSON</button>
    </div>
  )
}
