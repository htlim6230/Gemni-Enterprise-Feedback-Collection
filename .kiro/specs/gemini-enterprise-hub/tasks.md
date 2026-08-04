# Implementation Plan: Gemini Enterprise Hub

## Overview

This plan implements the Gemini Enterprise Hub as three shipped static files — `index.html`, `styles.css`, and `app.js` (no build step, Chart.js loaded via CDN) — following the architecture and components defined in `design.md`. Work proceeds in this order: project scaffolding → visual design tokens → Mock_Data_Store/utilities → navigation shell → Tag_Selector → the two submission forms → the Community Forum → the Technical Dashboard → cross-cutting polish. Property-based tests for the 17 correctness properties in `design.md` are written using `fast-check` and run via Node as **dev-only** files (e.g. under a `tests/` directory); they are never referenced from `index.html` and have no effect on the zero-build-step requirement. Sub-tasks marked with `*` are test-only and are optional/skippable.

## Tasks

- [x] 1. Set up project scaffolding and file structure
  - [x] 1.1 Create `index.html` skeleton with header markup, Home_Grid container, the five view containers (`#view-home`, `#view-ideas`, `#view-issues`, `#view-forum`, `#view-dashboard`), a `<link>` to `styles.css`, the Chart.js CDN `<script>` tag, and a deferred `<script src="app.js">`
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 1.1, 1.2_
  - [x] 1.2 Create `styles.css` skeleton with a CSS reset and base layout rules for the header and view containers (`.view`, `.view--active`)
    - _Requirements: 14.2_
  - [x] 1.3 Create `app.js` skeleton organized into commented sections: Data, Utilities, Navigation, Tag Selector, Forms, Forum, Dashboard, Bootstrap
    - _Requirements: 14.3_

- [x] 2. Implement visual design system
  - [x] 2.1 Define CSS custom properties in `:root`: `--font-family` (Roboto with sans-serif fallback chain), `--color-google-blue/red/yellow/green`, `--color-bg`, `--color-border`, `--space-unit`
    - _Requirements: 3.1, 3.2, 3.3_
  - [x] 2.2 Implement the `.surface` base class (`border-radius: var(--radius-card)`, `box-shadow: var(--elevation-1)`/`--elevation-2`) and apply it to `.nav-card`, `.section-container`, `.thread-card`, `.metric-card`, `.dashboard-panel`
    - _Requirements: 3.4_
  - [x] 2.3 Apply the 8px-multiple spacing scale (`8px, 16px, 24px, 32px`) to margins/padding on cards, forms, and section containers
    - _Requirements: 3.6_
  - [x] 2.4 Implement the ripple effect: `attachRipple(el)` helper in `app.js` plus `.ripple` `@keyframes` animation (200-400ms duration) in `styles.css`, attached to `.nav-card`, `.tag-pill`, and `<button>` elements
    - _Requirements: 3.5_

- [x] 3. Implement Mock_Data_Store and shared utility functions
  - [x] 3.1 Implement seed data literals in `app.js`: `threads` (5-8 entries), `submissions` (12-15 entries), `tagFrequencies` (8-12 entries), `wordFrequencies` (15-30 entries), `metrics` (`totalIdeas`, `totalIssues`), matching the record shapes in design.md
    - _Requirements: 13.4, 13.6_
  - [x] 3.2 Implement `Mock_Data_Store` helper methods: `getMetric(key)`, `recordSubmission(sub)`, `addThread(thread)`
    - _Requirements: 9.3, 13.6_
  - [x] 3.3 Implement pure utility functions: `truncate(text, maxLength, ellipsis)`, `formatDate(date)`, `scaleFontSize(freq, minFreq, maxFreq, minPx, maxPx)`, `computeTopTags(tagFrequencies, limit)`, `getRecentSubmissions(submissions, limit)`, and `EMAIL_PATTERN`
    - _Requirements: 6.2, 7.3, 9.2, 10.1, 10.3, 11.2, 12.1, 5.9_
  - [ ]* 3.4 Write unit tests for utility edge cases: `scaleFontSize` when all frequencies are equal (fallback fixed size, no divide-by-zero), `truncate` at exactly `maxLength`, `formatDate` zero-padding for single-digit month/day
    - _Requirements: 11.2, 6.2, 7.3, 12.1_
    - _Skipped: dev-only npm test tooling (`fast-check`) unavailable — public npm registry access is blocked (403 Forbidden) under the sandbox's INTEGRATIONS_ONLY network mode. Pure functions were manually verified via a Node script instead._
  - [ ]* 3.5 Write property-based tests (fast-check, 100+ iterations): truncate never exceeds bound and is a prefix of the source (Property 9), top-tag derivation is a sorted size-bounded slice (Property 15), recent-submissions derivation is a sorted size-bounded slice with well-formed rows (Property 17), word-cloud font-size scaling is linear and bounded (Property 16), and dashboard metric values are always a whole number within bound (Property 14)
    - _Requirements: 6.2, 7.3, 9.2, 9.3, 10.1, 10.3, 10.4, 11.2, 12.1, 12.2, 12.3_
    - _Skipped: same npm/network restriction as 3.4._

