# STARTUP.md: UTME 2027 CBT practice platform

Build brief for a CLI coding agent. Read the whole file before running any command.
Sources: the team's "Product Research, Competitive Analysis and Implementation Blueprint" (19 Dec 2026), plus checks made on 21 Dec 2026.

## 0. How to work

1. Build in the phase order in section 13. Stop at each gate, report, and wait for approval.
2. Before coding, create `AGENTS.md` (under 100 lines: commands, non-negotiables, folder map, links to `docs/`). Create `CLAUDE.md` containing only `@AGENTS.md`. Copy this file to `docs/STARTUP.md`.
3. Record every assumption in `docs/DECISIONS.md` (decision, reason, owner, how to verify).
4. Read the bundled Next.js docs in `node_modules/next/dist/docs/` before using a Next.js API. Do not rely on memory.
5. Never deploy, spend money, run a migration on a remote database, or add a paid service without approval.
6. Never invent facts for user-facing copy: no user counts, testimonials, ratings, pass rates or partner logos.
7. A task is done only when lint, typecheck, tests and build pass and you have shown the output.

## 1. Product

A private, mobile-first web app for Nigerian UTME candidates.

Promise: Practise like it is exam day. Learn from every mistake. Know exactly what to study next.

Users: candidate (primary, may be a minor), parent (payer), content editor, reviewer, admin. Tutors and schools come later.

Name is undecided. Read it from `src/config/brand.ts` (`PRODUCT_NAME`). Never hard-code it.

## 2. Non-negotiables

- No emojis anywhere: UI, copy, code comments, commits, emails, seed data.
- No neon colours, decorative blobs, glassmorphism, or gradient washes.
- Not affiliated with JAMB. No JAMB logo or official-looking marks. Show the independence notice in the footer and before payment.
- Never ask for NIN, biometrics, JAMB profile code or registration credentials.
- Never scrape or copy question banks. Seed data is original, fictional, and labelled `SAMPLE`.
- Answer keys never reach the browser before feedback is permitted.
- The server owns time, scores, prices and entitlements.
- Never promise scores, admission, predicted or leaked questions.
- Exam rules (counts, duration, keys, dates) are database configuration, not constants in components.
- WCAG 2.2 AA. Every feature works by keyboard and by touch.

## 3. The Guinness World Records goal

Guinness does not judge how good a website is, and does not accept subjective titles such as beauty. What a web product can attempt is a measurable participation record.

- Reference title: "Most users to take an online quiz in one week". Holder: MY Bharat (India), 390,812 certified, attempt run 25 to 31 October 2025.
- MY Bharat logged about 839,000 participations in that window, so less than half were certified. Plan for heavy rejection.
- A separate "Largest online quiz" title covers simultaneous participants.
- Confirm the current holder, figure and rules with Guinness before committing. Apply early: standard review takes weeks, and only the guidelines Guinness issues to you are authoritative.

Therefore: build "Record Mode" as a separate, feature-flagged event module in Phase 6. It must not delay the learning product. Lay these foundations from Phase 1:

- Stable participant ID, one counted completion per verified person.
- Append-only event log (registered, verified, started, each answer, completed) with server timestamps.
- Exportable, reproducible audit: counts, exclusion reasons, hashes of daily exports.
- Duplicate and bot detection that flags for review and never silently deletes.
- Consent and, for minors, guardian handling approved by counsel.

Planning load (assumption, not a forecast): 390,812 completions in 7 days averages 0.65 per second. At 30 answers each with a 30x peak, expect about 600 answer writes per second. Load test to twice the agreed peak.

Quality benchmark for the site itself: Awwwards weights design 40%, usability 30%, creativity 20%, content 10%, and its developer review looks at accessibility, responsiveness and performance. Use this as the internal review rubric.

## 4. Stack

Use the latest patch at install time, not below these (npm registry, 21 Dec 2026). Commit the lockfile.

| Purpose | Package | Version |
|---|---|---|
| Framework | next (App Router, Server Components by default) | 16.5.3 |
| UI runtime | react, react-dom | 19.3.1 |
| Language | typescript, strict | 6.0.3 |
| Styling | tailwindcss | 4.3.5 |
| Components | shadcn (CLI) with @base-ui/react | 4.24.1, 1.10.0 |
| Data and auth | @supabase/supabase-js, @supabase/ssr | 2.121.0, 0.12.7 |
| Validation | zod, react-hook-form, @hookform/resolvers | 4.6.7, 7.94.0, 7.0.24 |
| Icons | lucide-react | 1.94.0 |
| Tests | vitest, @playwright/test, @axe-core/playwright | 5.1.2, 1.66.1, 4.14.1 |
| Later, when needed | @tanstack/react-table, recharts, katex, @tiptap/react, dexie, serwist, @sentry/nextjs, posthog-js | latest |

