# Simple Things

Business website for [Simple Things Limited](https://simplethin.gs), rebuilt on EmDash and deployed to Cloudflare Workers.

## Structure

- `emdash-app/` - Astro + EmDash CMS application
- `emdash-app/seed/seed.json` - migrated content, collections, fields, menus, and redirects
- `emdash-app/src/pages/` - public pages and API routes
- `emdash-app/wrangler.jsonc` - Worker routes, D1, R2, KV, and public Turnstile config

## Local Development

```bash
cd emdash-app
npm install
npm run dev
```

The CMS is available at `/_emdash/admin`.

After logging in with the EmDash CLI, the 1.0 content model can be applied to
another environment with:

```bash
cd emdash-app
npm run cms:configure-emdash-1
```

This creates the homepage block types, post/project relations, collection
editor settings, and legacy redirects used by the production site.

## Dependency checks

This change was tested with Node 26 and npm 11. From `emdash-app`, run
`npm ci --strict-peer-deps`, `npm run typecheck`, `npm run build` and
`npm run test:worker`. The last command loads the built Worker in temporary
local storage. It checks all three social card routes, the footer position,
missing content and drafts. No production bindings or account are required.

The social image renderer now uses Satori and Resvg directly. The old
wrapper built its own renderer into its JavaScript. Overriding its declared
dependency would leave that copy in use. The two Inter weights come from
Fontsource under the SIL Open Font License in `@fontsource/inter/LICENSE`.
Only the server-side cards use these copies. The site's text fonts are unchanged.

Review the npm overrides as the parent packages change. Keep the SVG selector
libraries together and test EmDash HTML imports and media references. Remove
an override when the upstream requirements permit a supported version, then
recheck the lock, type checks, build and Worker tests. Check the Cloudflare
adapter and Miniflare together when updating the WebSocket dependency.

**Running cost.** A card request uses the existing Worker with no new schedule,
storage binding or remote font fetch. A local replay of 22 renders made zero
external requests. The previous renderer attempted 46 with the same fixtures.
Cloudflare does not charge a separate Workers request for these subrequests.
The bundle is larger. Check [Worker limits](https://developers.cloudflare.com/workers/platform/limits/)
and compare billed CPU and card traffic against the existing plan before rollout.

## Build And Deploy

```bash
cd emdash-app
npm run typecheck
npm run build
npx emdash migrate --status
npx emdash migrate
npx wrangler deploy
npx emdash migrate --check
```

EmDash 1.x writes `.emdash/migrations.json` during the build. Review the
migration status before applying it, run the migrations against the intended
D1 database, then verify that no migrations remain after deployment.

The `emdash migrate` CLI calls the Cloudflare API directly, so it needs
`CLOUDFLARE_API_TOKEN` (with D1 edit access) and `CLOUDFLARE_ACCOUNT_ID` in the
environment; Wrangler's own login is not enough. Without them, the deployed
Worker applies pending migrations itself on its first request (EmDash's default
`runtime: "auto"` mode), which is how the 1.6 upgrade was applied.

Before an upgrade, record a D1 Time Travel bookmark as the rollback point
(`npx wrangler d1 time-travel info simplethings-cms-prod`). `wrangler d1 export`
cannot export the full database because of the search (FTS5) tables, so export
the regular tables with repeated `--table <name>` flags if you want a local
copy.

npm 11 only runs dependency install scripts listed under `allowScripts` in
`package.json`; `esbuild` and `workerd` are approved there and `fsevents` is
denied, matching the pnpm `allowBuilds` list.

`src/worker.ts` extends EmDash's `EmDashWorker` (EmDash 1.7+) so scheduled
publishing can purge the Workers Cache. Add custom routes inside its `fetch`
before `super.fetch(request)`.

Production also uses a one-minute Worker schedule for publishing, AI Search
reindexing, cleanup, and daily backups. Backups are retained in R2 for 30 days;
AI Search indexes the `posts` and `projects` collections. Keep the `CACHE`,
`SESSION`, `MEDIA`, `DB`, and `AI_SEARCH` bindings in `wrangler.jsonc` when
creating another environment.

## Contact Form Protection

The contact form uses Cloudflare Turnstile with server-side validation, a honeypot field, submit timing checks, and D1 rate limiting.

The public widget key and approved production hostnames live in
`emdash-app/wrangler.jsonc`. The matching secret is stored only as the
`TURNSTILE_SECRET_KEY` Worker secret. To rotate it, create or rotate the
Turnstile widget and update the Worker secret without committing the value:

```bash
cd emdash-app
npx wrangler secret put TURNSTILE_SECRET_KEY
```