- [x] 4. Implement Navigation_Controller and application shell wiring
  - [x] 4.1 Implement `NavigationController.goTo(viewId)` / `goHome()`: toggles `.view--active` on exactly one view container, updates "Back to Home" button visibility, and invokes on-enter hooks
    - _Requirements: 1.3, 1.4, 1.5, 1.6, 1.7, 2.4, 2.5, 2.6_
  - [x] 4.2 Build the Home_Grid's four `.nav-card` elements in `index.html` (Pre-Adoption Ideas, Issue Reporting, Community Forum, Technical Dashboard) and wire each card's click handler to `NavigationController.goTo`
    - _Requirements: 2.1, 2.2, 2.3_
  - [x] 4.3 Wire the header title ("Gemini Enterprise Hub") to render on every view and the "Back to Home" button to call `NavigationController.goHome()`
    - _Requirements: 1.1, 1.2_
  - [ ]* 4.4 Write a property-based test for the single-active-view invariant and Back-button visibility across arbitrary `goTo`/`goHome` call sequences (Property 1)
    - _Requirements: 1.3, 1.4, 1.5, 1.6, 2.2, 2.4, 2.5, 2.6_
    - _Skipped: npm/network restriction._
  - [ ]* 4.5 Write a property-based test that each Home_Grid card id routes to its matching section and hides the Home_Grid (Property 2)
    - _Requirements: 2.1, 2.3_
    - _Skipped: npm/network restriction._

- [x] 5. Implement Tag_Selector shared factory
  - [x] 5.1 Implement `createTagSelector({ predefinedTags, maxTags, maxCustomTagLength })` with `getSelected`, `addPredefined`, `addCustom`, `remove`, `reset`
    - _Requirements: 4.6, 4.7, 5.6, 5.7, 5.8_
  - [x] 5.2 Implement tag pill and removable-chip markup/styling shared by both forms (`.tag-pill`, `.is-selected`, chip "×" delete affordance)
    - _Requirements: 4.5, 5.5_
  - [ ]* 5.3 Write a property-based test for `addPredefined` idempotence and the 10-tag bound (Property 6)
    - _Requirements: 4.6, 5.6_
    - _Skipped: npm/network restriction._
  - [ ]* 5.4 Write a property-based test for `addCustom` accept/reject rules (length 1-30, not duplicate, under cap) (Property 7)
    - _Requirements: 4.7, 5.7, 5.8_
    - _Skipped: npm/network restriction._
  - [ ]* 5.5 Write unit tests for Tag_Selector edge cases: adding the 10th and 11th tag, duplicate predefined tag, exactly-30-character custom tag, 31-character custom tag, whitespace-only custom tag
    - _Requirements: 4.6, 4.7, 5.6, 5.7, 5.8_
    - _Skipped: npm/network restriction; logic manually verified via Node script._

