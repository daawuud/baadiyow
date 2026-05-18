# Family Web Next.js Deployment Guide

This folder is a production-ready Next.js App Router version of the Family Web App.

## Recommended Project Structure

```text
next-family-web/
  app/
    api/                  # Next.js API Route Handlers
    admin/dashboard/      # Protected admin dashboard
    auth/login/           # Supabase login
    auth/signup/          # Supabase signup
    family-members/       # Protected members pages
    family-tree/          # Protected family tree page
    gallery/              # Public gallery page
    news/                 # Public news page
    layout.tsx
    page.tsx
  components/             # Reusable UI components
  public/
    icons/                # PWA app icons
    sw.js                 # Service worker
  lib/
    actions/              # Server actions
    supabase/             # Supabase browser/server/admin clients
    api.ts                # API helpers
    auth.ts               # Route protection helpers
    types.ts
  supabase/schema.sql     # Database, RLS, and Storage schema
  .env.example
  package.json
  vercel.json
```

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` from `.env.example`:

```bash
cp .env.example .env.local
```

3. Add your Supabase values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-or-publishable-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

4. Run locally:

```bash
npm run dev
```

## Supabase Setup

1. Go to Supabase and create a new project.
2. Open **SQL Editor**.
3. Paste and run `supabase/schema.sql`.
4. Open **Authentication → Providers** and enable Email.
5. Open **Storage** and confirm the `family-media` bucket exists.
6. Create your first admin account through `/auth/signup`.
7. In Supabase SQL Editor, promote that user:

```sql
update profiles
set role = 'admin'
where id = 'YOUR_AUTH_USER_UUID';
```

## GitHub Setup

1. Create a GitHub repository.
2. From the project root:

```bash
git init
git add .
git commit -m "Initial Family Web Next.js app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

If this folder is inside a larger repo, either move `next-family-web` into its own repository or set Vercel's root directory to `next-family-web`.

## Vercel Deployment

1. Go to Vercel.
2. Click **Add New → Project**.
3. Import your GitHub repository.
4. Set **Root Directory** to `next-family-web` if needed.
5. Framework should auto-detect as **Next.js**.
6. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SITE_URL`
7. Click **Deploy**.

After deployment, update:

```env
NEXT_PUBLIC_SITE_URL=https://your-vercel-domain.vercel.app
```

Also add your Vercel URL in Supabase:

- **Authentication → URL Configuration → Site URL**
- **Authentication → URL Configuration → Redirect URLs**

## Features Included

- Next.js App Router
- TypeScript
- Tailwind CSS
- PWA install support for iPhone and Android
- Service worker with basic offline fallback
- Supabase Auth
- Protected admin dashboard
- Protected family members and family tree pages
- Supabase PostgreSQL tables
- Supabase Storage uploads
- API Route Handlers
- Loading and error states
- Responsive mobile-first layout

## PWA Mobile App Setup

This app is configured as a Progressive Web App.

Included files:

- `app/manifest.ts`
- `public/sw.js`
- `public/icons/icon.svg`
- `public/icons/maskable-icon.svg`
- `components/PwaRegister.tsx`
- `app/offline/page.tsx`

### How family members install it on iPhone

1. Open the deployed website in Safari.
2. Tap the Share button.
3. Tap **Add to Home Screen**.
4. Tap **Add**.
5. Open it from the new Family Web icon.

### How family members install it on Android

1. Open the deployed website in Chrome.
2. Tap the menu button.
3. Tap **Install app** or **Add to Home screen**.
4. Open it from the Family Web icon.

### PWA Notes

- Service workers only run in production builds and secure contexts.
- On Vercel, HTTPS is automatic.
- Locally, test PWA behavior with:

```bash
npm run build
npm run start
```

- iOS does not support every PWA feature, but home-screen install works well.
- For best App Store-like icons later, replace the SVG icons with PNG icons at `192x192`, `512x512`, and Apple touch icon sizes.

## Security Notes

- Do not expose `SUPABASE_SERVICE_ROLE_KEY` in client components.
- Keep admin writes behind `requireApiAdmin`.
- Use Row Level Security policies from `schema.sql`.
- Promote admins manually from Supabase SQL until you build a formal admin approval flow.
- Keep private family data behind Supabase Auth.

## Common Deployment Errors and Fixes

### Missing environment variables

Fix: Add all variables from `.env.example` in Vercel Project Settings.

### Login works locally but not on Vercel

Fix: Add your Vercel domain to Supabase Auth redirect URLs.

### PWA install button does not appear

Fix: Deploy to HTTPS, make sure `/manifest.webmanifest` loads, and run a production build.

### PWA opens but shows old content

Fix: Change `CACHE_NAME` inside `public/sw.js`, redeploy, then refresh the installed app once.

### Upload fails with storage permission error

Fix: Run the Storage policies in `supabase/schema.sql` and make sure the user has `profiles.role = 'admin'`.

### Admin dashboard redirects to home

Fix: Your user is authenticated but not admin. Run:

```sql
update profiles set role = 'admin' where id = 'YOUR_AUTH_USER_UUID';
```

### Vercel cannot find package.json

Fix: Set Vercel Root Directory to `next-family-web`.

### Supabase table permission denied

Fix: Confirm Row Level Security policies were created and the user is logged in.

## Recommended Free-Tier Setup

- Vercel Hobby plan for hosting.
- Supabase Free project for database, auth, and storage.
- Keep uploaded images optimized and small.
- Start with one public Storage bucket named `family-media`.
- Use Supabase SQL backups before major schema changes.

## Future Scalability Suggestions

- Add admin approval workflow for family users.
- Add member privacy levels.
- Add relationship editor with visual tree layout.
- Add image resizing before upload.
- Add email notifications for signup approval.
- Add audit logs for admin changes.
- Add database backups and export tools.
- Add full-text search for members and news.