Rules:
- Do not install TypeScript 7 yet: `typescript-eslint` declares support only below 6.1.0.
- Do not go below Next.js 16.5.2. It was a security release (15 Dec 2026).
- Next.js 16 uses `proxy.ts`, not `middleware.ts`.
- Use Supabase `sb_publishable_` and `sb_secret_` keys. Legacy `anon` and `service_role` keys end with 2026.
- On the server, authorise with `supabase.auth.getClaims()`. Never trust `getSession()`.
- Node 24 LTS, pnpm. Do not add GSAP, Lenis, Three.js or an animation library. Native platform features cover this design (section 7). Ask first if you believe otherwise.
- Payments: Paystack only at launch. Hosting: Vercel, with the function region set next to the database.

## 5. Design system

Character: calm, exact, trustworthy. An examination hall with a good tutor in it, not a SaaS dashboard.

### 5.1 Colour tokens (`src/styles/tokens.css`)

```css
:root {
  --ink: #101828;          /* main text */
  --ink-muted: #475467;    /* supporting text */
  --page: #F6F8FC;
  --surface: #FFFFFF;
  --primary: #2457C5;      /* actions, selection, focus */
  --primary-hover: #1D47A3;
  --primary-tint: #E9EFFB; /* selected option background */
  --border: #D5DBE6;       /* decorative dividers only */
  --border-strong: #7D8798;/* control outlines */
  --success: #16803D;
  --error: #B42318;
  --teal: #0F766E;         /* secondary data series */
  --amber: #F4B740;        /* flagged state; dark text only */
  --amber-tint: #FDF3DC;
  --amber-ink: #6B4E00;
}
```

No hex values outside this file. Never put white text on amber. Light mode ships first. Dark mode later, using: page `#0F1522`, surface `#172033`, ink `#E6EAF2`, muted `#A9B4C7`, primary `#8FB0F5` (with `#0F1522` text), control border `#7A89A3`, success `#6FCF97`, error `#F59A90`.

### 5.2 Type

Use **Inter** through `next/font/google`, one family, with `latin` and `latin-ext` subsets.

This replaces the blueprint's Geist recommendation. Font files checked on 21 Dec 2026: Geist lacks the naira sign, the dotted s, the dotted n and the Hausa hooked letters. Atkinson Hyperlegible Next lacks the naira sign and dotted vowels. Inter had every glyph tested.

Add a Playwright test that renders `₦ ẹ ọ ṣ ị ụ ṅ ɓ ɗ ƙ` with the built font and fails if a fallback font is used. Render mathematics with KaTeX.

| Role | Size / line height | Weight |
|---|---|---|
| Display (landing only) | clamp(2.25rem, 6vw, 4rem) / 1.05 | 650 |
| Page title | 1.75rem / 1.2 | 650 |
| Section | 1.375rem / 1.3 | 600 |
| Question stem | 1.1875rem / 1.6 | 450 |
| Body and options | 1rem / 1.6 | 400 |
| Supporting | 0.8125rem / 1.5 | 400 |

Tabular numerals for timer and scores. Line length 65 to 75 characters. Sentence case everywhere.

### 5.3 Space and shape

4px scale: 4, 8, 12, 16, 24, 32, 40, 64, 96. Radius 8px for controls, 12px for surfaces. One shadow, for overlays only. Separate content with spacing and rules before reaching for cards. No nested cards. Left-align text.

### 5.4 Avoid these templated habits

All-caps eyebrow labels, three identical feature cards, one accented word in a headline, arrows appended to button text, fade-up on every section, hover lift on every card, decorative charts, fake product screenshots.

### 5.5 Icons and assets

Lucide icons at one stroke width. Important actions always have text.

Logos and images arrive later. Create `public/brand/` and `public/media/` with an `ASSETS.md` manifest (filename, size, format, alt text, where used). Use neutral placeholders with fixed aspect ratios so nothing shifts when real files land. Use a text wordmark for now.

## 6. Layout and UX

Mobile first. Check at 360, 375, 390, 768, 1280 and 1440px. No horizontal scroll on student screens. Primary targets at least 48px high.

- Public header: wordmark, three links, one button. Student app: bottom navigation on phones (Home, Practise, Mock, Review), side rail on desktop. Exam screen: no site navigation.
- One primary action per screen.
- Onboarding: free sample before account. Then account, four subjects, short diagnostic, dashboard.
- Dashboard leads with the next recommended action, then weak topics, then recent attempts. New users see what to do first, not empty charts.
- Every data view has loading, empty, error, offline and success states. Skeletons match the final layout.
- Errors say what happened and what to do. No apologies, no vague text.
- A button keeps one name through its flow: "Submit exam", then "Exam submitted".

### 6.1 Exam screen