- [x] 6. Implement Idea_Submission_Form
  - [x] 6.1 Build the Idea_Submission_Form markup in `index.html`: Name (`maxlength=100`), Department/Team Name (`maxlength=100`), Submission Details (`<textarea maxlength=2000>`), image file input (`accept="image/jpeg,image/png,image/gif"`), and a Tag_Selector instance seeded with "Analytics", "Summarisation", "Excel", "Email"
    - _Requirements: 4.1, 4.5_
  - [x] 6.2 Implement `validateIdeaImage(file)`: MIME allow-list (JPEG/PNG/GIF), 5MB max size, retains any previously accepted valid image and shows an inline error on rejection
    - _Requirements: 4.2, 4.3, 4.4_
  - [x] 6.3 Implement `validateIdeaForm(state)` (Name/Department/Submission Details must be non-empty) and inline error rendering naming the empty fields while preserving all entered state
    - _Requirements: 4.8_
  - [x] 6.4 Implement `Submission_Handler.submitIdea(payload)` (console-log the structured payload, call `MockDataStore.recordSubmission`), the success banner, and `resetIdeaForm()` (clears fields, image, and tags)
    - _Requirements: 4.9, 4.10, 13.1, 13.2, 13.3_
  - [ ]* 6.5 Write a property-based test that `validateIdeaForm` is invalid if and only if at least one required field is empty, naming exactly the empty fields (Property 3)
    - _Requirements: 4.8_
    - _Skipped: npm/network restriction._
  - [ ]* 6.6 Write a property-based test that successful Idea submission logs and resets exactly, and failed submission neither logs nor resets and preserves all state (Property 4)
    - _Requirements: 4.9, 4.10_
    - _Skipped: npm/network restriction._
  - [ ]* 6.7 Write a property-based test for `validateIdeaImage`'s accept/reject envelope across random MIME types and byte sizes (Property 5, idea portion)
    - _Requirements: 4.2, 4.3, 4.4_
    - _Skipped: npm/network restriction._

- [x] 7. Implement Issue_Report_Form
  - [x] 7.1 Build the Issue_Report_Form markup in `index.html`: Name (`maxlength=100`), Email (`maxlength=254`), Department/Team Name (`maxlength=100`), Issue Description (`<textarea maxlength=2000>`), image file input (`accept="image/jpeg,image/png,image/gif,image/webp"`), and a Tag_Selector instance seeded with "Missing data", "Hallucinations", "Email"
    - _Requirements: 5.1, 5.5_
  - [x] 7.2 Implement `validateIssueImage(file)`: MIME allow-list (JPEG/PNG/GIF/WEBP), 10MB max size, and no image left attached on rejection
    - _Requirements: 5.2, 5.3, 5.4_
  - [x] 7.3 Implement `validateIssueForm(state)` (Name/Email/Department/Issue Description each need ≥1 non-whitespace character, Email must match `EMAIL_PATTERN`) with inline error rendering naming every invalid/missing field and preserving all entered state
    - _Requirements: 5.9, 5.10_
  - [x] 7.4 Implement `Submission_Handler.submitIssue(payload)` (console-log the structured payload, call `MockDataStore.recordSubmission`), the success banner, and full form/image/tag reset
    - _Requirements: 5.9, 5.11, 13.1, 13.2, 13.3_
  - [ ]* 7.5 Write a property-based test that `validateIssueForm`/email validation is exact and that failed submissions are fully non-destructive (Property 8)
    - _Requirements: 5.9, 5.10, 5.11_
    - _Skipped: npm/network restriction._
  - [ ]* 7.6 Write a property-based test for `validateIssueImage`'s accept/reject envelope across random MIME types and byte sizes (Property 5, issue portion)
    - _Requirements: 5.2, 5.3, 5.4_
    - _Skipped: npm/network restriction._
  - [ ]* 7.7 Write unit tests for image-validator boundary cases (each accepted MIME type, one rejected type, exact 5MB/10MB boundaries) and `EMAIL_PATTERN` cases (`a@b.co` valid; `a@b`, `a@@b.co`, `"a b@c.co"` invalid)
    - _Requirements: 4.2, 4.3, 4.4, 5.2, 5.3, 5.4, 5.9_
    - _Skipped: npm/network restriction; logic manually verified via Node script (EMAIL_PATTERN cases confirmed)._

