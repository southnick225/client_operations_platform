# Client Operations Platform

A planned application for an in-home tech support business to manage service requests from intake through scheduled visits, technician reports, and coordinator review.

## Current status

The repository currently contains the first-release specification and contributor guidance. Application code, dependency manifests, database migrations, and runnable development commands have not been added yet. `docs/api.md` exists as an empty placeholder for the API reference.

## Documentation

- [Product specification](SPEC.md): intended behavior, permissions, business rules, release scope, and acceptance checks.
- [API reference](docs/api.md): detailed endpoint contracts to be documented as implementation progresses; the initial route outline is in [the specification](SPEC.md#5-api-contract-initial-shape).
- [Contributor instructions](AGENTS.md): implementation conventions, collaboration, verification, and documentation maintenance.

## Planned architecture

- Frontend: Angular 22, TypeScript, and Tailwind CSS.
- Backend: Node.js 24, Express, and TypeScript.
- Database: PostgreSQL with versioned migrations.

The specification proposes `client/` and `server/` directories in a single repository. This structure has not been created yet.

## Development setup

Setup instructions, exact prerequisites, environment variables, migration and demo-seeding commands, development commands, verification steps, and deployment instructions will be added alongside the corresponding implementation. There is currently no application to install, run, or test.
