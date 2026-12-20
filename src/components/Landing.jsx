import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import Lenis from 'lenis'
import { ArrowRight, BarChart3, CalendarDays, Check, CheckCircle2, ChevronDown, FolderKanban, LayoutGrid, ListTodo, Menu, Paperclip, Repeat, Sparkles, Tag, X } from 'lucide-react'
import './landing.css'

export function GoogleMark() {
  return <svg width="19" height="19" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.8 6-15Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5.1c-1.8 1.2-4.1 2-6.8 2-5.2 0-9.6-3.5-11.2-8.2H5.9v5.2A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.8 27.8a12 12 0 0 1 0-7.6V15H5.9a20 20 0 0 0 0 18Z"/><path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6 29.5 4 24 4A20 20 0 0 0 5.9 15l6.9 5.2C14.4 15.5 18.8 12 24 12Z"/></svg>
}

let lenisInstance = null // shared smooth-scroll instance (one landing page at a time)
const ease = [0.22, 1, 0.36, 1]
const reveal = (delay = 0) => ({ initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-80px' }, transition: { duration: 0.7, ease, delay } })

function Counter({ to, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!inView || !ref.current) return undefined
    if (reduce) { ref.current.textContent = to + suffix; return undefined }
    const controls = animate(0, to, { duration: 1.6, ease, onUpdate: (v) => { if (ref.current) ref.current.textContent = Math.round(v) + suffix } })
    return () => controls.stop()
  }, [inView, to, suffix, reduce])
  return <span ref={ref}>0{suffix}</span>
}

function Spotlight({ className = '', children, ...rest }) {
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return <motion.article className={`lp-card ${className}`} onMouseMove={onMove} {...rest}>{children}</motion.article>
}

