# PureCharge Climate Systems

Website, admin CMS and (in progress) Instant BTU quote engine for PureCharge
Climate Systems — an air conditioning business in Harare, Zimbabwe.

The app is a **single Node service**: Express serves `/api` and the built React
SPA. Data lives in **Neon Serverless PostgreSQL** through **Prisma ORM**.

- **Client:** Vite + React 19 + React Router 7 + Tailwind v4 (plain JavaScript)
- **Server:** Express 4 + Prisma Client, JWT admin auth (`bcryptjs`, 12 rounds)
- **Database:** Neon PostgreSQL

## Structure

```
index.html            Vite entry
vite.config.js        Dev proxy /api → :4000, "@" → ./src
public/               Static assets (images, favicon) served at /
prisma/
  schema.prisma       Single source of truth for the database
  seed.js             Content + Main Admin seed
server/
  index.js            Express app; serves API and ./dist in production
  db.js               Prisma client
  auth.js             JWT signing and admin middleware
  resources.js        Whitelisted CMS resources (Prisma-backed)
  routes/             content, quotes, reviews, admin
  scripts/check-db.js Table counts and connection check
src/                  React app (pages, components, admin CMS)
  pages/admin/        CMS UI at /admin
```

## Setup

Requires Node.js 20+ and a Neon (or any Postgres 14+) database.

```sh
npm install
cp .env.example .env      # then fill DATABASE_URL, JWT_SECRET, ADMIN_*
npm run db:push           # create/sync tables from prisma/schema.prisma
npm run db:seed           # seed content + the Main Admin account
npm run dev               # API on :4000, site on :5173
```

- Site: http://localhost:5173
- API: http://localhost:4000/api
- Admin: http://localhost:5173/admin
- DB check: `npm run db:check` · Studio: `npm run db:studio`

> `npm run db:push` syncs the database to the Prisma schema. On a database that
> still holds the old demo tables it is a destructive change — Prisma will ask
> for `--accept-data-loss`. Confirm before running it against hosted Neon.

## Content management

All marketing content (services, brands, AC units, portfolio, testimonials,
page headings, settings) is stored in Postgres and edited at `/admin`. Customer
reviews submitted on the Why Us page default to `pending` and only `approved`
rows are exposed publicly.

Adding a CMS resource means updating two places: the whitelist in
`server/resources.js` and the field config in `src/pages/admin/admin.jsx`.

## Production

```sh
npm install
npm run build     # builds the SPA into ./dist
npm start         # Express serves /api and ./dist on PORT
```

Deploy as one web service (Render/Railway/VPS). Point `DATABASE_URL` at Neon and
set the remaining env vars from `.env.example`.

## Database model

The Prisma schema follows the architecture spec:

- **Users & security:** `User` (roles), `UserInvite`, `SystemSetting` (developer
  mode), `AuditLog`
- **Business:** `AcUnit`, `QuoteRequest`, `ProjectPortfolio`
- **Content:** `Service`, `Brand`, `Testimonial`, `TrustReason`, `PageHeader`,
  `CustomerReview`

Planned spec features not yet wired: BTU calculator UI, AR wall preview,
invite-based user management, and developer JIT access enforcement.
