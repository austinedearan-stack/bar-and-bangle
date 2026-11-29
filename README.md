# Bar and Bangle!

Online shop for bangles and arm cuffs. Cloudflare Workers, D1 and plain JavaScript.

## Run

```
npm install
npm run db:migrate
npm run dev
npm run seed
```

Runs on http://localhost:8788. Needs a `.dev.vars` file with `ADMIN_PASSWORD` and `SESSION_SECRET`. Add `MPESA_ENV=simulate` to test checkout without M-Pesa. The admin is at `/admin`.

## Deploy

```
npx wrangler d1 create bar-and-bangle
npm run db:migrate:remote
npm run deploy
```

Put the database id in `wrangler.toml` first. M-Pesa uses the secrets `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_SHORTCODE` and `MPESA_PASSKEY`.
