# 🚀 Launchpad

A beautiful, animated home screen for every app you've built. Paste a link → Launchpad fetches the app's name, designs a one-of-a-kind icon for it, and keeps it one click (or ⌘K) away on every device.

## Features
- **Generative icons** – every app gets a unique animated icon (8 styles × 16 palettes, emoji matched to the app's name). Shuffle until you love it, or pick a style/symbol yourself.
- **Auto-fill** – paste a URL and the name + description are read from the page.
- **Live status** – green / amber / red dot shows whether each app is online, slow or down.
- **Favorites dock** – pinned apps live in a magnifying, macOS-style dock.
- **Jump back in** – recently opened apps, open counts and "most used" stats.
- **Categories, tags, drag-to-reorder**, hover screenshot previews.
- **⌘K / Ctrl+K command palette**, `N` to add, `/` to search.
- **Light & dark themes**, mobile layout, installable to your phone's home screen (PWA).
- **Backup** – export / import everything as JSON.
- **Cloud sync** (Supabase) with email magic-link login, or **local mode** with no setup at all.

## Run locally
```bash
npm install
npm run dev        # http://localhost:3000
```
With no environment variables set, Launchpad runs in **local mode**: links are saved in that browser only.

## Turn on cloud sync (same dashboard on laptop + phone)
1. Create a free project at [supabase.com](https://supabase.com).
2. In the project: **SQL Editor → New query**, paste [`supabase/schema.sql`](supabase/schema.sql), click **Run**.
3. **Authentication → URL Configuration**: set *Site URL* to your deployed URL (e.g. `https://my-launchpad.vercel.app`) and add `http://localhost:3000` to *Redirect URLs*.
4. **Settings → API**: copy the *Project URL* and *anon public* key into `.env.local` (see `.env.example`):
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```
Each user only ever sees their own apps (Postgres row-level security).

## Deploy to Vercel
1. Push this repo to GitHub.
2. On [vercel.com/new](https://vercel.com/new), import the repo (framework: Next.js, no other settings).
3. Add the two `NEXT_PUBLIC_SUPABASE_*` environment variables, then **Deploy**.

## Notes
- Status checks and metadata are fetched server-side (`/api/status`, `/api/metadata`). Private/localhost URLs are refused in production unless `ALLOW_PRIVATE_URLS=1`.
- Apps behind a login (e.g. Google AI Studio) open normally; their status/preview may reflect the sign-in page.
- Hover previews use the free [microlink.io](https://microlink.io) screenshot API; if it's unavailable, the card simply skips the preview.
- `/gallery` shows a sheet of generated icons for tuning the look.

## Stack
Next.js 15 · React 19 · TypeScript · Tailwind CSS · Framer Motion · dnd-kit · cmdk · Supabase
