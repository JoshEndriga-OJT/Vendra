# Vendra

A white-label e-commerce CMS demo: a database-driven storefront and a protected admin at `/admin`.

**Stack:** Next.js 16 (App Router), TypeScript, Tailwind CSS 4, PostgreSQL, Prisma 7, Lucide.

## Local setup

Requires Node 20.19+ and a PostgreSQL database.

```bash
npm install
cp .env.example .env      # fill in the values
npm run db:deploy         # apply migrations
npm run db:seed           # sample data and admin user
npm run dev               # http://localhost:3000
```

## Environment variables

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Database connection. `DATABASE_URL_POOLED`, if set, is used at runtime instead |
| `DIRECT_URL` | Direct connection for migrations and seed (optional; falls back to `DATABASE_URL`) |
| `SESSION_SECRET` | Signs admin sessions, 32+ characters (`openssl rand -base64 32`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin created by the seed. Required for non-local databases |

## Demo admin login (local database only)

- Email: `admin@vendra.local`
- Password: `vendra-demo-123`

These are public, so the seed refuses to use this password on a non-local database. Set your own `ADMIN_EMAIL` and `ADMIN_PASSWORD` there.

## Database

- Change the schema, then create a migration: `npm run db:migrate -- --name your_change`
- Apply migrations to a deployed database: `npm run db:deploy`
- Seeding is safe to re-run. It never overwrites existing rows, so it does not reset a password.

## Deploy to Vercel

1. Import this repository in Vercel and add a PostgreSQL database (for example Prisma Postgres from the Marketplace).
2. In the project's environment variables, set `SESSION_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` for Production. Check that `DATABASE_URL` exists. Prisma Postgres adds it, plus `DATABASE_URL_POOLED`, which the app uses when present. With other providers, set `DATABASE_URL` (pooled) and `DIRECT_URL` (direct).
3. Keep "Enable access to System Environment Variables" turned on, then deploy.

Production builds run `vercel-build`, which applies migrations and seeds the database before `next build`. A failure there fails the deployment. Seeding never overwrites existing rows, but if you delete every category or every homepage section, the samples return on the next deploy.

Preview builds skip both steps. Point previews at a separate database that you migrate yourself.

## Structure

```
prisma/                 schema, migrations, seed
public/seed/            sample artwork
src/app/(store)/        home, shop, product, cart
src/app/admin/          login and (panel)/ CMS pages
src/app/api/            public, auth and /admin REST routes
src/components/         sections/, store/, admin/, ui/
src/lib/                database, auth, validation, cart
src/proxy.ts            redirects signed-out visitors away from /admin
```

## Image uploads

Media is URL-based. To add uploads, implement `UploadProvider` in `src/lib/upload.ts` (Vercel Blob or Cloudinary). `POST /api/admin/upload` is already protected and validated; add a file input to `ImageField` to use it.

## Demo limitations

- No online payment, customer accounts, stock quantities or emails. Promo codes are display only.
- Rate limiting for login and checkout is in memory, so it is per server instance. Use a shared store for real traffic.
- Signing out clears the cookie; a copied token stays valid until it expires (7 days) or the user is removed.
- The admin order list shows the latest 200 orders.
