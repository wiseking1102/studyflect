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
  ('a0000000-0000-4000-8000-000000000301', 'ENG', 'Use of English', 1),
  ('a0000000-0000-4000-8000-000000000302', 'MTH', 'Mathematics', 2),
  ('a0000000-0000-4000-8000-000000000303', 'PHY', 'Physics', 3),
  ('a0000000-0000-4000-8000-000000000304', 'CHM', 'Chemistry', 4),
  ('a0000000-0000-4000-8000-000000000305', 'BIO', 'Biology', 5)
on conflict (code) do update set name = excluded.name, sort_order = excluded.sort_order;

insert into public.topics (id, subject_id, syllabus_version_id, code, title, description) values
  ('a0000000-0000-4000-8000-000000000401', 'a0000000-0000-4000-8000-000000000301',
   'a0000000-0000-4000-8000-000000000201', 'ENG-1', 'Sentence structure', 'Subject-verb agreement and clause structure.'),
  ('a0000000-0000-4000-8000-000000000402', 'a0000000-0000-4000-8000-000000000301',
   'a0000000-0000-4000-8000-000000000201', 'ENG-2', 'Vocabulary', 'Synonyms, antonyms and context.'),
  ('a0000000-0000-4000-8000-000000000403', 'a0000000-0000-4000-8000-000000000302',
   'a0000000-0000-4000-8000-000000000201', 'MTH-1', 'Algebra', 'Linear equations and indices.'),
  ('a0000000-0000-4000-8000-000000000404', 'a0000000-0000-4000-8000-000000000302',
   'a0000000-0000-4000-8000-000000000201', 'MTH-2', 'Mensuration', 'Areas and volumes.'),
  ('a0000000-0000-4000-8000-000000000405', 'a0000000-0000-4000-8000-000000000303',
   'a0000000-0000-4000-8000-000000000201', 'PHY-1', 'Mechanics', 'Speed, distance and energy.'),
  ('a0000000-0000-4000-8000-000000000406', 'a0000000-0000-4000-8000-000000000303',
   'a0000000-0000-4000-8000-000000000201', 'PHY-2', 'Electricity', 'Series circuits and units.'),
  ('a0000000-0000-4000-8000-000000000407', 'a0000000-0000-4000-8000-000000000304',
   'a0000000-0000-4000-8000-000000000201', 'CHM-1', 'Atomic structure', 'Symbols and atomic number.'),
  ('a0000000-0000-4000-8000-000000000408', 'a0000000-0000-4000-8000-000000000304',
   'a0000000-0000-4000-8000-000000000201', 'CHM-2', 'Acids and rates', 'pH and reaction rates.');

insert into public.exam_templates
  (id, cycle_id, code, name, duration_seconds, question_count, options_per_question, config, is_active, is_sample, notes)
values
  ('a0000000-0000-4000-8000-000000000501',
   'a0000000-0000-4000-8000-000000000101',
   'sample-mock', 'SAMPLE mock paper', 600, 16, 4,
   '{"sections":[{"subject_code":"ENG","count":4},{"subject_code":"MTH","count":4},{"subject_code":"PHY","count":4},{"subject_code":"CHM","count":4}]}'::jsonb,
   true, true,
   'SAMPLE only: 16 questions, 10 minutes. The provisional 2026 manual lists 180 questions and 7,200 seconds; confirm against the 2027 manual before claiming a match.'),
  ('a0000000-0000-4000-8000-000000000502',
   'a0000000-0000-4000-8000-000000000101',
   'sample-diagnostic', 'SAMPLE short diagnostic', 480, 8, 4,
   '{"per_subject":2}'::jsonb,
   true, true,
   'SAMPLE only: two questions per chosen subject.');