```
+---------------------------------------------------------+
| Subject tabs                    Saved   | Timer 01:42:09 |
+------------------------------------------+--------------+
| Question 14 of 60                        | Question map |
| [passage, if any: own scroll region]     |  1  2  3  4  |
| Stem                                     |  5  6  7  8  |
| (A) option                               |              |
| (B) option                               |  Legend      |
| (C) option                               |              |
| (D) option                               |              |
| [Previous]  [Flag]  [Next]               | [Submit exam]|
+------------------------------------------+--------------+
On phones the map is a labelled bottom drawer and the action bar is fixed.
```

- Keys: A to D select, N next, P previous, S submit, Y confirm, R return. Disabled while typing in a field.
- Map states differ by shape and text as well as colour: current (thick outline), answered (filled), unanswered (outline), flagged (corner mark).
- Save indicator: Saving, Saved, Offline (answers kept on this device).
- Screen readers hear question changes, and time warnings at 30, 10 and 5 minutes, not every second.
- No decorative motion on this screen.

### 6.2 Results and review

Raw correct, wrong, unanswered and time, with denominators. No invented "JAMB score". Review shows why the chosen option is wrong, why each other option is wrong, the syllabus topic, and one next revision task.

## 7. Motion, transitions and scroll

### 7.1 Tokens

`--dur-fast: 120ms; --dur-base: 200ms; --dur-slow: 320ms; --ease-out: cubic-bezier(0.2, 0, 0, 1);`
Animate only `transform`, `opacity` and `clip-path`.

### 7.2 Page transitions

Use React `<ViewTransition>` with `transitionTypes` on `<Link>` and `router.push`. It needs no config flag on this Next.js version. Put boundaries in `page.tsx`, not layouts, and set `default="none"`.

| Navigation | Effect |
|---|---|
| Deeper (list to detail) | 16px slide forward with fade, 200ms |
| Back | Same, reversed |
| Peer tabs | Cross-fade, 120ms |
| Topic row to topic header | Shared-element morph, 320ms |
| Into or out of an exam | Short fade only |
| Question to question | Instant |

Header and bottom navigation stay still. Navigation must work fully without transition support.

### 7.3 Scroll

- Native scrolling only. No scroll hijacking, smooth-scroll libraries, parallax or forced snapping.
- Use CSS scroll-driven animations (`animation-timeline: view()` or `scroll()`), Baseline across major browsers since 27 Oct 2026. Older phones exist, so wrap in `@supports` and make the finished state the default.
- Declare `animation-timeline` after any `animation` shorthand.
- Compensate for the sticky header with `scroll-margin-top`. Restore position on back navigation.
- Reading progress bar on long explanations and legal pages only.

### 7.4 The one signature moment

On the landing page, a real, working sample question stays pinned (`position: sticky`) while the visitor scrolls through three stages: answer it, see why each option is right or wrong, get the next revision step. This is the product demonstrating itself, and the only scroll effect on the site. The question can also be answered by tapping, and on small or short screens the stages simply stack.

### 7.5 Reduced motion

Under `prefers-reduced-motion: reduce`, remove slides, morphs and scroll-linked movement, including `::view-transition-*` animations. Test this.

## 8. Routes and structure

```
src/
  app/
    (marketing)/  page, how-it-works, pricing, help, about, privacy, terms, refunds
    (auth)/       sign-in, sign-up, recover
    (student)/    dashboard, practice, mock/[attemptId], results/[attemptId], revision, profile
    admin/        questions, review, users, payments, reports, audit
    api/          attempts/[attemptId]/{answer,submit}, payments/{initialize,webhook}
  components/     ui/ (shadcn), exam/, practice/, dashboard/, marketing/, admin/
  features/       auth, questions, attempts, analytics, entitlements  (domain logic, server-only)
  lib/            supabase, payments, validation, security
  config/         brand.ts, flags.ts
  styles/         tokens.css, motion.css
supabase/         migrations/, seed.sql, tests/
tests/            unit/, e2e/
load/             k6 scripts
docs/             STARTUP, DECISIONS, SECURITY, CONTENT, RUNBOOK
```

A modular monolith. No microservices or queues until load tests show the need.

## 9. Data model

- Identity: profiles, user_subjects, admin_roles.
- Syllabus: exam_boards, exam_cycles, exam_templates, subjects, syllabus_versions, topics.
- Content: questions, question_versions, question_options, answer_keys (private), passages, question_topics, content_assets, content_sources, rights_records, review_events, question_reports.
- Exam: attempts, attempt_items (version snapshot), attempt_responses, attempt_events, attempt_results.
- Learning: bookmarks, revision_items, topic_mastery, recommendations.
- Commerce: plans, orders, payments, webhook_events, entitlements, refunds.
- Operations: audit_logs, feature_flags, support_tickets.

Rules:
- RLS and explicit grants on every exposed table. Index every column used by a policy.
- A question publishes only with topic, source and rights record, answer key, explanations and two review approvals, one by someone other than the author.
- Published versions are immutable. Edits create a new version.

