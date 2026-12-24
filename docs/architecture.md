# Architecture

## Current implementation

- `client/client-operations-platform/` is an Angular 22 CLI application using standalone components, TypeScript, external HTML templates, and CSS. The root component renders a standalone `Header` from `src/app/shared/header/` and a router outlet inside a flexible main region, followed by a shared `Footer` from `src/app/shared/footer/`. The shell keeps the footer at the bottom of short pages in normal document flow. The footer uses the sign-in designs’ brand, description, copyright, and fragment navigation; mobile stacks content, tablet aligns it side by side, and desktop uses equal-width background panels. It spans the viewport with minimum heights of 280px on mobile and 200px from 640px, growing naturally for wrapped or enlarged text. The header uses scoped dark colors, plain CSS breakpoints at 640px and 1024px, a local logo through `NgOptimizedImage`, and Manrope/Inter fonts from Google Fonts with sans-serif fallbacks. Desktop separates brand and navigation into equal-width panels; smaller screens use one bar. About and Sign in use fragment links to the page sections. The lazy-loaded `Signin` component in `src/app/features/signin/` renders at `/sign-in`, with `/` redirecting there through the existing router outlet in `app.html`. Its plain CSS stacks the form above the role overview on mobile/tablet and places the overview on the left of an equal-width desktop split. Native inputs are unbound; a local signal controls only password visibility. Submission is prevented and the Sign in button is marked inactive with `aria-disabled`; authentication, validation, loading/error states, business features, and HTTP services are not implemented. Input outlines are lighter than the design reference to meet non-text contrast requirements.
- `server/src/` contains the Express application (`app.ts`) and process entry point (`server.ts`). The entry point listens on `PORT`, defaulting to 3000. The application currently returns a connection response from its root middleware.
- The backend uses ES modules and TypeScript with NodeNext module resolution. Source imports use `.js` extensions for compiled runtime compatibility. `npm run build` in the server emits into `dist/`; development runs the source through `tsx`.
- PostgreSQL persistence, migrations, authentication, authorization, external integrations, and business workflows remain planned in the product specification.

## Demo data

`client/client-operations-platform/src/app/demo-data/` contains five temporary TypeScript modules for building the authenticated landing-page layouts. The lazy-loaded authenticated landing component uses the demo account ID from route data to render the coordinator, client, or technician preview inside the existing app shell. It joins fixtures by ID and uses the fixed preview clock to format and group visits. Workflow controls are disabled in the previews.

- `accounts.ts` holds public fictional account identities, role types, and default account IDs for Maya Chen (coordinator), Elena Vance (client), and Devon Brooks (technician). Client accounts link to `clients.ts` through `clientId`; staff accounts have no client link. Emails use `example.com`; no credentials are included.
- `clients.ts` holds service addresses and neighborhoods. `coordinators.ts` and `technicians.ts` hold staff profiles linked to accounts through `accountId`, avoiding duplicate names and initials.
- `requests.ts` exports requests, separate visits linked by `requestId`, request display labels, and an empty request array for the client empty-state preview. A visit's `technicianAccountId` identifies the assigned technician. Filter requests by client ID and visits by technician account ID when building role previews; this is not an authorization boundary.

The fixtures follow `docs/designs/landing_page_authenticated/` with consistent records across screen sizes. Elena has three requests. Devon has three visits on December 16 and one on December 17; Claire's conflicting design assignment is resolved to Devon at 2:30–3:30 PM on December 16. Other appointments belong to Jordan Patel. The full fixture set has four new requests, three awaiting review, and six scheduled visits on December 16; derive totals from full arrays rather than displayed subsets (the reference's “6 active” is not a fixture total).

Use `demoReferenceTime` (`2026-12-16T16:00:00Z`) and `demoTimeZone` (`America/Chicago`) for predictable previews instead of the real clock. All timestamps are UTC ISO strings. This is a demo-only timezone and categories are illustrative; neither settles the pending production decisions. Request/visit statuses follow `SPEC.md`; “Awaiting review” maps to `WORK_COMPLETE`, and the client's “Completed” maps to `CLOSED`. The design's “In progress” is represented by `SCHEDULED`, without adding a workflow status. Completed visit samples support closed or awaiting-review requests; reports and status-event histories are outside this landing-page fixture slice.

Arrays and record properties are readonly at the TypeScript boundary. The landing component imports them directly until frontend services and backend pagination replace them. Do not use these records to implement authentication or treat client filtering as access control.

## Tooling

The root, client, and server have independent npm manifests and lockfiles; this repository does not use npm workspaces. Install all three packages before running root verification commands.

The root Prettier configuration is the single formatting source of truth, including Angular HTML parsing. Root formatting scripts target client TypeScript/HTML and server TypeScript. Generated output, dependencies, Angular caches, and coverage are ignored by Prettier.

The client ESLint flat config uses CommonJS and Angular's lint builder, with recommended TypeScript, Angular, and template accessibility checks. The server flat config uses ES modules, recommended JavaScript/TypeScript checks, and Node globals. Unused backend arguments and variables may use an underscore prefix. Both configurations apply `eslint-config-prettier` last to disable conflicting style rules.

The root `ci:check` command checks formatting and then lints both subprojects without rewriting files. Builds and backend type checking are separate commands documented in the README.