-- Questions. Each one is SAMPLE content written for this project.
insert into public.questions (id, subject_id, status, is_sample, published_at) values
  ('a0000000-0000-4000-8000-000000000601', 'a0000000-0000-4000-8000-000000000301', 'published', true, now()),
  ('a0000000-0000-4000-8000-000000000602', 'a0000000-0000-4000-8000-000000000301', 'published', true, now()),
  ('a0000000-0000-4000-8000-000000000603', 'a0000000-0000-4000-8000-000000000301', 'published', true, now()),
  ('a0000000-0000-4000-8000-000000000604', 'a0000000-0000-4000-8000-000000000301', 'published', true, now()),
  ('a0000000-0000-4000-8000-000000000605', 'a0000000-0000-4000-8000-000000000302', 'published', true, now()),
  ('a0000000-0000-4000-8000-000000000606', 'a0000000-0000-4000-8000-000000000302', 'published', true, now()),
  ('a0000000-0000-4000-8000-000000000607', 'a0000000-0000-4000-8000-000000000302', 'published', true, now()),
  ('a0000000-0000-4000-8000-000000000608', 'a0000000-0000-4000-8000-000000000302', 'published', true, now()),
  ('a0000000-0000-4000-8000-000000000609', 'a0000000-0000-4000-8000-000000000303', 'published', true, now()),
  ('a0000000-0000-4000-8000-000000000610', 'a0000000-0000-4000-8000-000000000303', 'published', true, now()),
  ('a0000000-0000-4000-8000-000000000611', 'a0000000-0000-4000-8000-000000000303', 'published', true, now()),
  ('a0000000-0000-4000-8000-000000000612', 'a0000000-0000-4000-8000-000000000303', 'published', true, now()),
  ('a0000000-0000-4000-8000-000000000613', 'a0000000-0000-4000-8000-000000000304', 'published', true, now()),
  ('a0000000-0000-4000-8000-000000000614', 'a0000000-0000-4000-8000-000000000304', 'published', true, now()),
  ('a0000000-0000-4000-8000-000000000615', 'a0000000-0000-4000-8000-000000000304', 'published', true, now()),
  ('a0000000-0000-4000-8000-000000000616', 'a0000000-0000-4000-8000-000000000304', 'published', true, now());

insert into public.question_versions
  (id, question_id, version_number, stem, difficulty, explanation, revision_task, is_sample)
