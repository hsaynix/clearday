import { useI18n } from '../lib/i18n'
const CONTACT = 'support@your-domain.com'
const pages = {
  privacy: ['Privacy Policy', [
    ['What we collect', 'When you sign in with Google we receive your name, email address and profile picture. We store the tasks, projects, tags, attachments and activity you create so the app can work.'],
    ['How we use it', 'Your data is used only to run Clearday for you: showing your tasks, sending in-browser reminders and keeping your history. We do not sell your data or use it for advertising.'],
    ['Where it is stored', 'Data is stored with our database provider (Supabase). Access is restricted to your account by row-level security.'],
    ['Local storage', 'Your browser stores preferences such as language, theme, saved views and focus-timer history on your device.'],
    ['Your control', 'You can export your tasks as CSV or JSON at any time and request deletion of your account and data by contacting us.'],
  ]],
  terms: ['Terms of Service', [
    ['Using Clearday', 'Clearday is a personal task and project workspace. You must use it lawfully and keep access to your Google account secure.'],
    ['Your content', 'You own what you add. You give us permission to store and display it to you in order to provide the service.'],
    ['Availability', 'We work to keep the service running but cannot guarantee uninterrupted access. Export your data regularly for your own backup.'],
    ['Changes', 'We may update these terms or the service. Continued use after an update means you accept the new terms.'],
  ]],
}
export default function Legal({ kind }) {
  const { lang, setLang } = useI18n()
  const [title, sections] = pages[kind] || pages.privacy
  return (
    <main className="cd-legal">
      <a href="./" className="cd-legal-brand"><img src={`${import.meta.env.BASE_URL}mark.png`} alt="" width="34" />Clearday</a>
      <h1>{title}</h1><p className="cd-muted">Last updated: {new Date().toLocaleDateString(lang === 'ar' ? 'ar-u-nu-latn' : 'en', { year: 'numeric', month: 'long' })}</p>
      {sections.map(([h, p]) => <section key={h}><h2>{h}</h2><p>{p}</p></section>)}
      <p>Questions? Contact{' '}<a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>
      <button className="cd-lang" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{lang === 'ar' ? 'English' : 'العربية'}</button>
      <a className="cd-back" href="./">← Back to Clearday</a>
    </main>
  )
}
