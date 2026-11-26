# Setup and deployment

Use Node.js 22.13 or later. Run `npm ci` and `npm run dev`. Open [localhost:3000](http://localhost:3000). For a production preview, run `npm run build` then `npm start`. Fonts, papers and illustrations are local assets.

## Enable accounts

1. Copy `.env.example` to `.env.local`.
2. Create a GitHub OAuth app in Developer settings. Use `http://localhost:3000` as the homepage and `http://localhost:3000/api/auth/callback/github` as the authorisation callback. Put its client ID and client secret in `GITHUB_ID` and `GITHUB_SECRET`.
3. Generate an Auth.js secret with `npx auth secret`, or generate 32 random bytes with a password manager. Set `AUTH_SECRET` in the local environment.
4. Create a Neon PostgreSQL database. Run [the migration](../db/001_progress.sql) in its SQL editor. Set `DATABASE_URL` to its connection string, including SSL settings.
5. Restart the application. Sign in after playing as a guest. Stats and the reading shelf merge into the GitHub account.

All four values enable account features. A connection failure leaves the local copy available. Never add populated environment files to Git.

## Deploy to Vercel

Import the public `holsoma/zeroshot` repository as a Next.js project. Use the repository root and the default build command. The production project uses `zeroshot-lac.vercel.app`. Use a separate GitHub OAuth app with the production homepage and `https://zeroshot-lac.vercel.app/api/auth/callback/github` callback. Configure its credentials, the Auth.js secret and the migrated database in Vercel, then deploy. The guest deployment works with none of those values.

If the project uses a different hostname, set `NEXT_PUBLIC_SITE_URL` to its origin and update the GitHub callback before publishing links. Check a guest solve, reload, share, login and a second device against the deployed origin.