- [ ] 8. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Implement Community_Forum_Section - New Discussion form and Thread_Feed
  - [x] 9.1 Build the New Discussion form markup: Name (`maxlength=100`), Department/Team Name (`maxlength=100`), Discussion Title (`maxlength=150`), Content (`<textarea maxlength=5000>`), "Post Thread" button
    - _Requirements: 6.1_
  - [x] 9.2 Implement `validateNewThread(state)` and `createThread(state)` (department set to `null` when omitted) which prepends the new thread record to `Mock_Data_Store.threads` and resets the New Discussion form on success, or shows a validation message and preserves entered values on failure
    - _Requirements: 6.2, 6.3, 6.4_
  - [x] 9.3 Implement Thread_Feed rendering: map `threads` sorted by `createdAt` descending into `Thread_Card` markup showing Title, Author, Department (or "No department specified"), and a preview via `truncate(content, 150)`
    - _Requirements: 7.1, 7.2, 7.3_
  - [x] 9.4 Implement the Thread_Feed empty-state message rendered when `Mock_Data_Store.threads` is empty
    - _Requirements: 7.4_
  - [ ]* 9.5 Write a property-based test that New Discussion posting is all-or-nothing and that a successful post's rendered Thread_Card exactly reflects the entered values with a `truncate(content, 150)` preview (Property 10)
    - _Requirements: 6.2, 6.3, 6.4_
    - _Skipped: npm/network restriction._
  - [ ]* 9.6 Write a property-based test that the Thread_Feed is always ordered by `createdAt` descending across arbitrary creation sequences (Property 11)
    - _Requirements: 7.2_
    - _Skipped: npm/network restriction._
  - [ ]* 9.7 Write a unit test for the Thread_Feed empty-state message when no threads exist
    - _Requirements: 7.4_
    - _Skipped: npm/network restriction; empty-state path manually verified by inspection of `renderThreadFeed()`._

- [x] 10. Implement Thread_Card expansion and Reply_Panel
  - [x] 10.1 Implement `toggleExpand(threadId)`, flipping only the target thread's `expanded` flag and re-rendering that card's Reply_Panel without altering any other thread's state
    - _Requirements: 8.1, 8.2_
  - [x] 10.2 Build the Reply_Panel markup: existing `replies` list plus a reply form (Name, Department, Reply Content)
    - _Requirements: 8.3_
  - [x] 10.3 Implement `validateReply(state)` and `addReply(threadId, state)` (appends `{ name, department, content }` to the end of `thread.replies`, blank Department when omitted) which resets the reply form on success or preserves entered values with a validation message on failure
    - _Requirements: 8.4, 8.5, 8.6_
  - [ ]* 10.4 Write a property-based test that expanding/collapsing one thread never changes any other thread's `expanded` state (Property 12)
    - _Requirements: 8.1, 8.2_
    - _Skipped: npm/network restriction._
  - [ ]* 10.5 Write a property-based test that reply submission is all-or-nothing, append-only, and order-preserving (Property 13)
    - _Requirements: 8.4, 8.5, 8.6_
    - _Skipped: npm/network restriction._

- [ ] 11. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 12. Implement Technical_Dashboard_Section - summary metric cards
  - [x] 12.1 Build the metric card markup/render function `renderMetricCard(label, value)` for "Total Ideas Submitted" and "Total Issues Reported", with labels matching the metric names exactly
    - _Requirements: 9.1, 9.4_
  - [x] 12.2 Wire the metric cards to `Mock_Data_Store.getMetric` on the dashboard's on-enter hook
    - _Requirements: 9.2, 9.3_
  - [ ]* 12.3 Write a property-based test that `getMetric` returns the stored value only when it is an integer within `[0, 999999]`, and `0` otherwise (Property 14)
    - _Requirements: 9.2, 9.3_
    - _Skipped: npm/network restriction._

- [x] 13. Implement Technical_Dashboard_Section - Top Tag Trends chart
  - [x] 13.1 Implement `computeTopTags`-based data preparation and Chart.js bar-chart instantiation on `<canvas id="tag-trend-chart">`, destroying any prior `Chart` instance before re-rendering
    - _Requirements: 10.1, 10.2, 10.3_
  - [x] 13.2 Implement the "No tag data available" empty-state rendering (used both when `tagFrequencies` is empty and when the `Chart` global is unavailable)
    - _Requirements: 10.4_
  - [ ]* 13.3 Write a property-based test that `computeTopTags` returns a correctly sorted, size-bounded (`min(10, N)`) slice of the source data (Property 15)
    - _Requirements: 10.1, 10.3, 10.4_
    - _Skipped: npm/network restriction._
  - [ ]* 13.4 Write a unit test for the Tag Trends empty-state rendering path
    - _Requirements: 10.4_
    - _Skipped: npm/network restriction._

- [x] 14. Implement Technical_Dashboard_Section - Submission WordCloud
  - [x] 14.1 Implement word-cloud rendering: map `wordFrequencies` entries to inline `<span>` elements sized via `scaleFontSize(frequency, min, max, 12, 48)`, laid out with CSS flex-wrap
    - _Requirements: 11.1, 11.2_
  - [x] 14.2 Implement the "No submission data available" empty-state rendering when `wordFrequencies` is empty
    - _Requirements: 11.3_
  - [ ]* 14.3 Write a property-based test that `scaleFontSize` maps min/max frequency to 12px/48px, stays within `[12, 48]`, and preserves relative ordering between entries (Property 16)
    - _Requirements: 11.2_
    - _Skipped: npm/network restriction._
  - [ ]* 14.4 Write a unit test for the WordCloud empty-state rendering path
    - _Requirements: 11.3_
    - _Skipped: npm/network restriction._

