# ExamPrep web UI/UX audit

Scope: source review of all current public, authentication, student and admin screens; browser review using the existing student session. No production deployment or content publication.

| Priority | Finding | Evidence | Improvement |
|---|---|---|---|
| P1 | Oversized serif headings compete with task content | src/app/globals.css; browser preferences screen | Consistent sans-serif hierarchy, smaller workspace headers, neutral canvas and single forest-green accent |
| P1 | Plan/progress section links do not show the active section | src/components/app-shell.js | Track URL fragments, mark current location, expose preferences selection |
| P1 | Long navigation waits have no page-level feedback | No route loading.js | Shared route skeleton, unexpected-error retry, useful not-found page |
| P1 | Empty practice leaves students without a next step | (student)/practice/page.js; live empty catalog | Explain publication state and link to syllabus and Today |
| P1 | Preferences have no field guidance or grouping | (student)/onboarding/form.js; browser review | Responsive grouped fields, time/date help, pending feedback, retain values on errors |
| P1 | Mentor begins with an empty question and little guidance | (student)/mentor/form.js | Topic/language grouping, example prompts, source-limit guidance, character count, explicit pending state |
| P1 | Practice options have small targets and one-click final submission | (student)/practice/[id]/form.js | Full-row answer options, answer count, review-before-submit and preserved selections |
| P1 | Admin overview has no workflow explanation | (admin)/admin/page.js | Clear exam → import → review/publish entry points; no invented metrics |
| P2 | Form pending states and disclosure hit areas vary | Auth/admin forms; globals.css | Consistent button states, accessible helper text, 44px controls, keyboard focus |
| P2 | Styling and motion lack a single documented system | DESIGN.md | Calibrated design tokens and reduced-motion behavior |

Admin and practice attempt/result screens were additionally exercised in an isolated copy of the actual UI, using clearly labelled original fixtures and adapters that reject writes and never contact Supabase or the API. These adapters exist only under the local `ui-qa` directory; they were not copied into either application repository. Live admin authentication and publication still require a verified admin session. Current student data has no published practice sets, so real scoring was not repeated during this UI pass.

## Verification results

| Scope | Desktop 1280px | Mobile 360px | Evidence |
|---|---|---|---|
| Live home, Today, preferences, exam catalog, syllabus, practice empty state, mentor, sign-in, system status, admin-denied state | Passed | Passed | 20 screen/width checks; expected headings, no horizontal overflow |
| Admin overview, edit exam, new exam, CSV checker, paper import/list, paper review, MFA entry screen | Passed with fixtures | Passed with fixtures | 14 screen/width checks; expected screens, no horizontal overflow |
| Practice populated catalog, attempt, scored result | Passed with fixtures | Passed with fixtures | Six screen/width checks; reviewed original fixture screens |
| Preferences validation and save | Passed live | Layout verified | Zero minutes blocked; existing 75-minute preference saved and loaded on Today |
| Mentor guidance and form | Layout verified | Passed live | Marathi/English suggestions populate question; English live response cites published syllabus; pending message shown |
| Navigation and keyboard | Passed | Passed | Progress fragment selected; skip link focuses content; Escape closes mobile menu and returns focus |
| Admin draft interactions | Source reviewed | Passed with fixtures | Add/remove topic; failed save retains the new topic title |
| Practice interaction | Focus recovery passed | Passed with fixtures | Answer count, review, continue editing, rejected submission and retained radio selection; final cancel returns focus to Review answers |
| Route states | Build passed | Not-found and loading observed | Meaningful unavailable page and skeleton; unexpected-error retry requires fault-injection integration test |

**40 screen/width layout checks passed**, plus the interactions above. Production build passed after the final keyboard fix, and all 27 API regression tests passed. No production deployment or content publication performed.

## Pending issues and release gates

1. P0: Re-run actual admin MFA, draft save, CSV validation, import and publication against staging in a verified admin session. Fixture layout tests are not authorization or database integration tests.
2. P0: Re-run the new review-before-submit flow against a published authorized practice fixture; confirm submitted payload and saved result, including failure/retry behavior. No paper was published for this UI pass.
3. P0: Complete screen-reader, 200% zoom, iOS/Android browser, slow/offline network and unexpected-error retry checks. The current pass covers Chromium desktop/mobile viewport and keyboard interactions.
4. P0: Marathi mentor fluency, explanatory RAG, usage quotas and adversarial fallback remain open from the mentor evaluation.
5. P1: Field-specific server validation feedback and unsaved-change warnings for long admin edits; CSS consolidation after this incremental design pass.

## Main implementation references

Account-header follow-up: top-right profile icon now opens current signed-in email and role, study preferences (admin: security/MFA), and sign-out. The email is selected from verified session claims; tokens are not passed into the component. Desktop and 360px mobile student checks passed, including Escape/focus return and no horizontal overflow. Production build passed. Admin-specific live verification remains in the release QA gate.

- `D:/Working_git/ExamPrep/src/app/globals.css`: color, typography, responsive forms, answer targets and reduced-motion rules.
- `D:/Working_git/ExamPrep/src/components/app-shell.js`: section-aware sidebar and mobile focus handling.
- `D:/Working_git/ExamPrep/src/app/(student)/onboarding/form.js`: grouped preferences, help and save state.
- `D:/Working_git/ExamPrep/src/app/(student)/mentor/form.js`: source guidance, suggestions and pending/answer states.
- `D:/Working_git/ExamPrep/src/app/(student)/practice/[id]/form.js`: answer counts, submission review and focus recovery.
- `D:/Working_git/ExamPrep/src/app/(admin)/admin/page.js`: publishing workflow navigation.
- `D:/Working_git/ExamPrep/src/components/workspace-loading.js`, `src/app/error.js`, `src/app/not-found.js`: navigation/failure states.
- `D:/Working_git/ExamPrep/docs/DESIGN.md`: current design-system specification.
