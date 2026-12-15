# Billionaire Smash

Who's more smash-worthy? Vote on billionaires in head-to-head matchups, ranked by Elo.

**Live at [bsmash.apoorvdarshan.com](https://bsmash.apoorvdarshan.com)**

## Tech Stack

- **Framework**: Next.js 16 + TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: Turso (libSQL) in production, queried directly with `@libsql/client`; Prisma ORM 7 for the schema, local SQLite and the seed script
- **Data**: Forbes 400 API

## Getting Started

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

**`.env`** — production database config

```
TURSO_DATABASE_URL=libsql://your-db.turso.io
TURSO_AUTH_TOKEN=your-token
```

**`.env.local`** — local development overrides

```
TURSO_DATABASE_URL=
TURSO_AUTH_TOKEN=
```

Prisma CLI commands read the database URL from `DATABASE_URL` in `prisma.config.ts` and fall back to the local SQLite file `prisma/dev.db`, so `prisma generate` needs no database variables. `prisma.config.ts` loads `.env`, so `npx prisma db seed` passes the `.env` Turso credentials to the seed; `npm run db:seed` without them seeds `prisma/dev.db`.

## Project Structure

```
src/
  app/
    page.tsx              # Arena (voting page)
    leaderboard/page.tsx  # Elo leaderboard
    api/
      pair/route.ts       # Random billionaire pair
      vote/route.ts       # Submit vote
      leaderboard/route.ts
      feed/route.ts       # Live feed
      visitors/route.ts   # Visitor counter
      sync/route.ts       # Forbes data sync
  components/
    LiveFeed.tsx          # Scrolling live ticker
    Nav.tsx
    Footer.tsx
  lib/
    db.ts                 # libSQL client (Turso in production)
prisma/
  schema.prisma
  seed.ts                 # Seeds billionaires with Prisma Client
prisma.config.ts          # Prisma CLI config: schema, database URL, seed command
generated/prisma/         # Generated Prisma Client (gitignored)
```

## Deployment

Deploy to Cloudflare Workers with `npm run deploy` and configure the environment variables as Worker secrets. The app uses Turso as the production database — no filesystem required.

Custom domain: `bsmash.apoorvdarshan.com`
