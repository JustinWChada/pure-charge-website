# PureCharge Website (PERN)

Marketing site for PureCharge Climate Systems (Harare, Zimbabwe) built on the
PERN stack: **PostgreSQL + Express + React + Node.js**, written in plain
JavaScript (JSX, no TypeScript).

- `client/` — Vite + React 19 + React Router + Tailwind v4 (public site + admin CMS)
- `server/` — Express API, `pg` database access, JWT admin auth
- `database/` — `schema.sql` and `seed.sql`

## Setup

Requirements: Node.js 20+, and a PostgreSQL database. The site is developed
against **Neon** (hosted Postgres), but any Postgres 14+ instance works.

1. Install dependencies:

   ```sh
   npm install
   ```

2. Create `server/.env` with the required values (`DATABASE_URL`, `JWT_SECRET`,
   `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `PORT`), then paste your connection string
   into `DATABASE_URL` (Neon: *Connect* → *Connection string*, for example
   `postgresql://user:pass@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=verify-full`).
   The database named in the URL must already exist.

3. Create the tables, then seed content and the admin user:

   ```sh
   npm run db:setup
   npm run db:seed
   ```

   `db:setup` applies `database/schema.sql` to the database in
   `DATABASE_URL`. It only attempts `CREATE DATABASE` when the target is
   missing and the server allows it; otherwise create the database in the
   Neon console first. `npm run db:check` prints the connection and table row
   counts at any time.

4. Start the API and the client together:

   ```sh
   npm run dev
   ```

   - Site: http://localhost:5173
   - API: http://localhost:4000/api
   - Admin: http://localhost:5173/admin

## Content management

Sign in at `/admin` with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` from
`server/.env`. The dashboard manages services, brands, pricing units, gallery,
testimonials, why-us cards, page headings, global settings, and quote
requests.

Customer reviews submitted from the Why Us page are stored as `pending` and
stay hidden from the public site. In the admin **Customer reviews** inbox, the
owner can approve and publish them, reject or unpublish them, move them back to
pending, or delete them. Only `approved` reviews are returned by the public
content API.

Changing `ADMIN_PASSWORD` and re-running `npm run db:seed` updates the
password.

## Images

Site images live in `client/public/images/` and are referenced by path from the
database (e.g. `/images/purecharge-technician.jpg`). Until the original files
are added, the site shows a styled placeholder in their place.

## Production build

```sh
npm run build
npm start        # serves the API and client/dist on PORT (default 4000)
```
