# Supabase Migration to New Organization (Next.js)

This project is now configured for a fresh Supabase target and **must not** deploy to the legacy project.

## Target
- Organization: `Designer Finder Data Next.js`
- Data policy: no table/auth data migration, structure only

## 1. Create and Link New Project
1. Create a new Supabase project in the organization `Designer Finder Data Next.js`.
2. Copy the new project reference and replace:
   - `supabase/config.toml` -> `project_id = "YOUR_NEW_PROJECT_REF"`

## 2. Configure Environment Variables
Use Next.js environment names:

```bash
NEXT_PUBLIC_SUPABASE_URL="https://YOUR_NEW_PROJECT_REF.supabase.co"
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="YOUR_NEW_ANON_KEY"
NEXT_PUBLIC_SITE_URL="https://designer-finder.com"
REVALIDATE_SECRET="replace-with-random-secret"
```

`VITE_*` variables are still supported as fallback during migration, but should be removed once cutover is complete.

## 3. Deploy Database Structure (No Data)
Run migrations against the new project only:

```bash
supabase link --project-ref YOUR_NEW_PROJECT_REF
supabase db push
```

## 4. Deploy Edge Functions
Deploy all functions from `supabase/functions/*`:

```bash
supabase functions deploy --project-ref YOUR_NEW_PROJECT_REF
```

## 5. Verify
- Tables, enums, RLS policies and RPCs exist in new project.
- No existing profile/auth data is present (clean start).
- Next.js app reads from new `NEXT_PUBLIC_SUPABASE_*` values.
