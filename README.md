# Clearday

**Clearday** is a modern, responsive task and project management workspace featuring tasks, projects, Kanban boards, calendar views, productivity analytics, and a polished public landing page.

It supports Google-only authentication, Arabic and RTL layouts, and a Progressive Web App (PWA) experience.

## Features

- **Task Management:** Create, organize, complete, and track tasks.
- **Project Management:** Manage projects and organize related tasks.
- **Kanban Board:** Visualize tasks across workflow stages with drag and drop.
- **Calendar:** Schedule and manage tasks by date.
- **Today Dashboard:** View overdue and upcoming tasks, track daily progress, and prioritize work.
- **Focus Timer:** Pomodoro-style 25/5 focus sessions linked to tasks.
- **Command Palette:** Quickly access features using keyboard shortcuts.
- **Analytics:** Track productivity, completion statistics, and activity streaks.
- **Saved Views:** Save custom task filters in your browser.
- **Data Export:** Export tasks and data in CSV and JSON formats.
- **Undo Actions:** Undo supported task operations.
- **Authentication:** Google OAuth through Supabase.
- **Themes:** Light and dark modes.
- **Arabic & RTL:** Support for Arabic interfaces and right-to-left layouts.
- **PWA:** Installable application with an offline app shell.
- **Responsive Design:** Optimized for desktop, tablet, and mobile devices.

## Tech Stack

- React
- Vite
- JavaScript
- CSS
- Supabase Authentication
- Supabase Database
- Supabase Storage
- Motion
- Lenis

## Run Locally

### Requirements

- Node.js 20 or newer
- npm
- A Supabase project
- A Google OAuth client configured for Supabase

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/hsaynix/clearday.git
   cd clearday
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env`.

4. Configure your Supabase environment variables:

   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

   Never commit real credentials or secrets.

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open the local Vite URL displayed in your terminal.

### Available Scripts

```bash
npm run dev
npm run lint
npm run build
```

- `npm run dev`: Start the development server.
- `npm run lint`: Run code quality checks.
- `npm run build`: Generate the production build in `dist/`.

## Supabase Configuration

Clearday expects the following existing resources:

- `tasks` table
- `projects` table
- `activity_logs` table
- `task-attachments` Storage bucket

Keep Row Level Security (RLS) enabled. Configure database policies to restrict access to authenticated users and their own records.

### Google Authentication

1. Open Supabase Authentication.
2. Enable the Google provider.
3. Configure your Google OAuth client credentials.
4. Configure the Supabase callback URL in Google Cloud.
5. Add your local and production URLs to Supabase Authentication URL Configuration.

Clearday uses Google authentication for both new and returning users. Email/password authentication is not exposed by the application.

Profile names and avatar URLs are stored in Supabase Auth user metadata.

## Deployment

Clearday can be deployed using platforms such as Vercel or Netlify.

1. Connect your GitHub repository.
2. Set the build command to `npm run build`.
3. Set the output directory to `dist`.
4. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in your hosting environment.
5. Configure your production domain in Supabase Authentication.
6. Verify Google OAuth redirect URLs and database security policies.

The repository includes deployment configuration files such as `vercel.json`, `netlify.toml`, and `public/_redirects`.

Before deployment, replace `https://your-domain.com` with your actual domain in `index.html`, `public/robots.txt`, and `public/sitemap.xml`.

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| Ctrl/Cmd + K | Open command palette |
| N | Create a new task |
| / | Search |
| T | Open Today |
| F | Start focus timer |
| ? | Show keyboard shortcuts |

## Changelog

### v3.0.0 — Clearday

- Rebranded the application to Clearday.
- Introduced a new premium landing page.
- Added Today dashboard with overdue tasks and daily progress.
- Added command palette and keyboard shortcuts.
- Added Pomodoro focus timer.
- Added undo functionality for supported task actions.
- Added calendar drag-and-drop functionality.
- Added tags filtering and saved views.
- Added CSV and JSON export.
- Added Arabic language and RTL support.
- Added dark mode and onboarding.
- Added productivity streaks and weekly analytics.
- Added Progressive Web App support.
- Added pricing, Privacy, and Terms pages.
- Added code splitting for landing and legal pages.

### v2.0.0

- Introduced a redesigned premium landing page.
- Added animated product previews and interactive feature sections.
- Integrated Motion and Lenis for animations and smooth scrolling.
- Improved accessibility and reduced-motion support.

### v1.2.0

- Introduced a new visual theme and refined interface.
- Added SVG illustrations and brand assets.
- Improved responsive layouts and mobile navigation.
- Improved dashboard, calendar, forms, and modal layouts.

### v1.1.0

- Fixed package and lockfile dependency issues.
- Added missing ESLint dependencies and lint script.
- Removed unused code and the password-change flow.
- Improved recurring tasks, dialogs, accessibility, and activity logs.
- Improved Supabase environment variable validation.
- Removed unused template assets.

## Roadmap

Features that may be added in