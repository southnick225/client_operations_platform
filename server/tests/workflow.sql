-- Run with psql -v ON_ERROR_STOP=1 against a migrated, disposable database.
BEGIN;

DO $$
DECLARE
  test_client uuid;
  coordinator uuid;
  technician uuid;
  test_request uuid;
  completed_visit uuid;
BEGIN
  INSERT INTO clients (name, service_address) VALUES ('Constraint test', 'Test address')
    RETURNING id INTO test_client;
  INSERT INTO users (email, password_hash, role, name)
    VALUES (gen_random_uuid() || '@example.com', 'test-placeholder', 'COORDINATOR', 'Test coordinator')
    RETURNING id INTO coordinator;
  INSERT INTO users (email, password_hash, role, name)
    VALUES (gen_random_uuid() || '@example.com', 'test-placeholder', 'TECHNICIAN', 'Test technician')
    RETURNING id INTO technician;
  INSERT INTO service_requests (client_id, title, description, category)
    VALUES (test_client, 'Constraint test', 'Constraint test', 'Test')
    RETURNING id INTO test_request;

  BEGIN
    INSERT INTO visits (request_id, technician_user_id, starts_at, ends_at)
      VALUES (test_request, coordinator, '2035-01-01 12:00Z', '2035-01-01 13:00Z');
    RAISE EXCEPTION 'A coordinator was assigned as a technician';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;

  INSERT INTO visits (request_id, technician_user_id, starts_at, ends_at)
    VALUES (test_request, technician, '2035-01-01 12:00Z', '2035-01-01 13:00Z'),
           (test_request, technician, '2035-01-01 13:00Z', '2035-01-01 14:00Z');

  BEGIN
    INSERT INTO visits (request_id, technician_user_id, starts_at, ends_at)
      VALUES (test_request, technician, '2035-01-01 12:30Z', '2035-01-01 13:30Z');
    RAISE EXCEPTION 'Overlapping visits were accepted';
  EXCEPTION WHEN exclusion_violation THEN NULL;
  END;

  UPDATE visits SET status = 'COMPLETED'
    WHERE request_id = test_request AND starts_at = '2035-01-01 12:00Z'
    RETURNING id INTO completed_visit;

  BEGIN
    SET CONSTRAINTS visits_required_report_fk IMMEDIATE;
    RAISE EXCEPTION 'A completed visit was accepted without a report';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;

  INSERT INTO work_reports (visit_id, work_performed, minutes_spent)
    VALUES (completed_visit, 'Work performed for constraint test', 30);
  SET CONSTRAINTS visits_required_report_fk IMMEDIATE;

  BEGIN
    INSERT INTO work_reports (visit_id, work_performed, minutes_spent)
      VALUES (completed_visit, 'Duplicate test report', 30);
    RAISE EXCEPTION 'A second report was accepted for one visit';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;

  BEGIN
    INSERT INTO status_events (request_id, actor_user_id, previous_status, new_status)
      VALUES (test_request, coordinator, 'NEW', 'CLOSED');
    RAISE EXCEPTION 'A request was closed directly from NEW';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
END;
$$;

ROLLBACK;