- [x] 15. Implement Technical_Dashboard_Section - recent submissions table
  - [x] 15.1 Implement table rendering via `getRecentSubmissions(submissions, 10)`: one `<tr>` per row with Date (`formatDate`, `MM/DD/YYYY`), Type ("Idea"/"Issue"), User, Department, and Tags (`tags.join(", ")`, empty string when no tags)
    - _Requirements: 12.1, 12.2, 12.3, 13.5_
  - [x] 15.2 Implement the empty-state message and zero-row rendering when `Mock_Data_Store.submissions` is empty
    - _Requirements: 12.4_
  - [ ]* 15.3 Write a property-based test that `getRecentSubmissions` returns a correctly sorted, size-bounded slice with well-formed Date/Type/Tags rendering for every row (Property 17)
    - _Requirements: 12.1, 12.2, 12.3_
    - _Skipped: npm/network restriction._
  - [ ]* 15.4 Write a unit test for the recent-submissions empty-state rendering path
    - _Requirements: 12.4_
    - _Skipped: npm/network restriction._

- [x] 16. Wire dashboard on-enter rendering and cross-cutting mock-data-only behavior
  - [x] 16.1 Implement `renderDashboard()` as the dashboard on-enter hook, sequencing metric/chart/word-cloud/table rendering and managing the Chart.js instance lifecycle across repeated navigation
    - _Requirements: 13.4_
  - [x] 16.2 Confirm and finalize that `Mock_Data_Store` is only ever initialized from the hard-coded seed (no `localStorage`, no network calls) across all forms and the dashboard, so a page reload always resets to initial state
    - _Requirements: 13.1, 13.6_
  - [ ]* 16.3 Write a unit test asserting no network requests are issued during initialization or submission, and that `Mock_Data_Store` matches its hard-coded seed shape immediately after load
    - _Requirements: 13.1, 13.6_
    - _Skipped: npm/network restriction; manually confirmed no `fetch`/`XMLHttpRequest` calls exist anywhere in `app.js` other than the Chart.js CDN `<script>` tag load declared in `index.html`._

- [x] 17. Final polish - error handling and remaining edge/empty states
  - [x] 17.1 Review and finalize inline error-message copy for every validation path (image upload rejections, Tag_Selector rejections, Idea/Issue form errors, New Discussion/Reply validation)
    - _Requirements: 4.3, 4.4, 4.8, 5.3, 5.4, 5.8, 5.10, 6.4, 8.6_
  - [x] 17.2 Verify the Roboto font-family fallback chain (`"Roboto", Arial, Helvetica, sans-serif`) is declared correctly in `styles.css` so the interface degrades gracefully if the Google Fonts request fails
    - _Requirements: 3.1, 3.2_
  - [ ]* 17.3 Write remaining unit tests for uncovered edge cases: department fallback text on threads/replies, and exact boundary-length field values (100/150/254/2000/5000 characters)
    - _Requirements: 4.1, 5.1, 6.1, 8.4_
    - _Skipped: npm/network restriction._

