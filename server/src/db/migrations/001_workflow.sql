CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TYPE user_role AS ENUM ('CLIENT', 'TECHNICIAN', 'COORDINATOR');
CREATE TYPE request_status AS ENUM ('NEW', 'SCHEDULED', 'WORK_COMPLETE', 'CLOSED', 'CANCELLED');
CREATE TYPE visit_status AS ENUM ('SCHEDULED', 'COMPLETED', 'CANCELLED');

CREATE TABLE clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (name ~ '[^[:space:]]'),
  service_address text NOT NULL CHECK (service_address ~ '[^[:space:]]'),
  neighborhood text,
  phone text,
  contact_preferences text,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE CHECK (email = lower(email) AND email ~ '^[^[:space:]]+$'),
  password_hash text NOT NULL CHECK (password_hash ~ '[^[:space:]]'),
  role user_role NOT NULL,
  name text NOT NULL CHECK (name ~ '[^[:space:]]'),
  active boolean NOT NULL DEFAULT true,
  client_id uuid REFERENCES clients (id),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT users_client_role CHECK ((role = 'CLIENT') = (client_id IS NOT NULL)),
  UNIQUE (id, role)
);

CREATE INDEX users_client_id_idx ON users (client_id);

CREATE TABLE service_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES clients (id),
  title text NOT NULL CHECK (title ~ '[^[:space:]]'),
  description text NOT NULL CHECK (description ~ '[^[:space:]]'),
  category text NOT NULL CHECK (category ~ '[^[:space:]]'),
  status request_status NOT NULL DEFAULT 'NEW',
  cancellation_reason text,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT service_requests_cancellation_reason CHECK (
    CASE WHEN status = 'CANCELLED'
      THEN cancellation_reason IS NOT NULL AND cancellation_reason ~ '[^[:space:]]'
      ELSE cancellation_reason IS NULL
    END
  )
);

CREATE INDEX service_requests_client_id_idx ON service_requests (client_id);

CREATE TABLE visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES service_requests (id),
  technician_user_id uuid NOT NULL,
  technician_role user_role GENERATED ALWAYS AS ('TECHNICIAN'::user_role) STORED,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  status visit_status NOT NULL DEFAULT 'SCHEDULED',
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_visit_id uuid GENERATED ALWAYS AS (
    CASE WHEN status = 'COMPLETED' THEN id END
  ) STORED,
  CONSTRAINT visits_technician_fk FOREIGN KEY (technician_user_id, technician_role)
    REFERENCES users (id, role),
  CONSTRAINT visits_valid_interval CHECK (ends_at > starts_at),
  UNIQUE (id, status),
  CONSTRAINT visits_no_technician_overlap EXCLUDE USING gist (
    technician_user_id WITH =,
    tstzrange(starts_at, ends_at, '[)') WITH &&
  ) WHERE (status = 'SCHEDULED')
);

CREATE INDEX visits_request_id_idx ON visits (request_id);
CREATE INDEX visits_technician_starts_at_idx ON visits (technician_user_id, starts_at);

CREATE TABLE work_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visit_id uuid NOT NULL UNIQUE,
  visit_status visit_status GENERATED ALWAYS AS ('COMPLETED'::visit_status) STORED,
  work_performed text NOT NULL CHECK (work_performed ~ '[^[:space:]]'),
  minutes_spent integer NOT NULL CHECK (minutes_spent > 0),
  completed_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT work_reports_completed_visit_fk FOREIGN KEY (visit_id, visit_status)
    REFERENCES visits (id, status)
);

-- Completion and report insertion are one transaction. The visit is updated first.
ALTER TABLE visits ADD CONSTRAINT visits_required_report_fk
  FOREIGN KEY (completed_visit_id) REFERENCES work_reports (visit_id)
  DEFERRABLE INITIALLY DEFERRED;

CREATE TABLE status_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES service_requests (id),
  actor_user_id uuid NOT NULL REFERENCES users (id),
  previous_status request_status,
  new_status request_status NOT NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT status_events_transition CHECK (
    CASE previous_status
      WHEN 'NEW' THEN new_status IN ('SCHEDULED', 'CANCELLED')
      WHEN 'SCHEDULED' THEN new_status IN ('NEW', 'WORK_COMPLETE', 'CANCELLED')
      WHEN 'WORK_COMPLETE' THEN new_status IN ('SCHEDULED', 'CLOSED', 'CANCELLED')
      ELSE previous_status IS NULL AND new_status = 'NEW'
    END
  )
);

CREATE INDEX status_events_request_history_idx ON status_events (request_id, created_at);
CREATE INDEX status_events_actor_user_id_idx ON status_events (actor_user_id);
CREATE UNIQUE INDEX status_events_one_creation_idx ON status_events (request_id)
  WHERE previous_status IS NULL;
