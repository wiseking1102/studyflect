# CONTENT.md

## Policy

- Do not scrape or copy question banks. Every item is original or has a signed licence.
- Seed items are original and fictional. Every student surface labels them `SAMPLE` (from `SAMPLE_LABEL` in `src/config/brand.ts`).
- No emojis. No promotional claims. No promises of scores, admission or leaked questions.

## Fields every published item needs

1. Stem, options A to D, answer key.
2. Explanation of the correct answer.
3. One rationale per option (why it is right or why it is wrong).
4. One next revision task.
5. At least one topic from the syllabus map.
6. A source and a rights record (`content_sources`, `rights_records`).
7. Two review approvals, one by someone other than the author.

## Publish gate

- A question publishes only when all fields above exist. The current schema enforces most of this by `not null` and foreign keys. A trigger that enforces the two-approval rule is not written yet; see `docs/DECISIONS.md` item 23.
- Published versions are immutable. An edit creates a new `question_versions` row with `version_number + 1`, and `questions.current_version_id` moves after approval.

## SAMPLE seed contents

- 16 questions: English 4, Mathematics 4, Physics 4, Chemistry 4.
- Each item has options, answer key, per-option rationales, explanation, revision task, topic link, rights record and two approval events.
- Mock template: `sample-mock`, 16 questions, 600 seconds.
- Diagnostic template: `sample-diagnostic`, 2 per subject, 480 seconds.

## What is not allowed in user-facing copy

- User counts, testimonials, ratings, pass rates, partner logos.
- "JAMB" used as a mark or in a logo. The word may appear only in factual statements and the independence notice.
- Predicted, leaked or "expo" wording.