values
  ('a0000000-0000-4000-8000-000000000701', 'a0000000-0000-4000-8000-000000000601', 1,
   'Choose the option that best completes the sentence: The list of items to be bought ___ on the desk.',
   2, 'The head noun is "list", which is singular. The phrase "of items to be bought" does not change the subject, so the verb is "is".',
   'Find the head noun in ten sentences that start with "The list of", "The box of" or "A group of". Underline it before you pick the verb.', true),
  ('a0000000-0000-4000-8000-000000000702', 'a0000000-0000-4000-8000-000000000602', 1,
   'Choose the word closest in meaning to "reluctant".',
   2, '"Reluctant" means not willing to do something. "Unwilling" carries the same meaning.',
   'Write one sentence with "reluctant" and one with "unwilling". Then use each in a sentence about school.', true),
  ('a0000000-0000-4000-8000-000000000703', 'a0000000-0000-4000-8000-000000000603', 1,
   'Which sentence is punctuated correctly?',
   3, 'A comma separates the two independent clauses before the conjunction "but". The other options join two clauses with no punctuation or with a comma alone.',
   'Rewrite three compound sentences, putting a comma before "but", "and" or "so" when a full clause follows.', true),
  ('a0000000-0000-4000-8000-000000000704', 'a0000000-0000-4000-8000-000000000604', 1,
   'Choose the word that is most nearly opposite in meaning to "scarce".',
   2, '"Scarce" means hard to find. "Abundant" means there is plenty.',
   'List five pairs of opposites you have seen in past reading passages and test yourself on them tomorrow.', true),

  ('a0000000-0000-4000-8000-000000000705', 'a0000000-0000-4000-8000-000000000605', 1,
   'Solve for x: 3x + 5 = 20.',
   1, 'Subtract 5 from both sides to get 3x = 15, then divide by 3 to get x = 5.',
   'Solve five equations of the form ax + b = c, and check each answer by substitution.', true),
  ('a0000000-0000-4000-8000-000000000706', 'a0000000-0000-4000-8000-000000000606', 1,
   'A circle has radius 7 cm. Use pi = 22/7. What is its area?',
   2, 'Area = pi x r x r = (22/7) x 7 x 7 = 22 x 7 = 154 cm squared.',
   'Write the area formula from memory, then find the area of circles with radius 3.5 cm and 14 cm.', true),
  ('a0000000-0000-4000-8000-000000000707', 'a0000000-0000-4000-8000-000000000607', 1,
   'A fair die is rolled once. What is the probability of getting an even number?',
   2, 'The even outcomes are 2, 4 and 6. That is 3 of the 6 equally likely outcomes, so the probability is 3/6 = 1/2.',
   'List the sample space for one die roll, then find the probability of an odd number and of a number above 4.', true),
  ('a0000000-0000-4000-8000-000000000708', 'a0000000-0000-4000-8000-000000000608', 1,
   'Simplify: x cubed times x to the fourth power.',
   1, 'When you multiply powers with the same base, you add the indices: 3 + 4 = 7, so the answer is x to the seventh power.',
   'Write the three index laws in your own words, then simplify five products of powers.', true),

  ('a0000000-0000-4000-8000-000000000709', 'a0000000-0000-4000-8000-000000000609', 1,
   'What is the SI unit of force?',
   1, 'Force is measured in newtons. The newton is the SI unit, named after Isaac Newton.',
   'Make a table of five SI units and the quantity each measures.', true),
  ('a0000000-0000-4000-8000-000000000710', 'a0000000-0000-4000-8000-000000000610', 1,
   'A car moves at a constant speed of 20 m/s for 5 s. How far does it travel?',
   2, 'Distance = speed x time = 20 m/s x 5 s = 100 m.',
   'Solve four distance problems using distance = speed x time, with the units written in each step.', true),
  ('a0000000-0000-4000-8000-000000000711', 'a0000000-0000-4000-8000-000000000611', 1,
   'Two resistors of 2 ohms and 3 ohms are joined in series. What is the total resistance?',
   2, 'In series, resistances add: 2 ohms + 3 ohms = 5 ohms.',
   'Draw a series circuit and a parallel circuit with two resistors, then find the total resistance of each.', true),
  ('a0000000-0000-4000-8000-000000000712', 'a0000000-0000-4000-8000-000000000612', 1,
   'A body of mass 2 kg moves at 10 m/s. What is its kinetic energy?',
   3, 'Kinetic energy = one half x mass x speed squared = 0.5 x 2 x 100 = 100 J.',
   'Calculate kinetic energy for masses 1 kg, 2 kg and 4 kg at the same speed. Describe the pattern.', true),

  ('a0000000-0000-4000-8000-000000000713', 'a0000000-0000-4000-8000-000000000613', 1,
   'What is the chemical symbol for sodium?',
   1, 'Sodium has the symbol Na, from its Latin name natrium.',
   'Learn the symbols of the first 20 elements, including their Latin origins where the symbol differs from the English name.', true),
  ('a0000000-0000-4000-8000-000000000714', 'a0000000-0000-4000-8000-000000000614', 1,
   'What is the pH of a neutral aqueous solution at 25 degrees Celsius?',
   1, 'At 25 degrees Celsius, pure water is neutral and has a pH of 7.',
   'Write the pH values of a strong acid, a weak acid, a neutral solution and a base, and put them on one number line.', true),
  ('a0000000-0000-4000-8000-000000000715', 'a0000000-0000-4000-8000-000000000615', 1,
   'An atom has 11 protons. Which element is it?',
   2, 'The number of protons is the atomic number. Atomic number 11 is sodium.',
   'Write the first 20 elements in order with their atomic numbers, then find the element for atomic number 8 and 17.', true),
  ('a0000000-0000-4000-8000-000000000716', 'a0000000-0000-4000-8000-000000000616', 1,
   'What effect does a catalyst have on a chemical reaction?',
   2, 'A catalyst provides an alternative pathway with a lower activation energy. It is not used up in the reaction.',
   'Draw an energy profile for a reaction with and without a catalyst, and label the activation energy on each.', true);

update public.questions q
set current_version_id = v.id
from public.question_versions v
where v.question_id = q.id;

