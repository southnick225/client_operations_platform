# Client Operations Platform — Codex instructions

## Purpose

This file describes how to work in this repository over the life of the project. Implement features incrementally with the developer. Read `SPEC.md` for current product behavior and release scope; do not copy release requirements into this file. When the spec and code disagree, surface the conflict and resolve it with the developer before changing business behavior.

## Technology and repository

- Frontend: Angular 22, TypeScript, plain CSS.
- Backend: Node.js 24, Express, TypeScript.
- Database: PostgreSQL with versioned migrations.
- Follow the existing repository layout, package manager, formatter, linter, test tools, and database access conventions. If the project is still being set up, propose a small coherent structure and explain choices before adding large dependencies.
- Do not introduce a new framework, ORM, state manager, or service merely because it might be useful later.

## Collaboration style

- Work on the specific feature or slice requested. Do not build future phases or refactor unrelated areas without a concrete need.
- Before coding, inspect relevant files, identify the smallest complete change, and briefly explain the intended approach when the change is substantial.
- Ask when a product decision affects behavior and is not settled by the current spec. Otherwise choose a sensible implementation detail and document it.
- Keep changes reviewable. Describe what changed, why, how it was verified, and any meaningful limitations. Do not claim a test or build passed unless it ran.
- Help the developer understand non-obvious choices, particularly authentication, authorization, database constraints, and state management. Prefer clear code and short explanations over opaque abstractions.
- Preserve existing work and user changes. Do not silently replace files, rewrite history, or make broad cleanup edits.
- Before changing code, understand existing patterns and identify affected dependencies and components. Preserve existing behavior unless the requested change or an approved product decision requires otherwise.
- Ask before making significant architectural changes. Explain meaningful tradeoffs; prefer maintainability and simplicity over cleverness or premature abstraction.

## Developer preferences

- Primary development environment: VS Code.
- Favor clean, production-quality code that is easy for reviewers and potential employers to understand.
- Keep explanations concise but educational. Explain important architectural decisions and help the developer maintain an understanding of the codebase.

## Implementation conventions

- Use TypeScript types at API and component boundaries. Validate untrusted input on the server; frontend validation should improve usability but cannot replace it.
- Keep transport handling, business rules, and persistence concerns distinct. Favor a consistent feature-based organization; add abstraction only when it clarifies real behavior.
- In Angular, favor standalone components and current Angular patterns. Keep UI state close to its feature, put HTTP calls in services, and handle loading, empty, success, and error states.
- Use plain CSS with accessible markup, visible focus states, keyboard support, and layouts that work on mobile and desktop.
- Use migrations for schema changes. Apply foreign keys, uniqueness, checks, indexes, and transactions where they protect actual invariants. Store timestamps consistently and handle time zones deliberately.
- Keep API responses and errors predictable. Never expose password hashes, secrets, or unnecessary personal information.
- Enforce authentication, role permissions, and record ownership in the API. Do not trust identifiers or roles supplied by the browser. Consider concurrency when two requests can change the same data.
- Keep configuration in environment variables with a documented example. Never commit credentials, private keys, or production data. Use safe demo accounts and seed data when requested.

## Angular and TypeScript best practices

You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable, performant, and accessible code following Angular and TypeScript best practices.

### TypeScript

- Use strict type checking.
- Prefer type inference when the type is obvious.
- Avoid the `any` type; use `unknown` when the type is uncertain.

### Angular

- Always use standalone components over NgModules.
- Do NOT set `standalone: true` inside Angular decorators. It is the default in Angular v20+.
- Do NOT set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly. `OnPush` is the default in Angular v22+.
- Use signals for state management.
- Implement lazy loading for feature routes.
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead.
- Use `NgOptimizedImage` for all static images. `NgOptimizedImage` does not work for inline base64 images.

### Accessibility requirements

- Code MUST pass all AXE checks.
- Code MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

### Components

- Keep components small and focused on a single responsibility.
- Use `input()` and `output()` functions instead of decorators.
- Use `model()` for two-way bound properties with `[(prop)]` syntax instead of pairing `input()` with `output()`.
- Use `computed()` for derived state.
- Use `linkedSignal()` for state derived from multiple reactive sources that must stay synchronized.
- Prefer inline templates for small components.
- Prefer Signal Forms (`@angular/forms/signals`) for new forms. They are stable in Angular v22+ and provide signal-based state, type-safe field access, and schema-based validation.
- When not using Signal Forms, prefer Reactive forms instead of Template-driven ones.
- Do NOT use `ngClass`; use `class` bindings instead.
- Do NOT use `ngStyle`; use `style` bindings instead.
- Do NOT import `CommonModule`; import only the directives and pipes the template uses, such as `AsyncPipe` or `DatePipe`.
- When using external templates/styles, use paths relative to the component TS file.

### State management

- Use signals for local component state.
- Use `computed()` for derived state.
- Keep state transformations pure and predictable.
- Do NOT use `mutate` on signals; use `update` or `set` instead.

### Templates

