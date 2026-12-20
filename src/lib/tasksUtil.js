export const pad = (n) => String(n).padStart(2, '0')
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const todayStr = () => iso(new Date())
export const pad2 = pad
export const read = (k, f) => { try { return JSON.parse(localStorage.getItem(k) || '') ?? f } catch { return f } }
/* ---------- completion log (for streaks) ---------- */
export function recordCompletion(id) {
  const log = read('clearday-done-log', [])
  if (!log.some((x) => x.id === id && x.d === todayStr())) localStorage.setItem('clearday-done-log', JSON.stringify([...log, { id, d: todayStr() }].slice(-800)))
}

export function exportTasks(tasks, projects, format) {
  const name = (id) => projects.find((p) => p.id === id)?.name || ''
  let body, type, ext
  if (format === 'json') { body = JSON.stringify(tasks, null, 2); type = 'application/json'; ext = 'json' } else {
    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const rows = [['title', 'status', 'priority', 'due_date', 'project', 'tags', 'subtasks_done', 'subtasks_total', 'description']]
    tasks.forEach((x) => rows.push([x.title, x.completed ? 'done' : x.status, x.priority, x.due_date, name(x.project_id), (x.tags || []).join(' '), (x.subtasks || []).filter((s) => s.completed).length, (x.subtasks || []).length, x.description]))
    body = '\ufeff' + rows.map((r) => r.map(q).join(',')).join('\n'); type = 'text/csv;charset=utf-8'; ext = 'csv'
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type })); a.download = `clearday-tasks-${todayStr()}.${ext}`; a.click(); URL.revokeObjectURL(a.href)
}

