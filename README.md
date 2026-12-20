# Clearday

A responsive task and project workspace with a public product landing page, Google-only authentication, and coordinated light/dark themes.

## Run locally

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and enter your Supabase project URL and anon/publishable key (`.env` is git-ignored; never commit real keys).
4. In Supabase Authentication → Providers, enable **Google** and complete the Google OAuth client configuration.
5. In Supabase Authentication → URL Configuration, add your local and production site URLs to the allowed redirect URLs. The OAuth redirect target is the current site origin; Supabase handles the provider callback.
6. Run `npm run dev` and open the Vite URL.
7. Run `npm run lint` to check code quality and `npm run build` to create the production build in `dist/`.

## Supabase requirements

The app expects the existing `tasks`, `projects`, and `activity_logs` tables and the `task-attachments` Storage bucket. Keep Row Level Security enabled and ensure policies restrict records and storage paths to the authenticated owner. New accounts and returning users both enter through **Continue with Google**. Email/password registration and login are not exposed or used by the app.

Profile name and avatar URL are stored in Supabase Auth user metadata. Profile photo upload is not included; paste an image URL instead. Password changes are not applicable to Google-only sign-in; users manage their Google account credentials with Google.

## Public landing page

- Product introduction and dashboard preview.
- Feature overview for tasks, projects, calendar, progress, recurring work, and themes.
- Calls to action use Google OAuth only.
- Responsive navigation and layout.
- Theme switcher supports light and dark appearance and remembers the selected theme in local storage.

## App features

- Task and project management, calendar task details, and dashboard.
- Account profile settings, custom confirmation dialogs, and toast feedback.
- Light/dark theme support across the application.

## Important

This update does not create or modify your Supabase database schema, OAuth provider credentials, or Storage policies. Configure Google OAuth and verify your Supabase tables and policies before deployment.

## Changelog (v1.1.0)

- Fixed `package.json`/lockfile mismatch that blocked `npm install`; added missing ESLint packages and a `lint` script; removed unused `motion` import.
- Removed dead code and the unused password-change flow (sign-in is Google-only).
- Recurring tasks now appear immediately after completing the previous one.
- Dialogs close with Escape; added aria labels/current-page markers; clearer activity log entries for deletions.
- Supabase client now fails with a clear message when env vars are missing.
- Removed unused Vite/React template assets.

## Changelog (v1.2.0)

- New theme layer (`src/theme.css`): indigo-violet palette, gradient accents, refined cards, sidebar, tables, kanban, calendar, modals and landing page, light and dark.
- New SVG illustrations (`src/components/Illustrations.jsx`) for empty states and the dashboard banner.
- New brand favicon, web manifest and social preview image in `public/`.
- Responsive layout improvements (stats grid, two-column dashboard, scrollable kanban, mobile banner).
- Mobile navigation: hamburger button opens a slide-in sidebar drawer (backdrop, Escape and tap-outside to close, auto-close on navigation); landing page gets its own mobile menu.
- Fixed main content sliding under the sidebar (offset now driven by a --sb-w token) and improved phone layouts for forms, tasks, calendar, modals and toasts.

## Changelog (v2.0.0)

- Light theme only (dark mode and theme toggles removed).
- New premium landing page (`src/components/Landing.jsx`, `landing.css`): animated hero with 3D-tilt product mockup, bento features with cursor spotlight, animated counters, interactive List/Board/Calendar showcase, scroll-linked steps, FAQ accordion, final CTA and footer.
- Animation stack: [Motion](https://motion.dev) (`motion/react`) for scroll, spring, layout and presence animations; [Lenis](https://lenis.darkroom.engineering) for smooth scrolling; CSS for the marquee. All motion respects `prefers-reduced-motion`.

## Publish checklist

1. Replace `https://your-domain.com` with your real domain in `index.html`, `public/robots.txt` and `public/sitemap.xml`.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables in your host (Vercel/Netlify), then deploy (`vercel.json`, `netlify.toml` and `public/_redirects` are included; build command `npm run build`, output `dist`).
3. In Supabase → Authentication → URL Configuration, add your production URL to the Site URL and redirect URLs.
4. In Google Cloud OAuth credentials, make sure the Supabase callback URL is an authorized redirect URI.
5. Confirm Row Level Security policies on `tasks`, `projects`, `activity_logs` and the `task-attachments` bucket.

## Changelog (v3.0.0, Clearday)

- Rebrand to Clearday (logo, purple palette, serif headings).
- New **Today** page (overdue + due today by priority, progress ring, one-click complete, Focus button).
- **Command palette** (Ctrl/Cmd+K) and shortcuts: `N` new task, `/` search, `T` Today, `F` focus timer, `?` help.
- **Focus timer** (25/5 Pomodoro) linked to a task, session count, browser notification at the end.
- **Undo** after completing, deleting or moving a task.
- **Drag & drop** tasks between days in the calendar (Kanban already supported it).
- **Tags filter**, **saved views** (stored in the browser) and **CSV/JSON export**.
- **Arabic + RTL** (navigation, Today, timer, palette, onboarding), **dark mode**, **onboarding** for new users.
- **Streak** and weekly completion chart in Analytics.
- **PWA**: installable, offline app shell (`public/sw.js`).
- Pricing section, Privacy (`/privacy`) and Terms (`/terms`) pages. Edit the contact email in `src/components/Legal.jsx`.
- Code-splitting: landing page and legal pages load on demand.

Not included (needs a backend): email reminders, weekly email summary, shared projects/comments, public read-only links.
