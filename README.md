# The Dina Times

Bilingual (English + Malayalam) newspaper platform. See [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) for the full plan.

## Status

- Reader site, showing content from the editorial app. Publishing refreshes the affected pages within seconds.
- Editorial app (Payload CMS) with stories, roles, review stages, Site Text & Labels, Home Page and breaking alerts.

## Requirements

- Node.js 22.13 or later
- pnpm (`npm install --global pnpm@11.28.11`)
- Docker Desktop (for the local PostgreSQL database)

## Run locally

```sh
pnpm install
docker compose up -d              # PostgreSQL on localhost:5432
pnpm --filter @dina/cms seed      # adds any missing sample stories and photos (safe to re-run)
pnpm dev                          # reader on :3000, editorial app on :3001
```

- Reader site: http://localhost:3000
- Editorial app: http://localhost:3001/admin. The first account you create becomes the admin.

No `.env` file is needed locally; everything defaults to the local setup.

If the editorial app isn't running, the reader site shows the sample content from `packages/content` (development only, with a warning in the terminal). To work on design without the editorial app, start the reader with `CONTENT_SOURCE=sample`.

### Load the sample data on another computer

The sample dataset is already in this repository under `packages/content/src/sample/`;
the insert script is `apps/cms/src/seed.ts`. There is no separate SQL dump to
download. On the other computer, clone or pull this repository, install Node.js,
pnpm and Docker Desktop, then run from the repository root:

```sh
pnpm install
docker compose up -d --wait
pnpm --filter @dina/cms seed
pnpm dev
```

The seed inserts the sample sections, authors, stories, home page, labels and
breaking alert into the local PostgreSQL database. It also generates placeholder
photos locally. Open http://localhost:3001/admin to create the first admin
account and edit the content.

The seed can be run again: it adds missing sample records and photos without
replacing edited stories. It fills the home page and site text only when not
already set, and adds sample alerts only when there are no alerts. It does not
copy accounts, edits, or uploaded photos from another computer; use a separate
database and media backup if you need those.

### Settings

| Variable | App | Local default | Production |
|---|---|---|---|
| `DATABASE_URL` | editorial | Docker database | Required (Neon) |
| `PAYLOAD_SECRET` | editorial | development value | Required, long random string |
| `CMS_URL` | both | `http://localhost:3001` | Required: the editorial app's URL |
| `READER_URL` | editorial | `http://localhost:3000` | Required: the reader site's URL |
| `REVALIDATE_SECRET` | both | development value | Required, same value in both apps |
| `NEXT_PUBLIC_SITE_URL` | reader | `http://localhost:3000` | The public site address |
| `CONTENT_SOURCE` | reader | `cms` | Leave unset. `sample` uses the sample files |

Production never falls back to sample content: if the editorial app can't be reached, the reader build fails instead.

Other commands:

```sh
pnpm build          # production build; needs the editorial app running (reader) and DATABASE_URL + PAYLOAD_SECRET (editorial)
pnpm test           # unit tests
pnpm typecheck
```

## Layout

```
apps/reader        Next.js reader site
apps/cms           Payload CMS editorial app (admin at /admin)
packages/content   Content model and query functions (editorial app or sample files), sample stories, default site text
packages/ml-tools  Malayalam helpers: Kollavarsham date, chillu normalization, language detection
```

## Where to change things

Content (stories, photos, labels and their languages, sections, the home page layout, breaking alerts) is edited in the editorial app at http://localhost:3001/admin.

In code:

| To change | Edit |
|---|---|
| Default labels, used when the editorial app has none saved | `packages/content/src/site-text.ts` |
| Sample stories and the home page layout used by the seed | `packages/content/src/sample/` |
| Fonts | `apps/reader/src/lib/fonts.ts` |
| Colors and the English/Malayalam type scale | `apps/reader/src/app/globals.css` |