insert into public.question_options (version_id, label, text, sort_order) values
  ('a0000000-0000-4000-8000-000000000701', 'A', 'are', 1),
  ('a0000000-0000-4000-8000-000000000701', 'B', 'is', 2),
  ('a0000000-0000-4000-8000-000000000701', 'C', 'were', 3),
  ('a0000000-0000-4000-8000-000000000701', 'D', 'have been', 4),

  ('a0000000-0000-4000-8000-000000000702', 'A', 'eager', 1),
  ('a0000000-0000-4000-8000-000000000702', 'B', 'unwilling', 2),
  ('a0000000-0000-4000-8000-000000000702', 'C', 'careless', 3),
  ('a0000000-0000-4000-8000-000000000702', 'D', 'cheerful', 4),

  ('a0000000-0000-4000-8000-000000000703', 'A', 'She studied hard, but she still felt nervous.', 1),
  ('a0000000-0000-4000-8000-000000000703', 'B', 'She studied hard but, she still felt nervous.', 2),
  ('a0000000-0000-4000-8000-000000000703', 'C', 'She studied hard but she, still felt nervous.', 3),
  ('a0000000-0000-4000-8000-000000000703', 'D', 'She studied hard but she still felt nervous', 4),

  ('a0000000-0000-4000-8000-000000000704', 'A', 'abundant', 1),
  ('a0000000-0000-4000-8000-000000000704', 'B', 'rare', 2),
  ('a0000000-0000-4000-8000-000000000704', 'C', 'costly', 3),
  ('a0000000-0000-4000-8000-000000000704', 'D', 'small', 4),

  ('a0000000-0000-4000-8000-000000000705', 'A', '3', 1),
  ('a0000000-0000-4000-8000-000000000705', 'B', '5', 2),
  ('a0000000-0000-4000-8000-000000000705', 'C', '7', 3),
  ('a0000000-0000-4000-8000-000000000705', 'D', '15', 4),

  ('a0000000-0000-4000-8000-000000000706', 'A', '44 cm squared', 1),
  ('a0000000-0000-4000-8000-000000000706', 'B', '154 cm squared', 2),
  ('a0000000-0000-4000-8000-000000000706', 'C', '308 cm squared', 3),
  ('a0000000-0000-4000-8000-000000000706', 'D', '49 cm squared', 4),

  ('a0000000-0000-4000-8000-000000000707', 'A', '1/6', 1),
  ('a0000000-0000-4000-8000-000000000707', 'B', '1/3', 2),
  ('a0000000-0000-4000-8000-000000000707', 'C', '1/2', 3),
  ('a0000000-0000-4000-8000-000000000707', 'D', '2/3', 4),

  ('a0000000-0000-4000-8000-000000000708', 'A', 'x to the twelfth power', 1),
  ('a0000000-0000-4000-8000-000000000708', 'B', 'x to the seventh power', 2),
  ('a0000000-0000-4000-8000-000000000708', 'C', 'x to the power of 12/7', 3),
  ('a0000000-0000-4000-8000-000000000708', 'D', '2 x to the seventh power', 4),

  ('a0000000-0000-4000-8000-000000000709', 'A', 'joule', 1),
  ('a0000000-0000-4000-8000-000000000709', 'B', 'watt', 2),
  ('a0000000-0000-4000-8000-000000000709', 'C', 'newton', 3),
  ('a0000000-0000-4000-8000-000000000709', 'D', 'pascal', 4),

  ('a0000000-0000-4000-8000-000000000710', 'A', '4 m', 1),
  ('a0000000-0000-4000-8000-000000000710', 'B', '25 m', 2),
  ('a0000000-0000-4000-8000-000000000710', 'C', '100 m', 3),
  ('a0000000-0000-4000-8000-000000000710', 'D', '200 m', 4),

  ('a0000000-0000-4000-8000-000000000711', 'A', '1 ohm', 1),
  ('a0000000-0000-4000-8000-000000000711', 'B', '1.2 ohms', 2),
  ('a0000000-0000-4000-8000-000000000711', 'C', '5 ohms', 3),
  ('a0000000-0000-4000-8000-000000000711', 'D', '6 ohms', 4),

  ('a0000000-0000-4000-8000-000000000712', 'A', '10 J', 1),
  ('a0000000-0000-4000-8000-000000000712', 'B', '20 J', 2),
  ('a0000000-0000-4000-8000-000000000712', 'C', '100 J', 3),
  ('a0000000-0000-4000-8000-000000000712', 'D', '200 J', 4),

  ('a0000000-0000-4000-8000-000000000713', 'A', 'So', 1),
  ('a0000000-0000-4000-8000-000000000713', 'B', 'Sd', 2),
  ('a0000000-0000-4000-8000-000000000713', 'C', 'Na', 3),
  ('a0000000-0000-4000-8000-000000000713', 'D', 'N', 4),

  ('a0000000-0000-4000-8000-000000000714', 'A', '1', 1),
  ('a0000000-0000-4000-8000-000000000714', 'B', '5', 2),
  ('a0000000-0000-4000-8000-000000000714', 'C', '7', 3),
  ('a0000000-0000-4000-8000-000000000714', 'D', '14', 4),

  ('a0000000-0000-4000-8000-000000000715', 'A', 'neon', 1),
  ('a0000000-0000-4000-8000-000000000715', 'B', 'sodium', 2),
  ('a0000000-0000-4000-8000-000000000715', 'C', 'magnesium', 3),
  ('a0000000-0000-4000-8000-000000000715', 'D', 'chlorine', 4),

  ('a0000000-0000-4000-8000-000000000716', 'A', 'It raises the activation energy.', 1),
  ('a0000000-0000-4000-8000-000000000716', 'B', 'It lowers the activation energy.', 2),
  ('a0000000-0000-4000-8000-000000000716', 'C', 'It increases the mass of the product.', 3),
  ('a0000000-0000-4000-8000-000000000716', 'D', 'It is used up during the reaction.', 4);

