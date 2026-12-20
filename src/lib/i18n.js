import { useCallback, useEffect, useState } from 'react'

let AR_DICT = null
let AR_NORM = null
let current = localStorage.getItem('clearday-lang') || 'en'
const norm = (v) => v.replace(/\u2019/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()

const D = {
  en: {
    'nav.today': 'Today', 'nav.dashboard': 'Dashboard', 'nav.tasks': 'My Tasks', 'nav.projects': 'Projects', 'nav.board': 'Kanban Board',
    'nav.calendar': 'Calendar', 'nav.analytics': 'Analytics', 'nav.activity': 'Activity History', 'nav.notifications': 'Notifications',
    'nav.workspace': 'WORKSPACE', undo: 'Undo', today: 'Today', todayTitle: 'Clear your day', overdue: 'Overdue', dueToday: 'Due today',
    clear: 'You are clear for today', clearSub: 'Nothing is due. Add a task or enjoy the quiet.', focus: 'Focus', done: 'Done', search: 'Search or run a command…',
    newTask: 'New task', export: 'Export', exportCsv: 'Export CSV', exportJson: 'Export JSON', saveView: 'Save view', views: 'Views', allTags: 'All tags',
    shortcuts: 'Keyboard shortcuts', streak: 'Day streak', week: 'Completed this week', best: 'Best', days: 'days', focusTimer: 'Focus timer', start: 'Start', pause: 'Pause',
    reset: 'Reset', breakTime: 'Break', pickTask: 'Pick a task to focus on', sessions: 'sessions today', welcome: 'Welcome to Clearday', welcomeSub: 'Set up your first project and task in 10 seconds.',
    projectName: 'First project', taskName: 'First task for today', letsGo: 'Start', skip: 'Skip', language: 'Language', theme: 'Theme', noResults: 'No matches',
    goTo: 'Go to', create: 'Create', actions: 'Actions',
  },
  ar: {
    'nav.today': 'اليوم', 'nav.dashboard': 'لوحة التحكم', 'nav.tasks': 'مهامي', 'nav.projects': 'المشاريع', 'nav.board': 'لوحة كانبان',
    'nav.calendar': 'التقويم', 'nav.analytics': 'التحليلات', 'nav.activity': 'سجل النشاط', 'nav.notifications': 'الإشعارات',
    'nav.workspace': 'مساحة العمل', undo: 'تراجع', today: 'اليوم', todayTitle: 'أنجز يومك', overdue: 'متأخرة', dueToday: 'مستحقة اليوم',
    clear: 'يومك خالٍ من المهام', clearSub: 'لا شيء مستحق. أضف مهمة أو استمتع بالهدوء.', focus: 'تركيز', done: 'تم', search: 'ابحث أو نفّذ أمراً…',
    newTask: 'مهمة جديدة', export: 'تصدير', exportCsv: 'تصدير CSV', exportJson: 'تصدير JSON', saveView: 'حفظ العرض', views: 'العروض', allTags: 'كل الوسوم',
    shortcuts: 'اختصارات لوحة المفاتيح', streak: 'أيام متتالية', week: 'المنجز هذا الأسبوع', best: 'الأفضل', days: 'أيام', focusTimer: 'مؤقت التركيز', start: 'ابدأ', pause: 'إيقاف مؤقت',
    reset: 'إعادة', breakTime: 'استراحة', pickTask: 'اختر مهمة للتركيز عليها', sessions: 'جلسات اليوم', welcome: 'مرحباً بك في Clearday', welcomeSub: 'أنشئ أول مشروع ومهمة في ١٠ ثوانٍ.',
    projectName: 'أول مشروع', taskName: 'أول مهمة لليوم', letsGo: 'ابدأ', skip: 'تخطَّ', language: 'اللغة', theme: 'المظهر', noResults: 'لا نتائج',
    goTo: 'انتقال إلى', create: 'إنشاء', actions: 'إجراءات',
  },
}

export function useI18n() {
  const [lang, setLang] = useState(() => localStorage.getItem('clearday-lang') || 'en')
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    localStorage.setItem('clearday-lang', lang)
  }, [lang])
  useAutoTranslate(lang)
  const t = useCallback((key) => D[lang]?.[key] ?? D.en[key] ?? key, [lang])
  return { lang, setLang, t }
}

