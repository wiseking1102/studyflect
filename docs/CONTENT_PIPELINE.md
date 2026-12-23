# StudyFlect question-bank content operations

## What is and is not in the bank today

The starter seed contains a small set of original, clearly labelled SAMPLE questions. They are not real JAMB past questions. The full subject catalogue is being enabled separately from question coverage. A subject appearing in the app does **not** mean that all eight historical years have been sourced or reviewed.

The coverage manifest is `content/utme-subjects.json`. It tracks 2019–2026 independently for each of the 25 catalogue subjects. Entries remain `awaiting_rights_cleared_import` until a content pack has actually been ingested and approved. Do not change a status merely to make the site look populated.

## Source-of-truth and year coverage

- Syllabus topics and objectives: JAMB IBASS e-Syllabus, https://ibass.jamb.gov.ng/e-syllabus.
- Exam-cycle dates, reading text and CBT instructions: current signed JAMB notices and manuals at https://www.jamb.gov.ng/.
- Historical questions: only original tutor-authored questions, public-domain material with a verified basis, or third-party questions with written permission/licensing for the intended commercial use.
- Record the exam year and question number only when they are supported by the source. Never invent a year, paper, answer key, topic frequency or "most repeated" label.
- The 2026 CBT structure in the internal research plan is a provisional baseline, not a promise about 2027. Keep exam format in versioned exam templates and verify the latest JAMB manual.

## Why the importer is strict

The importer at `scripts/import-question-bank.mjs` accepts one JSON pack with:
- a subject code and optional exam year;
- source title, publisher and URL;
- a rights type (`original`, `licensed`, `public_domain`, or `permission`) and a written evidence note;
- for `past_question`, the exact source URL, verified year, question number, rights holder and permission/licence evidence;
- four uniquely labelled A–D options, the correct option, a reason for every option, a worked explanation and a revision task.

It stores the source and rights evidence, records an import batch, fingerprints content to avoid duplicate imports, and creates questions in **draft** status. It never publishes automatically. A human subject reviewer must check factual accuracy, ambiguity, syllabus mapping, option quality, key correctness and permission evidence before approval/publishing.

Run only in a trusted environment:
```bash
SUPABASE_URL="https://YOUR_PROJECT.supabase.co" \
SUPABASE_SERVICE_ROLE_KEY="YOUR_SERVER_ONLY_KEY" \
node scripts/import-question-bank.mjs ./licensed-pack.json
```

Never put the service-role key in a `NEXT_PUBLIC_*` variable, a browser bundle, Git, a content pack or a public issue. Do not run this against production until the migration is applied, a backup exists and the pack has passed review.

## Suggested pack shape

```json
{
  "subjectCode": "BIO",
  "examYear": 2024,
  "source": {
    "title": "Tutor-authored Biology practice set",
    "publisher": "StudyFlect Content Team",
    "url": null,
    "note": "Original questions written for StudyFlect."
  },
  "rights": {
    "licenceType": "original",
    "evidence": "Authored by the named StudyFlect content team; original wording and options; no third-party paper reproduced."
  },
  "questions": [{
    "externalKey": "BIO-2024-ORIG-0001",
    "questionNumber": "1",
    "section": "Cell biology",
    "difficulty": 2,
    "stem": "Original question stem...",
    "options": [
      {"label":"A","text":"Option A","rationale":"Why A is or is not correct."},
      {"label":"B","text":"Option B","rationale":"Why B is or is not correct."},
      {"label":"C","text":"Option C","rationale":"Why C is or is not correct."},
      {"label":"D","text":"Option D","rationale":"Why D is or is not correct."}
    ],
    "correctOption": "B",
    "explanation": "A complete, source-grounded explanation.",
    "revisionTask": "A specific short task the student should do next."
  }]
}
```

## Quality gates before publishing

1. Verify the source and rights evidence for every item/version.
2. Map the item to the current IBASS syllabus version, topic and objective.
3. Independently solve the question and verify the key.
4. Review all distractors and explain why each is wrong.
5. Check calculations, units, diagrams, passage references and accessibility.
6. Run a second-person subject review; record reviewer and decision.
7. Publish only after all gates pass. Keep version history and suspend disputed questions quickly.

## Learning features to prioritise

- Diagnostic test followed by a personalised syllabus checklist.
- Topic practice with immediate, explanatory feedback.
- Timed mock exams with autosave, flag/review and reliable submission.
- Mistake notebook and spaced re-practice (for example, next day, 3 days, 7 days, 14 days), adjusted by actual recall.
- Topic mastery based on attempts and sample size, not a single answer.
- Honest historical frequency insights with year coverage, sample size and confidence; never imply prediction or guarantee.
- Low-data mobile performance, keyboard support and readable math/diagram questions.
- Question reporting for wrong keys, ambiguity, typos and rights concerns.

## Legal and trust

StudyFlect is independent and is not JAMB-owned, JAMB-approved or a registration channel. The availability of a PDF or a question on a public website does not grant permission to republish it. Obtain written permission for commercial reuse and keep a rights record per question version. Have Nigerian copyright and data-protection counsel review the release process, especially because candidates may be minors.


## Content type and rights enforcement

The importer now distinguishes `original_practice`, `past_question`, and `licensed_practice`. Original practice must be declared with `rights.licenceType: "original"`. A `past_question` pack must include a verified exam year, exact source URL, rights holder, question number for every item, and a non-original rights basis (`licensed`, `public_domain`, or `permission`). A historical paper cannot be imported under an `original` rights claim. These checks prevent accidental mislabelling; they do not replace legal review or independent verification.

The provenance migration is `0008_utme_subject_catalogue_and_content_imports.sql`. Migration `0007_complete_utme_subject_catalogue.sql` is the sole migration version 0007. Keep migration version numbers unique because Supabase tracks migrations by version, not by the full filename.
