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
| `DATABASE_URL` | Pooled connection used at runtime |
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

1. Create a PostgreSQL database (for example Neon) and copy both the pooled and direct URLs.
2. Import this repository in Vercel.
3. Add `DATABASE_URL`, `DIRECT_URL` and `SESSION_SECRET` in the project's environment variables.
4. From your machine, with `.env` pointing at the production database and your own `ADMIN_EMAIL` / `ADMIN_PASSWORD` set, run `npm run db:deploy` then `npm run db:seed`.
5. Deploy. `postinstall` regenerates Prisma Client on every build.

Run `npm run db:deploy` again whenever you add a migration. Use a separate database for preview deployments.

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
