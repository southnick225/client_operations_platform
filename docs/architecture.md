# Architecture

## Current implementation

- `client/client-operations-platform/` is an Angular 22 CLI application using standalone components, TypeScript, external HTML templates, and CSS. The root component renders a standalone `Header` from `src/app/shared/header/` and a router outlet inside a flexible main region, followed by a shared `Footer` from `src/app/shared/footer/`. The shell keeps the footer at the bottom of short pages in normal document flow. The footer uses the sign-in designs’ brand, description, copyright, and fragment navigation; mobile stacks content, tablet aligns it side by side, and desktop uses equal-width background panels. It spans the viewport with minimum heights of 280px on mobile and 200px from 640px, growing naturally for wrapped or enlarged text. The header uses scoped dark colors, plain CSS breakpoints at 640px and 1024px, a local logo through `NgOptimizedImage`, and Manrope/Inter fonts from Google Fonts with sans-serif fallbacks. Desktop separates brand and navigation into equal-width panels; smaller screens use one bar. About and Sign in use fragment links to the page sections. The lazy-loaded `Signin` component in `src/app/features/signin/` renders at `/sign-in`, with `/` redirecting there through the existing router outlet in `app.html`. Its plain CSS stacks the form above the role overview on mobile/tablet and places the overview on the left of an equal-width desktop split. Native inputs are unbound; a local signal controls only password visibility. Submission is prevented and the Sign in button is marked inactive with `aria-disabled`; authentication, validation, loading/error states, business features, and HTTP services are not implemented. Input outlines are lighter than the design reference to meet non-text contrast requirements.
- `server/src/` contains the Express application (`app.ts`) and process entry point (`server.ts`). The entry point listens on `PORT`, defaulting to 3000. The application currently returns a connection response from its root middleware.
- The backend uses ES modules and TypeScript with NodeNext module resolution. Source imports use `.js` extensions for compiled runtime compatibility. `npm run build` in the server emits into `dist/`; development runs the source through `tsx`.
- PostgreSQL persistence, migrations, authentication, authorization, external integrations, and business workflows remain planned in the product specification.

## Tooling

The root, client, and server have independent npm manifests and lockfiles; this repository does not use npm workspaces. Install all three packages before running root verification commands.

The root Prettier configuration is the single formatting source of truth, including Angular HTML parsing. Root formatting scripts target client TypeScript/HTML and server TypeScript. Generated output, dependencies, Angular caches, and coverage are ignored by Prettier.

The client ESLint flat config uses CommonJS and Angular's lint builder, with recommended TypeScript, Angular, and template accessibility checks. The server flat config uses ES modules, recommended JavaScript/TypeScript checks, and Node globals. Unused backend arguments and variables may use an underscore prefix. Both configurations apply `eslint-config-prettier` last to disable conflicting style rules.

The root `ci:check` command checks formatting and then lints both subprojects without rewriting files. Builds and backend type checking are separate commands documented in the README.