-- Answer keys. Private table.
insert into public.answer_keys (version_id, correct_option) values
  ('a0000000-0000-4000-8000-000000000701', 'B'),
  ('a0000000-0000-4000-8000-000000000702', 'B'),
  ('a0000000-0000-4000-8000-000000000703', 'A'),
  ('a0000000-0000-4000-8000-000000000704', 'A'),
  ('a0000000-0000-4000-8000-000000000705', 'B'),
  ('a0000000-0000-4000-8000-000000000706', 'B'),
  ('a0000000-0000-4000-8000-000000000707', 'C'),
  ('a0000000-0000-4000-8000-000000000708', 'B'),
  ('a0000000-0000-4000-8000-000000000709', 'C'),
  ('a0000000-0000-4000-8000-000000000710', 'C'),
  ('a0000000-0000-4000-8000-000000000711', 'C'),
  ('a0000000-0000-4000-8000-000000000712', 'C'),
  ('a0000000-0000-4000-8000-000000000713', 'C'),
  ('a0000000-0000-4000-8000-000000000714', 'C'),
  ('a0000000-0000-4000-8000-000000000715', 'B'),
  ('a0000000-0000-4000-8000-000000000716', 'B');

-- Per-option rationales. Private table.
insert into public.option_rationales (version_id, option_label, rationale) values
  ('a0000000-0000-4000-8000-000000000701', 'A', '"Are" is plural, but the head noun "list" is singular.'),
  ('a0000000-0000-4000-8000-000000000701', 'B', 'Correct. "List" is singular, so "is" agrees with it.'),
  ('a0000000-0000-4000-8000-000000000701', 'C', '"Were" is past plural and does not agree with a singular subject.'),
  ('a0000000-0000-4000-8000-000000000701', 'D', '"Have been" is plural and also changes the tense.'),
  ('a0000000-0000-4000-8000-000000000702', 'A', '"Eager" is close to the opposite of "reluctant".'),
  ('a0000000-0000-4000-8000-000000000702', 'B', 'Correct. "Unwilling" is the closest synonym.'),
  ('a0000000-0000-4000-8000-000000000702', 'C', '"Careless" is about attention, not willingness.'),
  ('a0000000-0000-4000-8000-000000000702', 'D', '"Cheerful" describes mood, not willingness.'),
  ('a0000000-0000-4000-8000-000000000703', 'A', 'Correct. A comma sits before "but" between two full clauses.'),
  ('a0000000-0000-4000-8000-000000000703', 'B', 'The comma belongs before "but", not after it.'),
  ('a0000000-0000-4000-8000-000000000703', 'C', 'The comma splits the subject "she" from its verb phrase.'),
  ('a0000000-0000-4000-8000-000000000703', 'D', 'Two full clauses joined by "but" need a comma before it.'),
  ('a0000000-0000-4000-8000-000000000704', 'A', 'Correct. "Abundant" means there is plenty, which is opposite to "scarce".'),
  ('a0000000-0000-4000-8000-000000000704', 'B', '"Rare" means nearly the same as "scarce".'),
  ('a0000000-0000-4000-8000-000000000704', 'C', '"Costly" is about price, not amount.'),
  ('a0000000-0000-4000-8000-000000000704', 'D', '"Small" describes size, not supply.'),
  ('a0000000-0000-4000-8000-000000000705', 'A', '3 gives 3(3) + 5 = 14, not 20.'),
  ('a0000000-0000-4000-8000-000000000705', 'B', 'Correct. 3(5) + 5 = 20.'),
  ('a0000000-0000-4000-8000-000000000705', 'C', '7 gives 3(7) + 5 = 26, not 20.'),
  ('a0000000-0000-4000-8000-000000000705', 'D', '15 is the value of 3x, before dividing by 3.'),
  ('a0000000-0000-4000-8000-000000000706', 'A', '44 is the circumference, 2 x (22/7) x 7, not the area.'),
  ('a0000000-0000-4000-8000-000000000706', 'B', 'Correct. (22/7) x 7 x 7 = 154.'),
  ('a0000000-0000-4000-8000-000000000706', 'C', '308 doubles the answer by mistake.'),
  ('a0000000-0000-4000-8000-000000000706', 'D', '49 is r squared only. The area still needs pi.'),
  ('a0000000-0000-4000-8000-000000000707', 'A', '1/6 is the chance of one specific face, not any even face.'),
  ('a0000000-0000-4000-8000-000000000707', 'B', '1/3 would be two outcomes out of six. There are three even faces.'),
  ('a0000000-0000-4000-8000-000000000707', 'C', 'Correct. 3 even faces out of 6 gives 1/2.'),
  ('a0000000-0000-4000-8000-000000000707', 'D', '2/3 would be four outcomes out of six.'),
  ('a0000000-0000-4000-8000-000000000708', 'A', 'Multiplying powers adds the indices; it does not multiply them.'),
  ('a0000000-0000-4000-8000-000000000708', 'B', 'Correct. 3 + 4 = 7.'),
  ('a0000000-0000-4000-8000-000000000708', 'C', 'There is no division here, so the indices do not form a fraction.'),
  ('a0000000-0000-4000-8000-000000000708', 'D', 'No coefficient of 2 appears when you multiply powers.'),
  ('a0000000-0000-4000-8000-000000000709', 'A', 'The joule measures energy or work.'),
  ('a0000000-0000-4000-8000-000000000709', 'B', 'The watt measures power.'),
  ('a0000000-0000-4000-8000-000000000709', 'C', 'Correct. Force is measured in newtons.'),
  ('a0000000-0000-4000-8000-000000000709', 'D', 'The pascal measures pressure.'),
  ('a0000000-0000-4000-8000-000000000710', 'A', '4 m comes from dividing 20 by 5 instead of multiplying.'),
  ('a0000000-0000-4000-8000-000000000710', 'B', '25 m adds the values instead of multiplying them.'),
  ('a0000000-0000-4000-8000-000000000710', 'C', 'Correct. 20 x 5 = 100 m.'),
  ('a0000000-0000-4000-8000-000000000710', 'D', '200 m multiplies by 10 twice.'),
  ('a0000000-0000-4000-8000-000000000711', 'A', '1 ohm comes from subtracting the resistances.'),
  ('a0000000-0000-4000-8000-000000000711', 'B', '1.2 ohms is the parallel combination, not the series combination.'),
  ('a0000000-0000-4000-8000-000000000711', 'C', 'Correct. In series, 2 + 3 = 5 ohms.'),
  ('a0000000-0000-4000-8000-000000000711', 'D', '6 ohms comes from multiplying the resistances.'),
  ('a0000000-0000-4000-8000-000000000712', 'A', '10 J uses mass x speed and leaves out the half and one speed.'),
  ('a0000000-0000-4000-8000-000000000712', 'B', '20 J uses mass x speed and leaves out the half.'),
  ('a0000000-0000-4000-8000-000000000712', 'C', 'Correct. 0.5 x 2 x 10 squared = 100 J.'),
  ('a0000000-0000-4000-8000-000000000712', 'D', '200 J drops the half.'),
  ('a0000000-0000-4000-8000-000000000713', 'A', 'So is not a standard chemical symbol.'),
  ('a0000000-0000-4000-8000-000000000713', 'B', 'Sd is not a standard chemical symbol.'),
  ('a0000000-0000-4000-8000-000000000713', 'C', 'Correct. Na comes from natrium.'),
  ('a0000000-0000-4000-8000-000000000713', 'D', 'N is the symbol for nitrogen.'),
  ('a0000000-0000-4000-8000-000000000714', 'A', 'pH 1 is strongly acidic.'),
  ('a0000000-0000-4000-8000-000000000714', 'B', 'pH 5 is weakly acidic.'),
  ('a0000000-0000-4000-8000-000000000714', 'C', 'Correct. Neutral at 25 degrees Celsius is pH 7.'),
  ('a0000000-0000-4000-8000-000000000714', 'D', 'pH 14 is strongly basic.'),
  ('a0000000-0000-4000-8000-000000000715', 'A', 'Neon has atomic number 10.'),
  ('a0000000-0000-4000-8000-000000000715', 'B', 'Correct. Atomic number 11 is sodium.'),
  ('a0000000-0000-4000-8000-000000000715', 'C', 'Magnesium has atomic number 12.'),
  ('a0000000-0000-4000-8000-000000000715', 'D', 'Chlorine has atomic number 17.'),
  ('a0000000-0000-4000-8000-000000000716', 'A', 'A catalyst lowers activation energy; it does not raise it.'),
  ('a0000000-0000-4000-8000-000000000716', 'B', 'Correct. Lower activation energy means more collisions succeed.'),
  ('a0000000-0000-4000-8000-000000000716', 'C', 'A catalyst does not change the mass of the product.'),
  ('a0000000-0000-4000-8000-000000000716', 'D', 'A catalyst is not used up; it can be recovered.');