/* ---------- runtime translator: translates every visible string when the language is Arabic ---------- */
export function trStr(text) {
  if (current !== 'ar' || !AR_DICT || !text) return text
  return translate(text) || text
}

function translate(raw) {
  const key = norm(raw)
  if (!key || !/[A-Za-z]/.test(key)) return null
  const { PATTERNS, STATUS } = AR_DICT
  if (!AR_NORM) { AR_NORM = {}; Object.entries(AR_DICT.AR).forEach(([k, v]) => { AR_NORM[norm(k)] = v }) }
  if (AR_NORM[key]) return AR_NORM[key]
  for (const [re, out] of PATTERNS) {
    const m = key.match(re)
    if (!m) continue
    if (out === null) return `${m[1]}: ${STATUS[m[2]]}`
    return key.replace(re, out)
  }
  return null
}

const ATTRS = ['placeholder', 'title', 'aria-label', 'alt']
const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE'])

export function useAutoTranslate(lang) {
  useEffect(() => {
    current = lang
    const texts = new WeakMap(); const attrs = new WeakMap()
    let obs = null; let cancelled = false

    const doText = (n) => {
      if (!n.parentElement || SKIP.has(n.parentElement.tagName) || n.parentElement.closest('[data-notr]')) return
      const st = texts.get(n)
      if (st && n.nodeValue === st.ar) return
      const out = translate(n.nodeValue)
      if (!out) return
      const lead = n.nodeValue.match(/^\s*/)[0]; const trail = n.nodeValue.match(/\s*$/)[0]
      const ar = lead + out + trail
      texts.set(n, { en: n.nodeValue, ar }); n.nodeValue = ar
    }
    const doAttr = (el, a) => {
      const v = el.getAttribute(a); if (!v) return
      const map = attrs.get(el) || {}; const st = map[a]
      if (st && v === st.ar) return
      const out = translate(v); if (!out) return
      map[a] = { en: v, ar: out }; attrs.set(el, map); el.setAttribute(a, out)
    }
    const walk = (root) => {
      if (root.nodeType === 3) { doText(root); return }
      if (root.nodeType !== 1) return
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      let n; while ((n = w.nextNode())) doText(n)
      const els = [root, ...root.querySelectorAll(ATTRS.map((a) => `[${a}]`).join(','))]
      els.forEach((el) => ATTRS.forEach((a) => el.hasAttribute && el.hasAttribute(a) && doAttr(el, a)))
    }
    const restore = () => {
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n
      while ((n = w.nextNode())) { const st = texts.get(n); if (st && n.nodeValue === st.ar) n.nodeValue = st.en }
      document.querySelectorAll(ATTRS.map((a) => `[${a}]`).join(',')).forEach((el) => {
        const map = attrs.get(el); if (!map) return
        Object.entries(map).forEach(([a, st]) => { if (el.getAttribute(a) === st.ar) el.setAttribute(a, st.en) })
      })
    }

    if (lang !== 'ar') { return undefined }
    import('./ar.js').then((mod) => {
      if (cancelled) return
      AR_DICT = mod
      walk(document.body)
      obs = new MutationObserver((recs) => {
        recs.forEach((r) => {
          if (r.type === 'childList') r.addedNodes.forEach(walk)
          else if (r.type === 'characterData') doText(r.target)
          else if (r.type === 'attributes') doAttr(r.target, r.attributeName)
        })
      })
      obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS })
    })
    return () => { cancelled = true; if (obs) obs.disconnect(); restore() }
  }, [lang])
}