## 10. Exam engine

Provisional template from the 2026 JAMB manual: English 60 plus three subjects of 40, 180 questions, 7,200 seconds, options A to D, raw count scoring. **Confirm against the 2027 manual before claiming it matches.** Calculator availability is unconfirmed; keep it off behind a flag.

States: `created`, `active`, `submitting`, `submitted`, `expired`, `abandoned`.

- Server writes `started_at` and `expires_at`. The client countdown derives from server time, corrected for clock offset.
- Answer write: `{questionId, option, clientSeq}`. Unique on `(attempt_id, question_id)`. Ignore a `clientSeq` lower than the stored one.
- Queue unsent answers in IndexedDB, retry with backoff and jitter, and never show "Saved" before the server confirms.
- Submit is idempotent. Expiry submits once, including for closed browsers (scheduled server job).
- Send the whole paper (no keys) at start, so a dropped connection does not block navigation.

## 11. Payments, security, privacy

- Order and price created on the server. Verify the webhook signature on the raw body, then verify status, amount, currency and reference with Paystack. Process idempotently. A redirect is never proof.
- One-time season pass, expiry editable. Price is unset; keep it in the `plans` table.
- Parent payment link: short-lived, minimum student details, receipt to parent.
- Rate limit sign-in, recovery, payment start, answer writes and reports. Add bot protection on sign-up.
- Supabase Auth has its own rate limits, some per IP. Test them, and configure custom SMTP before any campaign.
- CSP and security headers. Sanitise editor content with an allow-list. Admins need MFA and an audit trail.
- Nigeria Data Protection Act 2023: collect the minimum, support deletion, get counsel's advice on minors. No session replay on exam, identity or payment screens.

## 12. Quality budgets (release gates)

- LCP at most 2.5s, INP at most 200ms, CLS at most 0.1 at the 75th percentile.
- Target: under 170KB compressed JavaScript on public routes (measure and record). Images in AVIF or WebP with dimensions.
- Test on a low-cost Android phone with throttled network, not only desktop emulation.
- No serious or critical axe findings, plus a manual keyboard and screen-reader pass.
- Unit: scoring, timer, state machine, entitlements. Database: RLS as anonymous, user A, user B, admin. E2E: refresh, offline and reconnect, double submit, expiry, forged and duplicate webhook.
- k6 on staging with gradual ramps. Read Vercel's load-testing policy first.
- CI fails on lint, type, test, build, or emoji found in `src/` and `supabase/`.

## 13. Phases and gates

| Phase | Work | Gate |
|---|---|---|
| 1. Foundation | Scaffold, tokens, fonts, layouts, CI, local Supabase, schema, RLS | Build passes; RLS tests prove user isolation |
| 2. Design proof | Landing, exam screen, results with sample data; transitions; reduced motion | Owner approves screenshots at 360px and 1440px |
| 3. Engine | Question CMS, import, study, practice and exam modes, autosave | All section 10 behaviours tested |
| 4. Learning | Dashboard, mistake notebook, bookmarks, rule-based recommendations | A pilot student completes the loop unaided |
| 5. Money and admin | Paystack, entitlements, parent link, reconciliation | Forged and wrong-amount events grant nothing |
| 6. Scale and record | Load tests, monitoring, backups and restore drill, Record Mode | Load target met; Guinness guidelines mapped to evidence |

Later, not now: offline packs and PWA, historical topic frequency (show counts and denominators, never "likely"), AI tutor over reviewed content only, teacher tools, WAEC and NECO.

## 14. First task (Phase 1)

1. Check Node and pnpm versions. Report anything missing.
2. Scaffold with `pnpm create next-app@latest` (TypeScript, Tailwind, ESLint, App Router, `src/`). If the folder is not empty, preserve existing files.
3. Initialise shadcn with Base UI. Add only button, input, label, dialog, drawer, tabs.
4. Add tokens, Inter, the structure in section 8, placeholder pages, `ASSETS.md`, `.env.example` (no secrets).
5. `supabase init`, first migrations for identity, syllabus and content, RLS tests, `SAMPLE` seed.
6. Add scripts `dev`, `build`, `lint`, `typecheck`, `test`, `test:e2e`, and a CI workflow.
7. Report what was built, command output, assumptions and open questions. Stop.

## 15. Blockers owned by humans

Do not work around these. Keep the affected feature flagged off.

- Written rights for every question, passage, figure and the novel "Wounds to Wings".
- The 2027 examination manual. Official sources also differ on the UTME end date (25 or 26 March 2027).
- Legal review of privacy, minors, terms and refunds.
- Product name, logo, domain and price.
- Paystack merchant account, database region (benchmark from Nigerian networks).
- Guinness application and issued guidelines.
