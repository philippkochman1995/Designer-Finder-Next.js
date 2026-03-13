# Designer Finder (Next.js SSR)

## Stack
- Next.js (App Router)
- React + TypeScript
- Tailwind + shadcn/ui
- Supabase

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure env vars (`.env.local`):
   ```bash
   NEXT_PUBLIC_SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="YOUR_ANON_KEY"
   NEXT_PUBLIC_SITE_URL="https://designer-finder.com"
   REVALIDATE_SECRET="replace-with-random-secret"
   ```
3. Run dev server:
   ```bash
   npm run dev
   ```

## Scripts
- `npm run dev` -> Next.js dev server
- `npm run build` -> production build
- `npm run start` -> run production server
- `npm run test` -> Vitest tests

## SEO
- Public pages use SSR/ISR depending on route.
- Metadata is handled via Next.js Metadata API.
- `robots.txt` and `sitemap.xml` are generated from app routes.

## Supabase Migration
See `docu/supabase-nextjs-migration.md` for the new organization setup and structure-only deployment workflow.
