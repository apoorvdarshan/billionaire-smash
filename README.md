# Billionaire Smash

Who’s more smash-worthy? Pick one of two randomly paired billionaires and see how your vote changes the community’s Elo rankings.

**[Play a round](https://bsmash.apoorvdarshan.com)** · [View the leaderboard](https://bsmash.apoorvdarshan.com/leaderboard) · [Browse profiles](https://bsmash.apoorvdarshan.com/billionaires)

Click a card to vote, or choose **Skip** for another pair. On your first vote, pick a nickname you’re comfortable sharing: the live feed shows your name alongside your choice. You can share the result or search the leaderboard by name, country, or source of wealth.

## What’s a vote worth?

Everyone starts at **1,400 Elo**. Beating a higher-rated opponent earns more points. Forbes supplies the wealth data, but only votes count toward the leaderboard.

| Matchup | Winner’s Elo | Loser’s Elo |
| --- | ---: | ---: |
| Two newcomers | 1,400 → 1,416 | 1,400 → 1,384 |
| The underdog wins | 1,200 → 1,229.09 | 1,600 → 1,570.91 |
| The favorite wins | 1,600 → 1,602.91 | 1,200 → 1,197.09 |

The [Elo calculation](src/lib/elo.ts) uses a K-factor of 32. The [vote handler](src/app/api/vote/route.ts) saves both ratings, updates the win/loss records, and records the vote in one write batch. The leaderboard rounds ratings to whole numbers for display.

## Development

The app uses Next.js 16, TypeScript, and Tailwind CSS v4. Prisma ORM 7 manages the schema and seed data. The API routes query libSQL directly.

### Run the app with Turso

The [runtime database client](src/lib/db.ts) imports `@libsql/client/web`, which cannot open a local `file:` URL. For voting and leaderboard routes, use a **separate development Turso database** with the [schema](prisma/schema.prisma) already applied. Set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in `.env.local`, then run:

```bash
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000). The [pair route](src/app/api/pair/route.ts) loads the bundled roster when it finds fewer than two entries.

### Prepare local SQLite data

To work with the schema and seed locally, leave `DATABASE_URL`, `TURSO_DATABASE_URL`, and `TURSO_AUTH_TOKEN` unset in your shell and `.env`. After `npm install`, run:

```bash
npm run db:push
npm run db:seed
```

This creates `prisma/dev.db`. The seed reads the [checked-in roster](src/data/billionaires.json) and skips insertion if the database already contains billionaires.

<details>
<summary>Which database does each command use?</summary>

| Operation | Database selection |
| --- | --- |
| `npm run db:push` | [Prisma config](prisma.config.ts) loads `.env` and reads `DATABASE_URL`, defaulting to `file:./prisma/dev.db`. |
| `npm run db:seed` | Runs [the seed script](prisma/seed.ts) directly. It uses `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` from the process environment, falling back to `prisma/dev.db` when the URL is absent. |
| `npx prisma db seed` | Runs the same seed after Prisma loads `.env`. Turso credentials there can direct writes to a remote database. |
| `npm run dev` | Next.js loads `.env.local` overrides for `.env`. Empty Turso values select the unsupported local file fallback. |

Check the destination before seeding. Next.js overrides in `.env.local` don’t protect a production database configured in `.env` from Prisma CLI commands. Installation generates the Prisma client in `generated/prisma/`. Run `npm run db:generate` to regenerate it without database credentials.

</details>

## Code and data

- [Voting arena](src/components/VotingArena.tsx) handles card selection, skips, and sharing. [LiveFeed](src/components/LiveFeed.tsx) displays recent votes.
- [API routes](src/app/api) serve pairs, votes, rankings, the feed, and visitor counts.
- [Roster generator](scripts/generate-billionaires.ts) fetches Forbes Real-Time Billionaires data and photos. Run `npm run generate-data` to refresh the bundled files. Existing database rows are unchanged.

## Deployment

Configure `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` as Cloudflare Worker secrets for the production Turso database. Use `npm run preview` to preview the OpenNext build and `npm run deploy` to publish to Cloudflare Workers.

Live site: [bsmash.apoorvdarshan.com](https://bsmash.apoorvdarshan.com)