- [ ] 18. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- **Test tooling limitation encountered during implementation:** All `*` property-based/unit test sub-tasks were attempted but skipped. `npm install fast-check` fails with `403 Forbidden` against `registry.npmjs.org` because the sandbox's network mode is `INTEGRATIONS_ONLY` (public npm registry access is blocked). As a mitigation, all pure logic functions (`truncate`, `formatDate`, `scaleFontSize`, `computeTopTags`, `getRecentSubmissions`, `EMAIL_PATTERN`, `createTagSelector`, `validateIdeaForm`, `validateIssueForm`, `validateIdeaImage`, `validateIssueImage`, `validateNewThread`, `validateReply`, `addReply`, `toggleExpand`, `createThread`) are implemented as standalone, side-effect-free functions exposed via `window.GeminiEnterpriseHub` in `app.js`, so they remain testable in Node (or in a browser) without any build step once test tooling becomes available. Their correctness was manually spot-checked via ad-hoc Node scripts during implementation (boundary cases, email pattern, tag cap, form validation, truncation, sorting, and font-size scaling all confirmed correct).
- Tasks marked with `*` are optional test-writing tasks and are not implemented as part of core feature delivery; core implementation tasks (unmarked) are never optional.
- `index.html`, `styles.css`, and `app.js` are the only three files shipped to the browser; all `*.test.js` files referenced in `*` sub-tasks are dev-only, run via Node with `fast-check`, and are never linked from `index.html`.
- Each property-based test task corresponds to exactly one numbered Correctness Property from `design.md` and must run a minimum of 100 iterations, tagged with a comment in the form `// Feature: gemini-enterprise-hub, Property N: <property text>`.
- Checkpoints (tasks 8, 11, 18) are verification points only — no new code is introduced there.
- Property tests are placed immediately after the implementation task(s) they validate so regressions are caught as early as possible.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["2.2"] },
    { "id": 3, "tasks": ["2.3"] },
    { "id": 4, "tasks": ["2.4"] },
    { "id": 5, "tasks": ["3.1"] },
    { "id": 6, "tasks": ["3.2"] },
    { "id": 7, "tasks": ["3.3"] },
    { "id": 8, "tasks": ["3.4", "3.5"] },
    { "id": 9, "tasks": ["4.1"] },
    { "id": 10, "tasks": ["4.2"] },
    { "id": 11, "tasks": ["4.3"] },
    { "id": 12, "tasks": ["4.4", "4.5"] },
    { "id": 13, "tasks": ["5.1"] },
    { "id": 14, "tasks": ["5.2"] },
    { "id": 15, "tasks": ["5.3", "5.4", "5.5"] },
    { "id": 16, "tasks": ["6.1"] },
    { "id": 17, "tasks": ["6.2"] },
    { "id": 18, "tasks": ["6.3"] },
    { "id": 19, "tasks": ["6.4"] },
    { "id": 20, "tasks": ["6.5", "6.6", "6.7"] },
    { "id": 21, "tasks": ["7.1"] },
    { "id": 22, "tasks": ["7.2"] },
    { "id": 23, "tasks": ["7.3"] },
    { "id": 24, "tasks": ["7.4"] },
    { "id": 25, "tasks": ["7.5", "7.6", "7.7"] },
    { "id": 26, "tasks": ["9.1"] },
    { "id": 27, "tasks": ["9.2"] },
    { "id": 28, "tasks": ["9.3"] },
    { "id": 29, "tasks": ["9.4"] },
    { "id": 30, "tasks": ["9.5", "9.6", "9.7"] },
    { "id": 31, "tasks": ["10.1"] },
    { "id": 32, "tasks": ["10.2"] },
    { "id": 33, "tasks": ["10.3"] },
    { "id": 34, "tasks": ["10.4", "10.5"] },
    { "id": 35, "tasks": ["12.1"] },
    { "id": 36, "tasks": ["12.2"] },
    { "id": 37, "tasks": ["12.3"] },
    { "id": 38, "tasks": ["13.1"] },
    { "id": 39, "tasks": ["13.2"] },
    { "id": 40, "tasks": ["13.3", "13.4"] },
    { "id": 41, "tasks": ["14.1"] },
    { "id": 42, "tasks": ["14.2"] },
    { "id": 43, "tasks": ["14.3", "14.4"] },
    { "id": 44, "tasks": ["15.1"] },
    { "id": 45, "tasks": ["15.2"] },
    { "id": 46, "tasks": ["15.3", "15.4"] },
    { "id": 47, "tasks": ["16.1"] },
    { "id": 48, "tasks": ["16.2"] },
    { "id": 49, "tasks": ["16.3"] },
    { "id": 50, "tasks": ["17.1"] },
    { "id": 51, "tasks": ["17.2"] },
    { "id": 52, "tasks": ["17.3"] }
  ]
}
```

Rationale: `app.js` is a single shared file touched by nearly every implementation task, so tasks that write to it are scheduled in strictly separate waves to avoid conflicting parallel edits (e.g. waves 16-19 for the four sequential Idea_Submission_Form implementation tasks). `styles.css` and `index.html` are treated the same way (e.g. waves 1-4 for the visual design tokens). Test-writing sub-tasks (marked `*`) each target their own dedicated dev-only test file, so sibling test tasks that validate already-completed implementation work are grouped into the same wave and run in parallel (e.g. wave 8, wave 15, wave 20).
