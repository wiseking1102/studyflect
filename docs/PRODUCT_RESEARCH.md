# StudyFlect product research and improvement priorities

Research checked: 23 December 2026. This is product guidance, not a legal opinion or a claim that competitor features have been independently tested.

## Official exam baseline

The JAMB *Manual for Officials of 2026 UTME* states:
- Use of English is compulsory, with 60 multiple-choice questions.
- Candidates choose three other subjects, each with 40 questions.
- The paper totals 180 questions and lasts two hours.
- Each question has four options, A–D.
- The manual also documents keyboard navigation keys and answer-saving behaviour.

Source: [JAMB 2026 Manual for Officials of UTME (PDF)](https://jamb.gov.ng/PDFs/2026/2026%20TRAINING%20MANUAL%20%20final.pdf).

Treat this as a 2026 baseline only. The 2027 exam configuration must be checked against the latest official JAMB instructions before the site claims to simulate the 2027 exam exactly. Keep counts, duration, sections and navigation configurable by exam cycle.

## Syllabus source

Use the [JAMB IBASS e-Syllabus portal](https://ibass.jamb.gov.ng/e-syllabus) as the source of truth for subject topics, objectives and recommended texts. For example, the official [JAMB Mathematics syllabus PDF](https://ibass.jamb.gov.ng/static/media/MATHS%20SYLLABUS.e38b5e51e2f2c5eb7b9e.pdf) groups the syllabus into number and numeration, algebra, geometry/trigonometry, calculus and statistics.

The public [Subjects page](/subjects) exposes the catalogue, but it deliberately does not claim that every subject/year already has a complete past-question archive. The 2019–2026 coverage manifest remains pending until real items have been sourced, rights-checked, tagged and approved.

## Competitor patterns observed

The major products already advertise more than a question archive:

- [Pass.ng](https://pass.ng/) promotes year/topic organisation, timed practice, worked corrections, progress insights, study notes and an AI tutor.
- [TestDriller UTME](https://www.testdriller.com/products/utme) promotes past and model questions, offline use, video lessons, flashcards, AI tutoring, subject/topic practice and detailed results.
- [Green Bridge CBT](https://www.supergb.com/cbt/index) promotes a large multi-exam question library, syllabus-aligned notes, flashcards, mind maps, audio lessons, offline access and an AI study companion.
- [Myschool CBT](https://myschool.ng/latest-jamb-cbt-practice-mobile-app-free-download) promotes year-by-year questions, topic practice, search, bookmarks, explanations, performance history, offline practice and syllabus resources.

These are vendors' own product claims, not independent quality audits. The lesson is that a long feature list is not a defensible advantage.

## What should make StudyFlect meaningfully better

1. **Trustworthy content:** show the exam year, subject, syllabus version, source and review status for each question. Never invent a past-paper year or imply a generated question is an actual JAMB item.
2. **Explain every option:** explain why the right answer is right and why each distractor is wrong. For calculations, show steps, units and common traps.
3. **Syllabus-first preparation:** every topic should have objectives, a short lesson, worked examples, practice and a completion state.
4. **Mistake-to-mastery loop:** turn wrong answers into a revision notebook, schedule recall again after a delay, and adapt the next task to performance.
5. **Honest readiness:** report accuracy by subject/topic, attempts and sample size. Do not present a tiny sample as a reliable prediction of the candidate's UTME score.
6. **Realistic exam mode:** configurable exam-cycle structure, server-authoritative time, autosave, flag/review map, keyboard navigation, resilient submission and a clear sync state.
7. **Mobile-first reliability:** small payloads, accessible controls, fast first load, readable diagrams/formulae, reduced data use and offline packs only after answer-key leakage and sync risks are addressed.
8. **Content quality operations:** two-person subject review, rights evidence per version, question reporting, correction history and the ability to suspend a disputed question quickly.
9. **Admission guidance:** link subject combinations to the current JAMB brochure and institution/course requirements, with a clear warning that requirements can vary by institution and year.
10. **Useful free tier:** let a candidate experience a real diagnostic, explanation and next-step recommendation before asking them to pay.

## Learning-science direction

A major review by Dunlosky and colleagues rated practice testing and distributed practice among the techniques with high utility. Interleaving can also help students learn to distinguish problem types. That supports a product loop of retrieval practice, spaced revision, mixed practice and feedback rather than relying on passive reading alone.

Sources:
- [Dunlosky et al., Improving Students' Learning With Effective Learning Techniques](https://journals.sagepub.com/stoken/rbtfl/Z10jaVH/60XQM/full).
- [American Educator summary: Strengthening the Student Toolbox](https://www.aft.org/sites/default/files/dunlosky_0.pdf).

## Copyright and content permissions

The [Nigerian Copyright Act 2022](https://www.copyright.gov.ng/CopyrightAct/CopyrightAct2023FinalPublication1.pdf) includes an examination-related provision in section 21(3). Its scope and application to a commercial, searchable past-question archive should not be assumed from that sentence alone. Obtain Nigerian legal advice and written permission where required before reproducing third-party compilations, explanations, scans or diagrams. Publicly accessible does not automatically mean freely reusable.

StudyFlect should prioritise original tutor-written questions and properly licensed question packs. Keep a rights record for every question version and make the importer create drafts, not published content.

## Launch gates

- Apply and verify the new subject/provenance migration in the correct Supabase project.
- Reconcile the subject catalogue and topic/objective maps against the live IBASS portal and current JAMB brochure.
- Confirm 2027 exam format and dates from official notices.
- Import a small licensed pack, run a two-person review and verify that source/rights/year metadata appears correctly.
- Test sign-up, subject selection, practice, mock, autosave, results, revision and account privacy on low-end Android devices and constrained Nigerian networks.
- Complete security, accessibility, privacy, child-data and payment reviews before taking money.