function HeroMockup() {
  const reduce = useReducedMotion()
  const mx = useMotionValue(0), my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 120, damping: 16 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 120, damping: 16 })
  const onMove = (e) => {
    if (reduce) return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const reset = () => { mx.set(0); my.set(0) }
  const rows = [['Finalize homepage design', 'Website redesign', 'done'], ['Review product roadmap', 'Product', 'doing'], ['Prepare weekly update', 'Marketing', 'todo'], ['Book team offsite', 'Operations', 'todo']]
  return (
    <div className="lp-stage" onMouseMove={onMove} onMouseLeave={reset}>
      <div className="lp-glow" />
      <motion.div className="lp-mock" style={{ rotateX: rx, rotateY: ry }} initial={{ opacity: 0, y: 50, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1, ease, delay: 0.3 }}>
        <div className="lp-mock-bar"><i /><i /><i /><span>clearday.app / dashboard</span></div>
        <div className="lp-mock-body">
          <aside><b><img className="lp-logo sm" src={`${import.meta.env.BASE_URL}mark.png`} alt="" /> Clearday</b>
            {['Dashboard', 'My Tasks', 'Projects', 'Board', 'Calendar'].map((t, i) => <span key={t} className={i === 0 ? 'on' : ''}>{t}</span>)}</aside>
          <section>
            <h4>Good morning, Alex 👋</h4>
            <div className="lp-mock-stats">
              {[['Completed', '18', '#10b981'], ['In progress', '06', '#f59e0b'], ['Overdue', '01', '#f43f5e']].map(([l, v, c]) => <div key={l}><small>{l}</small><b style={{ color: c }}>{v}</b></div>)}
            </div>
            <div className="lp-mock-progress"><span>Weekly progress</span><div><motion.i initial={{ width: 0 }} animate={{ width: '72%' }} transition={{ duration: 1.4, ease, delay: 1 }} /></div></div>
            {rows.map(([t, p, s], i) => (
              <motion.div className="lp-mock-task" key={t} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8 + i * 0.12, duration: 0.5, ease }}>
                <span className={`tick ${s}`}>{s === 'done' && <Check size={11} />}</span><div><b>{t}</b><small>{p}</small></div><em className={s}>{s === 'done' ? 'Done' : s === 'doing' ? 'In progress' : 'To do'}</em>
              </motion.div>
            ))}
          </section>
        </div>
      </motion.div>
      <motion.div className="lp-float f1" animate={reduce ? {} : { y: [0, -12, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}><span className="ok"><CheckCircle2 size={18} /></span><div><b>Task completed</b><small>Next repeat scheduled</small></div></motion.div>
      <motion.div className="lp-float f2" animate={reduce ? {} : { y: [0, 10, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}><span className="pr"><Repeat size={18} /></span><div><b>Every Monday</b><small>Weekly report</small></div></motion.div>
      <motion.div className="lp-float f3" animate={reduce ? {} : { y: [0, -9, 0] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}><svg width="46" height="46" viewBox="0 0 46 46"><circle cx="23" cy="23" r="18" fill="none" stroke="#eadff4" strokeWidth="5" /><motion.circle cx="23" cy="23" r="18" fill="none" stroke="url(#lpg)" strokeWidth="5" strokeLinecap="round" transform="rotate(-90 23 23)" initial={{ pathLength: 0 }} animate={{ pathLength: 0.72 }} transition={{ duration: 1.6, delay: 1.2, ease }} /><defs><linearGradient id="lpg"><stop stopColor="#7b3fb4" /><stop offset="1" stopColor="#9a63cf" /></linearGradient></defs></svg><div><b>72%</b><small>This week</small></div></motion.div>
    </div>
  )
}

function Showcase() {
  const [tab, setTab] = useState('list')
  const tabs = [['list', 'List', ListTodo], ['board', 'Board', LayoutGrid], ['calendar', 'Calendar', CalendarDays]]
  const view = {
    list: <div className="sc-list">{['Design system audit', 'Write launch notes', 'Review pull requests', 'Plan sprint demo'].map((t, i) => <div key={t}><span className={`tick ${i === 0 ? 'done' : ''}`}>{i === 0 && <Check size={11} />}</span><b>{t}</b><em className={`pri p${i}`}>{['Low', 'High', 'Urgent', 'Medium'][i]}</em></div>)}</div>,
    board: <div className="sc-board">{[['To do', ['Draft brief', 'Collect assets']], ['In progress', ['Build landing page']], ['Completed', ['Set up project', 'Kickoff call']]].map(([h, items]) => <div key={h}><h5>{h}<span>{items.length}</span></h5>{items.map((t) => <p key={t}>{t}</p>)}</div>)}</div>,
    calendar: <div className="sc-cal">{['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <small key={i}>{d}</small>)}{Array.from({ length: 28 }, (_, i) => <span key={i} className={[3, 11, 17, 24].includes(i) ? 'has' : i === 9 ? 'today' : ''}>{i + 1}</span>)}</div>,
  }
  return (
    <div className="lp-showcase">
      <div className="lp-tabs" role="tablist">{tabs.map(([k, label, Icon]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{tab === k && <motion.span layoutId="tabpill" className="pill" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}<Icon size={16} /> {label}</button>)}</div>
      <div className="lp-showcase-body"><AnimatePresence mode="wait"><motion.div key={tab} initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.28 }}>{view[tab]}</motion.div></AnimatePresence></div>
    </div>
  )
}

const faqs = [
  ['Is Clearday free to use?', 'Yes. You can sign in with your Google account and start organizing tasks and projects right away.'],
  ['How do I sign in?', 'Clearday uses Google sign-in only. There are no new passwords to create or remember.'],
  ['Is my data private?', 'Your tasks, projects and attachments are stored against your own account and are only available to you when you are signed in.'],
  ['Does it work on my phone?', 'Yes. The whole workspace is responsive, with a slide-in menu on small screens.'],
  ['Can I repeat tasks?', 'You can set a task to repeat daily, weekly or monthly. When you complete it, the next one is created for you.'],
]

function FAQ() {
  const [open, setOpen] = useState(0)
  return <div className="lp-faq">{faqs.map(([q, a], i) => (
    <div key={q} className={`item ${open === i ? 'open' : ''}`}>
      <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>{q}<motion.span animate={{ rotate: open === i ? 180 : 0 }}><ChevronDown size={18} /></motion.span></button>
      <AnimatePresence initial={false}>{open === i && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }} style={{ overflow: 'hidden' }}><p>{a}</p></motion.div>}</AnimatePresence>
    </div>
  ))}</div>
}

export default function Landing({ onLogin, busy, lang, setLang }) {
  const reduce = useReducedMotion()
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const stepsRef = useRef(null)
  const { scrollYProgress } = useScroll()
  const bar = useSpring(scrollYProgress, { stiffness: 140, damping: 28 })
  const { scrollYProgress: stepsP } = useScroll({ target: stepsRef, offset: ['start 75%', 'end 60%'] })
  const heroRef = useRef(null)
  const { scrollYProgress: heroP } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const blobY = useTransform(heroP, [0, 1], [0, reduce ? 0 : 160])

  useEffect(() => {
    if (reduce) return undefined
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true })
    lenisInstance = lenis
    let raf
    const loop = (t) => { lenis.raf(t); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); lenis.destroy(); lenisInstance = null }
  }, [reduce])
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    if (!menu) return undefined
    const k = (e) => { if (e.key === 'Escape') setMenu(false) }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [menu])

  const go = (id) => (e) => {
    e.preventDefault(); setMenu(false)
    const el = document.getElementById(id)
    if (!el) return
    if (lenisInstance) lenisInstance.scrollTo(el, { offset: -80 })
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
  }
  const links = [['features', 'Features'], ['showcase', 'Views'], ['how', 'How it works'], ['pricing', 'Pricing'], ['faq', 'FAQ']]
  const cta = (label) => <button className="lp-btn primary" onClick={onLogin} disabled={busy}><GoogleMark /> {label} <ArrowRight size={17} /></button>

  return (
    <main className="lp">
      <motion.div className="lp-progress" style={{ scaleX: bar }} />
      <header className={`lp-nav ${scrolled ? 'scrolled' : ''}`}>
        <a className="lp-brand" href="#top" onClick={go('top')}><img className="lp-logo" src={`${import.meta.env.BASE_URL}mark.png`} alt="" />Clearday</a>
        <nav aria-label="Main">{links.map(([id, l]) => <a key={id} href={`#${id}`} onClick={go(id)}>{l}</a>)}</nav>
        <div className="lp-nav-cta"><button className="lp-btn ghost lp-lang" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} aria-label="Language">{lang === 'ar' ? 'EN' : 'عربي'}</button><button className="lp-btn ghost" onClick={onLogin} disabled={busy}>Sign in</button><button className="lp-btn dark" onClick={onLogin} disabled={busy}>Get started free</button>
          <button className="lp-burger" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={20} /> : <Menu size={20} />}</button></div>
        <AnimatePresence>{menu && <motion.div className="lp-drop" initial={{ opacity: 0, y: -10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
          {links.map(([id, l]) => <a key={id} href={`#${id}`} onClick={go(id)}>{l}</a>)}{cta('Continue with Google')}</motion.div>}</AnimatePresence>
      </header>

      <section className="lp-hero" id="top" ref={heroRef}>
        <motion.div className="lp-blob b1" style={{ y: blobY }} /><motion.div className="lp-blob b2" style={{ y: blobY }} /><div className="lp-grid" />
        <div className="lp-hero-copy">
          <motion.span className="lp-pill" {...reveal(0)}><Sparkles size={14} /> Tasks, projects, board &amp; calendar in one place</motion.span>
          <h1>{['Plan', 'less.'].map((w, i) => <motion.span key={w} className="w" initial={{ opacity: 0, y: 40, rotateX: -50 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ duration: 0.8, ease, delay: 0.15 + i * 0.1 }}>{w}&nbsp;</motion.span>)}<br />
            {['Finish', 'more.'].map((w, i) => <motion.span key={w} className="w grad" initial={{ opacity: 0, y: 40, rotateX: -50 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ duration: 0.8, ease, delay: 0.4 + i * 0.1 }}>{w}&nbsp;</motion.span>)}</h1>
          <motion.p {...reveal(0.55)}>Clearday is the calm, fast workspace for the things you need to get done. Capture tasks, group them into projects, and see your week at a glance.</motion.p>
          <motion.div className="lp-cta-row" {...reveal(0.7)}>{cta('Continue with Google')}<a className="lp-btn outline" href="#features" onClick={go('features')}>Explore features</a></motion.div>
          <motion.ul className="lp-checks" {...reveal(0.85)}><li><Check size={14} /> Free to start</li><li><Check size={14} /> No new password</li><li><Check size={14} /> Works on any device</li></motion.ul>
        </div>
        <HeroMockup />
      </section>

      <div className="lp-marquee" aria-hidden="true"><div className="track">{[0, 1].map((k) => <div key={k} className="row">{['Tasks', 'Projects', 'Kanban board', 'Calendar', 'Recurring tasks', 'Subtasks', 'Attachments', 'Tags', 'Analytics', 'Activity history'].map((t) => <span key={t + k}><Sparkles size={14} /> {t}</span>)}</div>)}</div></div>

      <section className="lp-section" id="features">
        <motion.div className="lp-head" {...reveal()}><span className="kicker">Features</span><h2>Everything you need, <span className="grad">nothing you don’t.</span></h2><p>A focused toolkit that keeps your work organized and your head clear.</p></motion.div>
        <div className="lp-bento">
          <Spotlight className="span2" {...reveal(0)}><span className="ic i1"><LayoutGrid size={22} /></span><h3>Drag-and-drop board</h3><p>Move work from To do to Done with a drag. See the whole flow on one screen.</p>
            <div className="mini-board">{[2, 1, 2].map((n, c) => <div key={c}>{Array.from({ length: n }, (_, i) => <motion.i key={i} whileInView={{ opacity: [0, 1], y: [10, 0] }} viewport={{ once: true }} transition={{ delay: 0.2 + c * 0.1 + i * 0.1 }} />)}</div>)}</div></Spotlight>
          <Spotlight {...reveal(0.08)}><span className="ic i2"><FolderKanban size={22} /></span><h3>Projects</h3><p>Group related tasks and watch each project’s progress fill up.</p><div className="mini-bars"><div><i style={{ width: '82%' }} /></div><div><i style={{ width: '54%' }} /></div><div><i style={{ width: '30%' }} /></div></div></Spotlight>
          <Spotlight {...reveal(0.12)}><span className="ic i3"><CalendarDays size={22} /></span><h3>Calendar</h3><p>Open any task from its due date and plan the month ahead.</p></Spotlight>
          <Spotlight {...reveal(0.16)}><span className="ic i4"><Repeat size={22} /></span><h3>Recurring tasks</h3><p>Daily, weekly or monthly. Complete one and the next appears.</p></Spotlight>
          <Spotlight {...reveal(0.2)}><span className="ic i6"><Paperclip size={22} /></span><h3>Subtasks &amp; files</h3><p>Break work into steps and attach files up to 10 MB.</p><div className="chips"><span><Tag size={12} /> design</span><span><Tag size={12} /> urgent</span></div></Spotlight>
          <Spotlight className="span3" {...reveal(0.24)}><span className="ic i5"><BarChart3 size={22} /></span><h3>Progress you can see</h3><p>Completion rates, priority breakdowns and overdue alerts keep you honest.</p>
            <div className="mini-chart">{[40, 65, 50, 80, 60, 92, 72].map((h, i) => <motion.i key={i} initial={{ height: 0 }} whileInView={{ height: `${h}%` }} viewport={{ once: true }} transition={{ duration: 0.8, ease, delay: i * 0.07 }} />)}</div></Spotlight>
        </div>
      </section>

      <section className="lp-stats">{[[3, '', 'ways to view your work'], [4, '', 'priority levels'], [10, ' MB', 'per attachment'], [100, '%', 'responsive']].map(([n, s, l], i) => <motion.div key={l} {...reveal(i * 0.08)}><b><Counter to={n} suffix={s} /></b><span>{l}</span></motion.div>)}</section>

      <section className="lp-section" id="showcase">
        <motion.div className="lp-head" {...reveal()}><span className="kicker">One workspace, three views</span><h2>See your work <span className="grad">your way.</span></h2><p>Switch between a list, a board and a calendar without losing context.</p></motion.div>
        <motion.div {...reveal(0.1)}><Showcase /></motion.div>
      </section>

      <section className="lp-section" id="how" ref={stepsRef}>
        <motion.div className="lp-head" {...reveal()}><span className="kicker">How it works</span><h2>From scattered to <span className="grad">steady.</span></h2></motion.div>
        <div className="lp-steps"><div className="line"><motion.i style={{ scaleX: stepsP }} /></div>
          {[['01', 'Capture', 'Add tasks in seconds with priorities, due dates and tags.', ListTodo], ['02', 'Organize', 'Group work into projects and see it on the board or calendar.', FolderKanban], ['03', 'Finish', 'Track progress and let recurring tasks run themselves.', CheckCircle2]].map(([n, t, d, Icon], i) => (
            <motion.div className="step" key={n} {...reveal(i * 0.12)}><span className="n">{n}</span><span className="si"><Icon size={22} /></span><h3>{t}</h3><p>{d}</p></motion.div>))}</div>
      </section>

      <section className="lp-section narrow" id="pricing"><motion.div className="lp-head" {...reveal()}><h2>Simple pricing</h2><p>Start free. Upgrade only when you need more.</p></motion.div>
        <div className="lp-price-grid">
          <motion.div className="lp-price" {...reveal(0.05)}><h3>Free</h3><div className="amt">$0<span>/month</span></div><ul><li><Check size={15} /> Tasks, projects, board &amp; calendar</li><li><Check size={15} /> Today view &amp; focus timer</li><li><Check size={15} /> Arabic, English &amp; dark mode</li><li><Check size={15} /> Export to CSV / JSON</li></ul><button className="lp-btn outline" onClick={onLogin} disabled={busy}>Get started free</button></motion.div>
          <motion.div className="lp-price pro" {...reveal(0.12)}><span className="badge">Coming soon</span><h3>Pro</h3><div className="amt">$5<span>/month</span></div><ul><li><Check size={15} /> Everything in Free</li><li><Check size={15} /> Email reminders &amp; weekly summary</li><li><Check size={15} /> Shared projects &amp; comments</li><li><Check size={15} /> Priority support</li></ul><button className="lp-btn dark" onClick={onLogin} disabled={busy}>Join the waitlist</button></motion.div>
        </div></section>

      <section className="lp-section narrow" id="faq"><motion.div className="lp-head" {...reveal()}><span className="kicker">FAQ</span><h2>Questions, <span className="grad">answered.</span></h2></motion.div><motion.div {...reveal(0.1)}><FAQ /></motion.div></section>

      <section className="lp-final"><motion.div className="box" {...reveal()}>
        <motion.span className="o o1" animate={reduce ? {} : { y: [0, -16, 0] }} transition={{ duration: 6, repeat: Infinity }} /><motion.span className="o o2" animate={reduce ? {} : { y: [0, 14, 0] }} transition={{ duration: 7, repeat: Infinity }} />
        <h2>Make today a little more intentional.</h2><p>Join in seconds with your Google account. Your workspace is ready when you are.</p>
        <button className="lp-btn white" onClick={onLogin} disabled={busy}><GoogleMark /> Get started with Google <ArrowRight size={17} /></button><small>Secure sign-in powered by Google</small></motion.div></section>

      <footer className="lp-footer"><a className="lp-brand" href="#top" onClick={go('top')}><img className="lp-logo sm" src={`${import.meta.env.BASE_URL}mark.png`} alt="" />Clearday</a><span>© {new Date().getFullYear()} Clearday. Clear your day.</span><nav>{links.map(([id, l]) => <a key={id} href={`#${id}`} onClick={go(id)}>{l}</a>)}<a href="?page=privacy">Privacy</a><a href="?page=terms">Terms</a></nav></footer>
    </main>
  )
}
