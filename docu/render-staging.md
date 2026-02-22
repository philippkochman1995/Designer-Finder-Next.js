# Render Staging Setup (SSR)

This project now ships with an SSR server (`server/server.mjs`).
Use this guide to create a password-protected staging environment on Render while production stays on Lovable.

## 1. Prepare git flow

- Keep `main` as the Lovable/live branch.
- Create and push a dedicated `staging` branch:

```bash
git checkout -b staging
git push -u origin staging
```

## 2. Create Render service

Use either Render Blueprint (`render.yaml`) or manual setup.

### Option A: Blueprint (recommended)

- In Render: `New` -> `Blueprint` -> connect this repo.
- Render reads `render.yaml` and creates service `designer-finder-staging`.

### Option B: Manual

- `New` -> `Web Service`
- Runtime: `Node`
- Branch: `staging`
- Build Command: `npm ci && npm run build:ssr`
- Start Command: `npm run start:ssr`
- Health Check Path: `/healthz`
- Auto Deploy: enabled

## 3. Configure environment variables in Render

Set these variables in Render service settings:

- `NODE_ENV=production`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_SUPABASE_PROJECT_ID` (if used)
- `STAGING_BASIC_AUTH_USER`
- `STAGING_BASIC_AUTH_PASS`

Important: password protection is only active when both `STAGING_BASIC_AUTH_USER` and `STAGING_BASIC_AUTH_PASS` are set.

## 4. Verify deployment

- `GET /healthz` returns `200` + `ok` (no auth required)
- Opening `/` requires Basic Auth
- After login, run smoke checks:
  - `/`
  - `/designer?profession=grafikdesign`
  - `/profil/<valid-slug>`
  - `/profil/<invalid>` -> `404`
  - `/merkliste/s/<invalid>` -> `404`

## 5. Promote changes

- Test on `staging` branch first.
- Merge `staging` -> `main` only after Go decision.
