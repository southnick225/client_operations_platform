# Client Operations Platform — first-release specification

Status: initial implementation specification. This document expands the first-release product outline into testable behavior. Update it when product decisions change.

## 1. Goal and technology

A small in-home tech support business manages a client service request from intake through one or more visits and final review in one application. The stack is Angular 22, TypeScript, plain CSS, Node.js 24, Express, and PostgreSQL. Use a single repository with `client/` and `server/` unless the existing project layout dictates otherwise.

## 2. Users and permissions

| Action | Client | Technician | Coordinator |
| --- | --- | --- | --- |
| Sign in | Yes | Yes | Yes |
| Create request | Own client record | No | For any client |
| View request and history | Own only | Assigned visit's necessary details only | All |
| Manage client contact details | No | No | Yes |
| Create, change, or cancel visits | No | No | Yes |
| View visits | Own requests | Assigned only | All |
| Submit work report and complete visit | No | Assigned visit only | No |
| Cancel or close request | No | No | Yes |

All authorization is enforced by the Express API using authenticated identity and database relationships. Filters on the Angular side are for usability only. A client cannot fetch another client's request by guessing an ID; a technician cannot fetch or mutate another technician's visit or report. For cross-account resources, return 404 to avoid exposing their existence. Reject other forbidden role actions with 403. Disable inactive users.

## 3. Workflow

1. A client submits a title, description, and service category; the API assigns their client ID. A coordinator can create a request for a selected client. The request starts in `NEW` and gets a creation status event.
2. The coordinator reviews the queue and schedules a visit for an active technician with start and end times. The first scheduled visit changes the request to `SCHEDULED`.
3. The technician views their visits, enters work performed and minutes spent, then completes a visit. Completion writes one work report. When no active or upcoming visit remains, the request becomes `WORK_COMPLETE` for coordinator review.
4. The coordinator reviews the completed report(s). If the job is done, they close the request. If further service is needed, they schedule another visit on the same request; the status returns to `SCHEDULED`.
5. A coordinator may cancel a nonterminal request with a required reason. Cancelling releases future visit slots. Closed and cancelled requests are read only in this release.

### Request transitions

| From | To | Trigger |
| --- | --- | --- |
| Creation | `NEW` | Client or coordinator creates request |
| `NEW` | `SCHEDULED` | Coordinator schedules first visit |
| `SCHEDULED` | `WORK_COMPLETE` | Technician completes the final outstanding visit with a report |
| `WORK_COMPLETE` | `SCHEDULED` | Coordinator schedules follow-up visit |
| `WORK_COMPLETE` | `CLOSED` | Coordinator approves work and closes request |
| `NEW`, `SCHEDULED`, `WORK_COMPLETE` | `CANCELLED` | Coordinator supplies cancellation reason |

Visit states: `SCHEDULED`, `COMPLETED`, `CANCELLED`. A coordinator may reschedule a scheduled visit; cancelling a scheduled visit may return the request to `NEW` if no scheduled or completed visits remain, or `WORK_COMPLETE` if completed visits exist and none remain scheduled. These transitions also create status events. The API rejects all other transitions. The server owns status changes; clients do not submit arbitrary target statuses.

## 4. Data and invariants

| Table | Essential fields |
| --- | --- |
| `users` | id, unique normalized email, password_hash, role, name, active, nullable client_id, created_at |
| `clients` | id, name, service_address, optional neighborhood, phone, and contact_preferences, created_at |
| `service_requests` | id, client_id, title, description, category, status, nullable cancellation_reason, created_at, updated_at |
| `visits` | id, request_id, technician_user_id, starts_at, ends_at, status, created_at, updated_at |
| `work_reports` | id, unique visit_id, work_performed, minutes_spent, completed_at |
| `status_events` | id, request_id, actor_user_id, nullable previous_status, new_status, optional note, created_at |

Use foreign keys, nonempty required fields, valid role/status values, positive report minutes, and `ends_at > starts_at`. Client users link to one client; technician and coordinator users have no client link. Each visit belongs to one request and one technician. A report belongs to exactly one completed visit. A request can have many visits and status events. Keep a coordinator's close action auditable through the `CLOSED` event.

Development fixtures preserve their original appointment times and request statuses. Seeded reports and status events supply fictional workflow history. Missing demo phone numbers and contact preferences stay null.

Persist timestamps in UTC (`timestamptz`). Render visits using a configured business time zone; show the zone alongside appointment times. Interpret user-selected local times in that zone before sending or storing UTC timestamps. Reject ambiguous or nonexistent local times rather than silently shifting them.