- Keep templates simple and avoid complex logic.
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`.
- Use the async pipe to handle observables.
- Do not assume globals like `new Date()` are available.

### Services

- Design services around a single responsibility.
- Prefer the `@Service` decorator over `@Injectable({providedIn: 'root'})` for new singleton services (Angular v22+).
- Use the `inject()` function instead of constructor injection.

## Security guidelines

- Store secrets in server environment variables. Never commit `.env` files or credentials; use a sanitized example file with placeholders for required configuration.
- Treat Angular bundles and browser configuration as public: never put database credentials, signing keys, or other secrets in frontend code or build-time configuration.
- Validate user-controlled input at Express API boundaries and use parameterized PostgreSQL queries through the existing database access conventions.
- Escape untrusted output for its context. Preserve Angular's default template escaping and sanitization; avoid direct HTML insertion or sanitizer bypasses for untrusted content to prevent XSS.
- Configure secure HTTP headers where applicable. Apply cookie, CORS, and CSRF protections appropriate to the chosen authentication mechanism and deployment origins.
- Avoid exposing credentials, tokens, sensitive request bodies, or unnecessary personal information in logs, errors, documentation, or tool calls.

## Git and version control

- Do not commit or push changes unless explicitly requested.
- Use Conventional Commits when suggesting commit messages, such as `feat: add coordinator request queue`, `fix: reject overlapping technician visits`, or `docs: update API reference`.
- Modify only files needed for the requested change and its affected documentation and verification.

## MCP tool usage

- Use configured MCP tools when they materially improve implementation accuracy, debugging, testing, or documentation; avoid unnecessary calls for trivial tasks.
- Never expose secrets or sensitive application data through MCP tools. If a server is unavailable, use available alternatives and report relevant limitations.

### Context7 — library documentation

- Consult Context7 before writing code that uses library, framework, SDK, API, CLI, or cloud service APIs, or answering questions about those APIs. Pure conceptual work, reviews, and edits that need no new API knowledge do not require a lookup.
- Match documentation to installed versions in package manifests and lockfiles. Verify applicable Angular, Node.js, Express, PostgreSQL client, and other dependency APIs rather than assuming examples target this stack's versions.
- Prefer official documentation and existing project conventions. Do not add dependencies or architectural patterns solely because documentation demonstrates them.

### Playwright — browser verification

- Determine whether browser verification would materially improve confidence in the task. Use Playwright MCP for affected Angular pages, navigation, forms, and interactions when appropriate.
- Check relevant browser console errors and failed network requests. For layout changes, check representative desktop, tablet, and mobile viewports when warranted.
- Use local or safe test data; do not modify production data or perform destructive actions during browser testing.
- Report failed or unavailable checks and do not claim browser verification ran unless it actually did.

## Documentation maintenance

- Treat documentation as part of every change. Before finishing a slice, review the impact on `SPEC.md`, `docs/api.md`, `docs/architecture.md`, `AGENTS.md`, and `README.md`; update each affected file in the same change without waiting for a separate documentation request. Do not make unrelated edits to unaffected documents or rewrite documentation for trivial changes with no documentation impact.
- Maintain `SPEC.md` as the source of truth for approved product behavior, business rules, release scope, and acceptance criteria. Reflect approved decisions as they are made; resolve conflicts with the developer before changing business behavior.
- Maintain `docs/api.md` as the detailed API reference as endpoints are implemented or changed. Document methods and paths, authentication and role/ownership permissions, request and response schemas, validation, errors, pagination, and relevant examples. Clearly distinguish planned contracts from implemented behavior.
- For each implemented endpoint, include its purpose, method, path, required parameters, headers and body, expected responses and status codes, and relevant versioning or breaking changes. If no API is implemented yet, say so explicitly and keep intended routes labeled as planned.
- Create and maintain `docs/architecture.md` as implementation establishes the technical architecture. Cover repository structure, Angular components/services and state, Express routes/controllers/middleware, business rules, PostgreSQL persistence and migrations, data flow, authentication and authorization, external integrations, and significant decisions with their rationale as applicable. Document actual responsibilities without inventing hypothetical components.
- Maintain `AGENTS.md` as durable contributor guidance. Update it when repository structure, tooling, implementation conventions, verification procedures, or collaboration rules change; keep product requirements in `SPEC.md` and detailed endpoint contracts in `docs/api.md`.
- Maintain `README.md` as the project entry point: current implementation status, documentation links, architecture, prerequisites, setup, environment variables, database migrations and seeding, development commands, verification, and deployment instructions as they become real. Do not invent commands or claim planned features are implemented.
- Keep the README concise and useful to developers, reviewers, and potential employers. Update major features, stack or significant dependency changes, and live demo URLs when available; link to detailed references rather than duplicating them.
- Preserve documentation structure and avoid duplication. Document implemented functionality in technical references; keep approved future behavior in the specification or explicitly labeled plans. Never include secrets or sensitive configuration values.
- Keep terminology, links, examples, and commands consistent across these files and the implementation. Remove or revise obsolete instructions when behavior changes. Verify affected documentation against the code and available checks, and report documentation updates or unresolved gaps in the delivery summary.

## Verification and delivery

- For each slice, verify affected behavior with the smallest meaningful checks. Add or update tests for business rules, access control, concurrency, and regressions when the change touches them; avoid tests that only mirror implementation details.
- Run relevant formatting, linting, type checking, tests, or builds using the repository's package scripts when available. Check for regressions where practical, and state which checks could not run and why. Do not claim a check passed unless it ran.
- Complete the documentation maintenance review above for every slice, alongside the relevant implementation checks.
- Finish each slice in a runnable, reviewable state. Summarize files changed, observed results, remaining issues or risks, and the next logical slice without implementing it ahead of the developer's request. Identify updated documentation files or state that no documentation changes were necessary.

## Repository tooling

- Install root, `client/client-operations-platform/`, and `server/` dependencies independently with npm; each package has its own lockfile.
- Server TypeScript source lives in `server/src/`; `npm --prefix server run build` emits to `server/dist/`.
- Keep versioned SQL in `server/src/db/migrations/` and development-only seeding in `server/src/db/scripts/`. Run migrations explicitly and use the separate local demo database for seed and reset verification.
- Keep Prettier configuration at the repository root. Do not add nested formatting configurations. Use `npm run format` to format the targeted application source and `npm run ci:check` for formatting and lint verification.
- Client ESLint configuration uses CommonJS; server ESLint configuration uses ES modules. Keep `eslint-config-prettier` last in each configuration.
