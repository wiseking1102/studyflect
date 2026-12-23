-- 0007: Complete the UTME subject catalogue.
-- Subject names follow the subject choices exposed by JAMB's IBASS portal.
-- This adds catalogue coverage only; it does not imply that past-question
-- archives for these subjects have been licensed, imported, or reviewed.

insert into public.subject_catalogue (id, code, name, sort_order, is_active) values
  ('a0000000-0000-4000-8000-000000000301', 'ENG', 'Use of English', 1, true),
  ('a0000000-0000-4000-8000-000000000302', 'MTH', 'Mathematics', 2, true),
  ('a0000000-0000-4000-8000-000000000303', 'PHY', 'Physics', 3, true),
  ('a0000000-0000-4000-8000-000000000304', 'CHM', 'Chemistry', 4, true),
  ('a0000000-0000-4000-8000-000000000305', 'BIO', 'Biology', 5, true),
  ('a0000000-0000-4000-8000-000000000306', 'AGR', 'Agriculture', 6, true),
  ('a0000000-0000-4000-8000-000000000307', 'ARB', 'Arabic', 7, true),
  ('a0000000-0000-4000-8000-000000000308', 'ART', 'Art', 8, true),
  ('a0000000-0000-4000-8000-000000000309', 'CRS', 'Christian Religious Studies', 9, true),
  ('a0000000-0000-4000-8000-000000000310', 'COM', 'Commerce', 10, true),
  ('a0000000-0000-4000-8000-000000000311', 'ECO', 'Economics', 11, true),
  ('a0000000-0000-4000-8000-000000000312', 'FRE', 'French', 12, true),
  ('a0000000-0000-4000-8000-000000000313', 'GEO', 'Geography', 13, true),
  ('a0000000-0000-4000-8000-000000000314', 'GOV', 'Government', 14, true),
  ('a0000000-0000-4000-8000-000000000315', 'HAU', 'Hausa', 15, true),
  ('a0000000-0000-4000-8000-000000000316', 'HIS', 'History', 16, true),
  ('a0000000-0000-4000-8000-000000000317', 'HEC', 'Home Economics', 17, true),
  ('a0000000-0000-4000-8000-000000000318', 'IGB', 'Igbo', 18, true),
  ('a0000000-0000-4000-8000-000000000319', 'IRS', 'Islamic Religious Studies', 19, true),
  ('a0000000-0000-4000-8000-000000000320', 'LIT', 'Literature in English', 20, true),
  ('a0000000-0000-4000-8000-000000000321', 'MUS', 'Music', 21, true),
  ('a0000000-0000-4000-8000-000000000322', 'POA', 'Principles of Accounts', 22, true),
  ('a0000000-0000-4000-8000-000000000323', 'YOR', 'Yoruba', 23, true)
on conflict (code) do update
set name = excluded.name,
    sort_order = excluded.sort_order,
    is_active = true;
