# Client Operations Platform

An application in development for an in-home tech support business to manage service requests, scheduled visits, technician reports, and coordinator review.

## Current status

The repository contains an Angular 22 client with a responsive sign-in page and shared header and footer using plain CSS and a minimal Express server that returns a connection response. The `/sign-in` page (also opened from `/`) follows the mobile, tablet, and desktop sign-in designs, including the role overview. About and Sign in links target the page sections. This is a visual preview: the Sign in button is inactive; password visibility can be toggled. PostgreSQL migrations and development fixtures are available. Authentication and workflow endpoints remain planned in [SPEC.md](SPEC.md).

Temporary, typed landing-page fixtures live in `client/client-operations-platform/src/app/demo-data/`. They cover all three roles using fictional identities and a fixed December 16, 2026 preview date. Preview the layouts at `/demo/coordinator`, `/demo/client`, and `/demo/technician`. Use `/demo/client?empty=1` for the empty client view. See the [architecture notes](docs/architecture.md#demo-data) for relationships and usage.

## Documentation

- [Product specification](SPEC.md): approved behavior and release scope.
- [API reference](docs/api.md): endpoint documentation as implementation progresses.
- [Architecture](docs/architecture.md): current structure and tooling.
- [Contributor instructions](AGENTS.md): development and verification conventions.

## Setup

Use Node.js 24 (see `.nvmrc`) and npm 11. Install dependencies independently from the project root:

```sh
npm ci
npm --prefix client/client-operations-platform ci
npm --prefix server ci
```

Create a local server configuration from the example file, then set `DATABASE_URL` to your PostgreSQL connection string.

```sh
cp -n server/.env.example server/.env
```

For development, run these commands in separate terminals:

```sh
npm --prefix client/client-operations-platform start
npm --prefix server run dev
```

Start your local PostgreSQL instance before running the server. Server commands load `server/.env` when present, and environment variables set outside the file take precedence. The server checks PostgreSQL before accepting requests and exits if the check fails. It defaults to port 3000. Set `PORT` to override it. Deployment is pending.

## Database migrations

Build the server and run the migrations from the repository root. The migration account must be able to create schema objects and install `btree_gist` in the target database, or have the extension preinstalled.

```sh
npm --prefix server run build
npm --prefix server run db:migrate
```

The command uses `DATABASE_URL` and applies pending files from `server/src/db/migrations/`. Deploy the SQL files at that same relative path under `server/` alongside the build.

## Development demo seed

1. Create a dedicated local database named `client_operations_demo`.
2. Copy [server/.env.example](server/.env.example) to `server/.env` if needed. Set both `DATABASE_URL` and `DEMO_DATABASE_URL` to that database for this setup. Set `NODE_ENV=development` and choose a local-only `DEMO_PASSWORD`.
3. Run the migration commands above, then run the seed.

```sh
npm --prefix server run db:seed
```

The seed imports the existing client fixtures. It keeps the fixed November and December 2026 appointment times, so fixtures marked scheduled may be in the past. Each demo account has a separately salted password hash. Fictional work reports and status events fill in the completed workflow examples. The Angular preview continues to read its own fixtures.

Rerunning the seed preserves existing demo rows when the full fixture set is present. To restore the baseline, reset the fixture rows and seed again.

```sh
npm --prefix server run db:seed:reset
npm --prefix server run db:seed
```

Reset discards edits to seeded rows. It preserves unrelated rows and rolls back if other records still reference seeded rows. Seed and reset require the dedicated database on a loopback host. They run separately from migrations and server startup.

## Verification

From the project root:

```sh
npm run format       # Format client TypeScript/HTML and server source and scripts
npm run ci:check     # Check formatting, then lint both subprojects
npm --prefix server run typecheck
npm --prefix server run build
npm --prefix client/client-operations-platform run build
```

Run the workflow constraint regression check against a migrated, disposable database. It rolls back its test rows.

```sh
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f server/tests/workflow.sql
```

CI should install all three packages with the setup commands before running `npm run ci:check`. No hosted CI workflow is configured. The server build emits `server/dist/server.js`; run it with `npm --prefix server start`.

The root `.prettierrc` is shared by both subprojects. Root VS Code settings enable Prettier formatting on save when the Prettier extension is installed. ESLint checks code and Angular templates separately from Prettier.
