# PureCharge Website — agent notes

## Stack

- PERN: PostgreSQL + Express + React + Node.js. The project is no longer a
  static frontend; the website content is served from PostgreSQL through the
  Express API in `server/`.
- `client/` — Vite + React + React Router. Public pages live in
  `client/src/pages`; the CMS UI lives in `client/src/pages/admin`.
- `server/` — Express 4, `pg`, JWT auth (`bcryptjs`). All API routes are under
  `/api`. Admin routes require a Bearer token.
- `database/` — canonical schema (`schema.sql`) and seed data (`seed.sql`).
  Keep schema changes in `database/schema.sql` (and a matching seed if needed).
- The database is hosted on Neon (not local); `DATABASE_URL` in `server/.env`
  carries the connection string and SSL is enabled automatically for non-local
  hosts (`server/src/db-config.js`).

## Conventions

- Do not hardcode business content in the client. Add or change content through
  the CMS tables (services, brands, equipment, gallery, testimonials,
  trust_reasons, page_headers, settings).
- Public content is exposed once at `GET /api/content`; the client consumes it
  through `useSiteContent()` / `useSettings()` in `client/src/lib/content.jsx`.
  The response includes only `approved` rows from `customer_reviews`.
- Customer review submissions use `POST /api/reviews` and default to `pending`.
  Moderation endpoints are under `/api/admin/reviews`; never expose pending or
  rejected reviews through the public content endpoint.
- New CMS resources must be added to the whitelist in
  `server/src/resources.js` and to the admin field config in
  `client/src/pages/admin/admin.jsx`.
- Never put secrets in the repo. Server configuration belongs in `server/.env`.
- Images are served from `client/public/images/` and referenced by path from
  the database.

## Commands

- `npm run dev` — API (4000) + client (5173) together
- `npm run db:setup` / `npm run db:seed` — create schema / seed content + admin
- `npm run build` — production build of the client (the server runs directly)
- `npm start` — serve the API and built client from `server`