Prevent overlapping `SCHEDULED` visits for one technician, using half-open intervals `[starts_at, ends_at)`, so adjacent visits are allowed. Enforce this in PostgreSQL with a partial exclusion constraint on technician ID and timestamp range, or an equally concurrency-safe mechanism. Map a database conflict to HTTP 409 with a useful scheduling message. Updates and near-simultaneous requests follow the same rule. A cancelled or completed visit no longer occupies a future scheduling slot.

Use transactions for visit creation/rescheduling/cancellation plus any request status event, visit completion plus report plus status event, and request closure/cancellation plus status event. A status event records actor, old and new values, timestamp, and optional note. Creation uses a null previous status.

## 5. API contract (initial shape)

All routes are under `/api`. JSON requests use server validation; use pagination for lists and stable identifiers in URLs. Exact payload schema and pagination conventions may be finalized during implementation and documented in the README.

| Route | Access | Behavior |
| --- | --- | --- |
| `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` | Login: public; others: signed in | Establish/end session and return current role/profile |
| `GET /clients`, `POST /clients`, `GET /clients/:id`, `PATCH /clients/:id` | Coordinator | Search, create, view, update clients |
| `GET /requests`, `POST /requests`, `GET /requests/:id` | Client: own; coordinator: all | List, submit, view requests with permitted detail |
| `GET /requests/:id/history` | Client: own; coordinator: all | Chronological status events |
| `POST /requests/:id/visits` | Coordinator | Assign and schedule a technician |
| `PATCH /visits/:id`, `POST /visits/:id/cancel` | Coordinator | Reschedule/reassign or cancel a visit |
| `GET /visits`, `GET /visits/:id` | Technician: assigned; coordinator: all; client: own request's visit details | List and view scoped visits |
| `POST /visits/:id/report` | Assigned technician | Submit report and complete visit atomically; reject duplicate report |
| `POST /requests/:id/close`, `POST /requests/:id/cancel` | Coordinator | Review and close, or cancel with reason |

Only expose fields each role needs. Keep password hashes and sensitive internal client details out of API responses. Validate IDs, enums, dates, lengths, and report contents. Use consistent error responses with a safe message and optional field errors; distinguish validation (400), authentication (401), authorization (403/404), state or scheduling conflicts (409), and unexpected failures (500). Choose an authentication mechanism with secure cookie/session handling or equivalent production-safe token storage; document the decision before implementing auth. Rate limit login and avoid logging secrets.

## 6. Screens and UX

| Screen | User | Minimum behavior |
| --- | --- | --- |
| Sign in | All | Credentials, errors, role-based landing page |
| Portal and request details | Client | Submit request, list own requests, view status/history and appointment |
| Dashboard and request queue | Coordinator | Counts/sections for new, upcoming, awaiting review; search/filter and details |
| Clients | Coordinator | Search, create/update contact data, view associated requests |
| Schedule | Coordinator | Date-grouped visits, choose technician/time, surface conflict error |
| My visits and details | Technician | Upcoming/completed assignments, job detail, work report form |

Provide loading, empty, validation, and server-error states. Make primary screens usable on mobile and desktop with accessible labels, focus handling, and keyboard navigation. The first schedule view is a date-grouped list.

## 7. Out of scope

Public self-registration, payments, invoicing, notifications, route optimization, drag-and-drop calendar, and multi-business tenancy. Seed client accounts or let coordinators create them. Do not imply support for multiple businesses in the data model or marketing copy for this release.

## 8. Acceptance checks

- Seeded client, technician, and coordinator accounts each sign in and complete their part of a deployed request-to-close flow.
- Direct URL/API ID substitution does not reveal or mutate another client's requests or another technician's visits.
- Invalid status transitions fail; every valid transition records its actor and time exactly once, including cancellation and repeat visits.
- Scheduling rejects both ordinary overlaps and two concurrent attempts for the same technician; adjacent visits work.
- A completed visit has exactly one report; follow-up visits stay on the same request; closing requires completed work with no scheduled visits.
- Forms show actionable validation and API errors; main screens work on mobile and desktop.
- Tests cover permissions, state transitions, transaction behavior, and scheduling concurrency. The README documents setup, migrations, demo seeding, environment variables, commands, and a short architecture explanation.

## 9. Delivery order

Authentication and request intake → coordinator queue → scheduling → technician report → coordinator closure → permission and concurrency tests → deployment and demo polish.

## 10. Decisions to confirm during implementation

- Business time zone and supported service categories.
- Authentication/session approach and deployment origin(s).
- Whether coordinators may create client logins in the first release or all demo logins are seeded.
- Whether a scheduled request with several visits becomes `WORK_COMPLETE` only after all scheduled visits finish (this specification assumes yes).
