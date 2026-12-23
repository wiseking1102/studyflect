# JAMB question-bank coverage and content policy

Last reviewed: 23 December 2026

## Subject catalogue

StudyFlect supports the 25 subject entries exposed by JAMB's IBASS subject selector: Use of English, Agriculture, Arabic, Art, Biology, Chemistry, Christian Religious Studies, Commerce, Economics, French, Geography, Government, Hausa, History, Home Economics, Igbo, Islamic Religious Studies, Literature in English, Mathematics, Music, Physics, Principles of Accounts, and Yoruba.

Use of English is compulsory in the UTME. Candidates choose three other subjects according to the course and institution requirements. Always send candidates to the official IBASS eligibility checker to verify their combination.

Official references:
- JAMB IBASS eligibility and subject selector: https://eligibility.jamb.gov.ng/
- JAMB e-syllabus: https://ibass.jamb.gov.ng/e-syllabus
- JAMB 2026 officials' training manual: https://jamb.gov.ng/PDFs/2026/2026%20TRAINING%20MANUAL%20%20final.pdf

## Actual repository coverage at this review

The original database seed contains 16 original fictional SAMPLE questions across five subjects (Use of English, Mathematics, Physics, Chemistry and Biology). They are not historical JAMB questions.

The new subject-catalogue migration adds 25 working subject entries. It does not manufacture historical coverage. No 2019–2026 paper should be labelled available until the exact paper, year, subject, source, answer key, rights basis and review status have been recorded and checked.

| Year | Status |
|---|---|
| 2019 | Not yet ingested or verified |
| 2020 | Not yet ingested or verified |
| 2021 | Not yet ingested or verified |
| 2022 | Not yet ingested or verified |
| 2023 | Not yet ingested or verified |
| 2024 | Not yet ingested or verified |
| 2025 | Not yet ingested or verified |
| 2026 | Not yet ingested or verified |

Third-party websites advertise large archives, but those claims are leads for research, not proof that every paper is authentic, complete, correctly keyed, or licensed for commercial republication. A webpage saying “1983–2026” is not a rights grant and does not prove that a particular year's paper is present.

## Acquisition rules

1. Prefer original questions commissioned from qualified subject tutors under written agreements assigning the required commercial digital rights to StudyFlect.
2. For historical JAMB questions, identify the actual rights holder and obtain written commercial permission or a licence before copying the question, options, passages, diagrams, answer keys or explanations into the product.
3. Public accessibility is not the same as permission to republish. Do not scrape a competitor's database, app or paid archive for reuse.
4. Keep a source record and rights evidence for every imported item. If ownership or permission is unclear, keep the item out of the production question bank.
5. Treat the JAMB IBASS e-syllabus as the source of truth for syllabus mapping. Record the exact syllabus version and review date.
6. Require subject-matter review of the answer and an independent review of ambiguity, distractors and explanation before publication.
7. Store the source year only when it is verified. Never infer a year from a filename, webpage title or upload date.
8. Historical frequency must show its sample size, years covered and missing years. It is descriptive, not a prediction of future questions.

## Question import format

Use JSON with a top-level `questions` array. See `scripts/validate-question-bank.mjs` for the validator.

Each item must include:
- `id`: stable unique import identifier.
- `subjectCode`: one of the 25 catalogue entries.
- `type`: `original` or `past_question`.
- `year`: required for `past_question`; omit for original items.
- `stem`, `options` (A–D), `correctOption`, `explanation`, `revisionTask`.
- `source`: title, publisher/author and URL or a clear internal source note.
- `rights`: `original`, `licensed`, `permission` or `public_domain`, plus evidence for any non-original item.
- `topicCode`: a code mapped to the current official syllabus taxonomy.
- `review`: keep as `draft` until the required reviewers approve it.

The validator checks structure only. Passing validation does not prove that a question is correct, authentic, licensed or ready to publish.

## CBT configuration

The 2026 JAMB officials' manual describes 180 multiple-choice questions in 120 minutes: 60 Use of English questions and 40 questions in each of three selected subjects, with four options per question. Treat that as a configurable reference template, not an eternal constant. Confirm the manual and official notices for the relevant examination cycle before advertising a mock as a full UTME simulation.

Do not present a 16-question sample paper as a full JAMB mock. Do not calculate or market an official JAMB score from raw sample marks.

## Release gates

- Subject catalogue migration applied and verified in the target Supabase project.
- Each advertised subject has enough reviewed questions for the practice modes shown.
- A full mock is enabled only when the selected subject combination has 60 + 40 + 40 + 40 eligible, reviewed questions.
- Every question has an answer key, explanation, topic mapping, provenance and rights record.
- Question reports can quickly suspend disputed or incorrect content.
- A sample/demo item is visibly labelled SAMPLE in every student-facing surface.


## Findings from the December 2026 source sweep

A focused web search and page scrape checked the official IBASS e-Syllabus portal and two pages advertising downloadable JAMB past-question collections:

- **JAMB IBASS e-Syllabus** (https://ibass.jamb.gov.ng/e-syllabus): verified official syllabus reference. It is useful for subject/topic alignment; it is not a licence to reproduce examination questions.
- **LASU-INFO JAMB download page** (https://www.lasu-info.com/2018/02/jamb-questions-answers-download.html): advertises downloadable question collections. The page scrape did not surface a Creative Commons/public-domain grant or commercial republication permission. Treat as a lead for rights-holder investigation only; do not ingest its question text or files.
- **Scribd document** (https://www.scribd.com/document/693800024/Jamb-Past-Questions-and-Answers-FREE-CP): a user-uploaded document listing. The page is access-controlled for downloading and does not establish ownership or a reuse licence. Excluded from ingestion.

No scraped candidate in this sweep met the standard for a verified, openly licensed 2019–2026 JAMB paper. This is a finding about the sources checked, not proof that no such licence could exist elsewhere. The search did not produce any verified historical question set eligible for import, so every 2019–2026 subject/year status remains pending. No third-party question text was copied into StudyFlect.

A source may be added to the production bank only after recording the rights-holder, the exact licence or written permission, its commercial/digital redistribution scope, the source URL, the original exam year and paper identity, and a verified answer key. A free-download label, search result, or public URL is not sufficient.
