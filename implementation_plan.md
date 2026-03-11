# Eddie Bar Deployment Readiness Audit & Plan

## Repository Audit Results
The project is structurally sound, compiles cleanly (`npx tsc --noEmit` returned 0 errors), and the database models have been verified for production. However, there are a few critical gaps that **will break or compromise** the application upon first deploy to a public URL:

1. **Prisma Neon Configuration:** Neon Postgres requires an explicit `directUrl` alongside `url` for Prisma to successfully run database schema pushes/migrations from the Vercel build environment.
2. **Hardcoded Admin Credentials:** The current authentication logic ([src/auth.ts](file:///c:/Users/Joe%20Strive/Desktop/Eddie%20Bar/src/auth.ts)) hardcodes the password `eddie123`. This is not production-safe and must be moved to an Environment Variable.
3. **Unprotected Admin Sub-Routes:** While the main `/admin` dashboard checks the session, sub-pages like `/admin/cms/home` currently lack an authentication check. This means anyone guessing the URL could potentially alter database settings.

---

## Proposed Changes

> [!WARNING]
> Please review these security and configuration changes before I apply them and proceed with the deployment sequence.

### 1. Database Configuration
#### [MODIFY] [prisma/schema.prisma](file:///c:/Users/Joe%20Strive/Desktop/Eddie%20Bar/prisma/schema.prisma)
Add `directUrl` to support Neon Postgres migrations from Vercel.
```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

### 2. Authentication & Security
#### [MODIFY] [src/auth.ts](file:///c:/Users/Joe%20Strive/Desktop/Eddie%20Bar/src/auth.ts)
Remove the hardcoded "eddie123" password. Implement `process.env.ADMIN_EMAIL` and `process.env.ADMIN_PASSWORD` checks instead.

#### [NEW] `src/app/[locale]/admin/layout.tsx`
Create a master layout wrapper for the entirely of the `/admin` route tree that strictly enforces an active [auth()](file:///c:/Users/Joe%20Strive/Desktop/Eddie%20Bar/src/auth.ts#11-18) session before yielding `children`. This will aggressively safeguard the CMS and settings pages.

---

## Vercel Environment Variables Guide

Once these fixes are applied and the Github Repo is pushed to Vercel, you **must populate the following exact Environment Variables** in the Vercel dashboard prior to the first build:

> [!TIP]
> **Neon Connection Strings:**
> Neon provides a **Pooled Connection** (ends with `?sslmode=require`) and a **Direct Connection**.
> Assign the **Pooled** URL to `DATABASE_URL` and the **Direct** URL to `DIRECT_URL`.

| Vercel Variable | Description |
|---|---|
| `DATABASE_URL` | Neon Postgres **Pooled** connection string. |
| `DIRECT_URL` | Neon Postgres **Direct** connection string. |
| `AUTH_SECRET` | A random 32-character string used to encrypt JWT cookies (`openssl rand -base64 32`). |
| `AUTH_URL` | The production URL of the deployed application (e.g., `https://eddiebar.com`). *Vercel often infers this automatically, but it's safe to set explicitly.* |
| `ADMIN_EMAIL` | The preferred email login for the admin dashboard (e.g., `admin@eddiebar.com`). |
| `ADMIN_PASSWORD` | A strong password to protect the FOH operations. |

---

## Verification Plan

### Automated Checks
- Run `npm run build` locally to ensure the new layout and auth changes do not break static rendering.
- Verify `npx prisma db push --preview-feature` does not trigger deprecation warnings with the new schema configuration.

### Manual Verification
- After deployment, load the public URL.
- Test routing to `/admin/cms/home` while incognito—it should redirect to `/admin/login`.
- Login using the new dynamic environment-based credentials.
- Test Hero Video layout on iOS/Mobile Safari. (The MP4 asset works correctly as a static file, provided it's under 10MB to avoid Vercel edge timeout limits during fetch).
