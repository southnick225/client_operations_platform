# Client Operations Platform

An application in development for an in-home tech support business to manage service requests, scheduled visits, technician reports, and coordinator review.

## Current status

The repository contains an Angular 22 client with a responsive sign-in page and shared header and footer using plain CSS and a minimal Express server that returns a connection response. The `/sign-in` page (also opened from `/`) follows the mobile, tablet, and desktop sign-in designs, including the role overview. About and Sign in links target the page sections. This is a visual preview: the Sign in button is inactive; password visibility can be toggled. Authentication, business workflows, and PostgreSQL persistence remain planned in [SPEC.md](SPEC.md).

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

For development, run these commands in separate terminals:

```sh
npm --prefix client/client-operations-platform start
npm --prefix server run dev
```

Run a local PostgreSQL instance and set `DATABASE_URL` in `server/.env` to your PostgreSQL connection string. Both server commands load this file when present, and environment variables set outside the file take precedence. The server checks PostgreSQL before accepting requests and exits if the check fails. It defaults to port 3000. Set `PORT` to override it. Database migrations, seeding, and deployment are not implemented.

## Verification

From the project root:

```sh
npm run format       # Format client TypeScript/HTML and server TypeScript
npm run ci:check     # Check formatting, then lint both subprojects
npm --prefix server run typecheck
npm --prefix server run build
npm --prefix client/client-operations-platform run build
```

CI should install all three packages with the setup commands before running `npm run ci:check`. No hosted CI workflow is configured. The server build emits `server/dist/server.js`; run it with `npm --prefix server start`.

The root `.prettierrc` is shared by both subprojects. Root VS Code settings enable Prettier formatting on save when the Prettier extension is installed. ESLint checks code and Angular templates separately from Prettier.
