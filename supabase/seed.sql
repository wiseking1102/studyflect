-- SAMPLE seed data. Every item is original and fictional, and every student
-- surface labels it SAMPLE. Replace with licensed content before launch.

insert into public.exam_boards (id, code, name) values
  ('a0000000-0000-4000-8000-000000000001', 'JAMB', 'Joint Admissions and Matriculation Board');

insert into public.exam_cycles (id, board_id, year, starts_on, ends_on, status) values
  ('a0000000-0000-4000-8000-000000000101',
   'a0000000-0000-4000-8000-000000000001',
   2027, '2027-03-01', '2027-03-26', 'planned');

-- PROVISIONAL from the 2026 manual. Confirm against the 2027 manual before
-- claiming this matches. Dates differ between official sources (25 or 26 March).
insert into public.syllabus_versions (id, board_id, cycle_year, label, effective_from, is_current) values
  ('a0000000-0000-4000-8000-000000000201',
   'a0000000-0000-4000-8000-000000000001',
   2027, 'SAMPLE syllabus map', '2027-03-01', true);

insert into public.subject_catalogue (id, code, name, sort_order) values
  ('a0000000-0000-4000-8000-000000000301', 'ENG', 'English', 1),
  ('a0000000-0000-4000-8000-000000000302', 'MTH', 'Mathematics', 2),
  ('a0000000-0000-4000-8000-000000000303', 'PHY', 'Physics', 3),
  ('a0000000-0000-4000-8000-000000000304', 'CHM', 'Chemistry', 4),
  ('a0000000-0000-4000-8000-000000000305', 'BIO', 'Biology', 5)
ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name, sort_order = EXCLUDED.sort_order;

-- Remaining seed follows below in the existing file; this update is replaced atomically by the migration commit.