insert into public.question_topics (question_id, topic_id, is_primary) values
  ('a0000000-0000-4000-8000-000000000601', 'a0000000-0000-4000-8000-000000000401', true),
  ('a0000000-0000-4000-8000-000000000602', 'a0000000-0000-4000-8000-000000000402', true),
  ('a0000000-0000-4000-8000-000000000603', 'a0000000-0000-4000-8000-000000000401', true),
  ('a0000000-0000-4000-8000-000000000604', 'a0000000-0000-4000-8000-000000000402', true),
  ('a0000000-0000-4000-8000-000000000605', 'a0000000-0000-4000-8000-000000000403', true),
  ('a0000000-0000-4000-8000-000000000606', 'a0000000-0000-4000-8000-000000000404', true),
  ('a0000000-0000-4000-8000-000000000607', 'a0000000-0000-4000-8000-000000000403', true),
  ('a0000000-0000-4000-8000-000000000608', 'a0000000-0000-4000-8000-000000000403', true),
  ('a0000000-0000-4000-8000-000000000609', 'a0000000-0000-4000-8000-000000000406', true),
  ('a0000000-0000-4000-8000-000000000610', 'a0000000-0000-4000-8000-000000000405', true),
  ('a0000000-0000-4000-8000-000000000611', 'a0000000-0000-4000-8000-000000000406', true),
  ('a0000000-0000-4000-8000-000000000612', 'a0000000-0000-4000-8000-000000000405', true),
  ('a0000000-0000-4000-8000-000000000613', 'a0000000-0000-4000-8000-000000000407', true),
  ('a0000000-0000-4000-8000-000000000614', 'a0000000-0000-4000-8000-000000000408', true),
  ('a0000000-0000-4000-8000-000000000615', 'a0000000-0000-4000-8000-000000000407', true),
  ('a0000000-0000-4000-8000-000000000616', 'a0000000-0000-4000-8000-000000000408', true);

-- Rights records. Sample items are written for this project.
insert into public.content_sources (id, title, author, note) values
  ('a0000000-0000-4000-8000-000000000901', 'Original sample item', 'UniPrep content team', 'Written for this project as SAMPLE content.');

insert into public.rights_records (version_id, source_id, licence_type, evidence)
select v.id, 'a0000000-0000-4000-8000-000000000901', 'original', 'SAMPLE item authored in-house.'
from public.question_versions v
where v.is_sample;

insert into public.review_events (version_id, reviewer_id, decision, note)
select v.id, null, 'approved', 'Seed approval 1 of 2 (SAMPLE).'
from public.question_versions v
where v.is_sample;

insert into public.review_events (version_id, reviewer_id, decision, note)
select v.id, null, 'approved', 'Seed approval 2 of 2 (SAMPLE).'
from public.question_versions v
where v.is_sample;
