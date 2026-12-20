// Lightweight inline SVG illustrations. Colors follow the theme through CSS variables.
const C = {
  a: 'var(--ill-a, #7b3fb4)',
  b: 'var(--ill-b, #b997e0)',
  soft: 'var(--ill-soft, #eadff4)',
  line: 'var(--ill-line, #d9c5ee)',
  ok: '#22c55e',
}

function Frame({ children, label }) {
  return (
    <svg className="illustration" viewBox="0 0 200 150" role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="100" cy="132" rx="62" ry="9" fill={C.soft} opacity=".7" />
      {children}
    </svg>
  )
}

export function TasksArt() {
  return (
    <Frame label="Empty task list">
      <rect x="48" y="22" width="104" height="104" rx="14" fill="#fff" stroke={C.line} strokeWidth="2" />
      <rect x="62" y="40" width="14" height="14" rx="4" fill={C.soft} stroke={C.a} strokeWidth="2" />
      <rect x="84" y="43" width="52" height="8" rx="4" fill={C.line} />
      <rect x="62" y="66" width="14" height="14" rx="4" fill={C.a} />
      <path d="M65 73l3 3 5-6" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="84" y="69" width="40" height="8" rx="4" fill={C.line} />
      <rect x="62" y="92" width="14" height="14" rx="4" fill={C.soft} stroke={C.b} strokeWidth="2" />
      <rect x="84" y="95" width="46" height="8" rx="4" fill={C.line} />
      <circle cx="154" cy="30" r="9" fill={C.b} />
      <path d="M154 25v10M149 30h10" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
    </Frame>
  )
}

export function ProjectsArt() {
  return (
    <Frame label="No projects yet">
      <path d="M40 48a8 8 0 0 1 8-8h32l10 12h62a8 8 0 0 1 8 8v58a8 8 0 0 1-8 8H48a8 8 0 0 1-8-8z" fill={C.soft} stroke={C.line} strokeWidth="2" />
      <rect x="40" y="58" width="120" height="68" rx="8" fill="#fff" stroke={C.line} strokeWidth="2" />
      <rect x="54" y="72" width="40" height="8" rx="4" fill={C.a} />
      <rect x="54" y="88" width="70" height="6" rx="3" fill={C.line} />
      <rect x="54" y="100" width="56" height="6" rx="3" fill={C.line} />
      <circle cx="146" cy="104" r="10" fill={C.b} opacity=".9" />
    </Frame>
  )
}

export function CaughtUpArt() {
  return (
    <Frame label="All caught up">
      <circle cx="100" cy="74" r="44" fill={C.soft} />
      <circle cx="100" cy="74" r="32" fill="#fff" stroke={C.line} strokeWidth="2" />
      <path d="M85 75l11 11 20-23" stroke={C.ok} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="152" cy="40" r="4" fill={C.b} /><circle cx="46" cy="52" r="3" fill={C.a} /><circle cx="158" cy="98" r="3" fill={C.a} />
      <path d="M44 100l4 4m0-4l-4 4" stroke={C.b} strokeWidth="2" strokeLinecap="round" />
    </Frame>
  )
}

export function ActivityArt() {
  return (
    <Frame label="No activity yet">
      <path d="M62 112V40" stroke={C.line} strokeWidth="3" strokeLinecap="round" strokeDasharray="2 8" />
      {[44, 74, 104].map((y, i) => (
        <g key={y}>
          <circle cx="62" cy={y} r="7" fill={i === 0 ? C.a : '#fff'} stroke={C.a} strokeWidth="2.5" />
          <rect x="80" y={y - 9} width={70 - i * 10} height="9" rx="4.5" fill={C.line} />
          <rect x="80" y={y + 4} width={48 - i * 6} height="6" rx="3" fill={C.soft} />
        </g>
      ))}
    </Frame>
  )
}

export function BannerArt() {
  return (
    <svg className="banner-art" viewBox="0 0 220 140" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <circle cx="170" cy="40" r="34" fill="#fff" opacity=".14" />
      <circle cx="40" cy="110" r="24" fill="#fff" opacity=".1" />
      <rect x="62" y="26" width="108" height="90" rx="14" fill="#fff" opacity=".95" />
      <rect x="76" y="44" width="12" height="12" rx="4" fill="#22c55e" />
      <rect x="96" y="46" width="56" height="8" rx="4" fill="#d9c5ee" />
      <rect x="76" y="68" width="12" height="12" rx="4" fill="#818cf8" />
      <rect x="96" y="70" width="40" height="8" rx="4" fill="#d9c5ee" />
      <path d="M76 100l20-14 16 8 28-24" stroke="#7b3fb4" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="140" cy="70" r="5" fill="#7b3fb4" />
    </svg>
  )
}
