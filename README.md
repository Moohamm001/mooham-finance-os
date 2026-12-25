# Finance OS

A Thai-language personal finance dashboard, investment notebook and trading journal using the Glass Theme design system, React, Vinext, TypeScript and Cloudflare D1.

**This is a sanitized, portable source edition, not a public copy of a private deployment.** It starts with a blank dataset. There are no personal records, production settings, credentials or deployed database identifiers. All test fixtures are synthetic.

## Capabilities

- Income and expense ledger, category budget planning, cashflow trends and manual cash/debt snapshot.
- Investment lots with user-entered currency conversion, valuation and realized/unrealized profit and loss.
- Day or swing trading journal, long/short, entry/stop/target, risk/reward, position sizing and realized P/L.
- CSV exports, JSON backup/restore with explicit replacement confirmation, schema validation and integer satang for stored cash amounts.
- Single-owner private storage; optimistic revision checks reject conflicting writes.

This application is a **record-keeping tool**, not a brokerage: it never sends orders, connects to banks, or fetches live market quotes. Neither tax nor slippage calculations are guaranteed; always verify decisions independently.

## Architecture

```
Browser / Thai responsive UI -> authenticated Vinext worker
                                   -> GET /api/finance
                                   -> PUT /api/finance (same-origin + revision check)
                                   -> Cloudflare D1 (owner snapshot)
```

The public portable edition uses a different authentication adapter from a managed Sites deployment. It fails closed without a password secret (minimum 24 characters); the browser authenticates with username `owner`. HTTPS is required except for loopback local development. Use a unique high-entropy ASCII password, a supported HTTPS domain and an additional protective gateway/rate limit for any internet deployment; never run financial-data software on an unrestricted public origin. Static assets carry no financial records. This is single-owner, not a multi-tenant identity system.

## Local setup

Requires Node 24 and npm. No live account or external database is needed for a local preview.

1. `npm ci`
2. `npm test`
3. `npm run build`
4. Initialize the local D1 database:
   ```bash
   npx wrangler d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_finance_snapshot.sql
   ```
5. Create an ignored file named `dist/server/.dev.vars` containing a unique high-entropy password:
   ```dotenv
   FINANCE_OWNER_PASSWORD=<generate-a-unique-secret-not-this-placeholder>
   ```
6. `npm start` then open the loopback URL reported by Wrangler and sign in as `owner`.

The placeholder D1 identifier in Vite is solely for local builds. It is not a real database.

## Own hosting (Cloudflare Workers)

The build produces a worker configuration in `dist/server/wrangler.json`. Provision your own D1 database, replace the placeholder with the actual database ID within **private deployment configuration** (never commit real IDs), apply the migration remotely using that config, and set the Worker secret with `wrangler secret put FINANCE_OWNER_PASSWORD --config dist/server/wrangler.json`. Deploy via Wrangler only after reviewing the configured database, authentication, HTTPS and access restrictions. Disable request logging for sensitive deployments; do not send financial snapshots to telemetry or production logs. Keep database and exported backup access restricted. Use a persistent database and separate staging/production environments. No external account or production deploy is included in this repository.

## Tests and privacy

`npm test` evaluates schema rules, money calculations, CSV injection protection, position size, and authentication. `npm run build` includes a TypeScript check. Local integration tests run against synthetic records only. Keep personal JSON/CSV backups and all secrets outside Git; never add them to an issue, release or action artifact.

The UI is adapted from the Glass Theme template. Third-party attribution and license notices are preserved under `public/` and `worker/`. Public source visibility does not in itself grant any additional license rights.
