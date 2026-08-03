# Design Document: Gemini Enterprise Hub

## Overview

The Gemini Enterprise Hub is a client-only, single-page static mockup consisting of exactly three files — `index.html`, `styles.css`, and `app.js` — with no build tooling, no package installation, and no server-side component. The application must be openable directly from disk (`file://`) or from any static file host and behave identically.

**Goals:**

- Provide a single-page shell with a Home_Grid and four section containers (Pre-Adoption Ideas, Issue Reporting, Community Forum, Technical Dashboard), coordinated by a Navigation_Controller that always keeps exactly one view active (Requirement 1, Requirement 2).
- Provide two structured submission forms (Idea_Submission_Form, Issue_Report_Form) with field limits, image upload validation, and a shared Tag_Selector pattern, whose submissions are handled by a Submission_Handler that logs a structured payload to the console and shows an on-screen confirmation instead of calling a network API (Requirement 4, Requirement 5, Requirement 13).
- Provide a Community_Forum_Section that supports creating discussion threads, browsing a Thread_Feed sorted by recency, and expanding a thread to view/append mock replies (Requirement 6, Requirement 7, Requirement 8).
- Provide a Technical_Dashboard_Section that renders summary metric cards, a Chart.js "Top Tag Trends" bar chart, a "Submission WordCloud", and a recent-submissions table, all sourced from an in-memory Mock_Data_Store (Requirement 9, Requirement 10, Requirement 11, Requirement 12).
- Apply a consistent Material-Design-inspired visual language (Google color palette, Roboto font, 8px spacing scale, defined corner-radius/elevation bounds, ripple feedback) across every screen (Requirement 3).
- Guarantee the app is 100% client-side and stateless across reloads: the Mock_Data_Store is reinitialized from a hard-coded seed on every page load (Requirement 13.6).

**Non-goals:** persistence (localStorage/IndexedDB/back end), authentication, routing via URL hash/history API, and responsive/mobile-specific layouts beyond standard desktop-first layout.

## Architecture

### High-Level Structure

The application is a classic "one page, many views" static app. All markup for all views exists in `index.html` at load time; `app.js` toggles CSS visibility classes to switch between views. There is no virtual DOM, framework, or router — DOM APIs and template-literal string rendering are used directly.

```mermaid
graph TD
    A[index.html] -->|links| B[styles.css]
    A -->|script defer| C[app.js]
    C --> D[Navigation_Controller]
    C --> E[Tag_Selector]
    C --> F[Submission_Handler]
    C --> G[Mock_Data_Store]
    C --> H[Idea_Submission_Form Controller]
    C --> I[Issue_Report_Form Controller]
    C --> J[Community_Forum_Section Controller]
    C --> K[Technical_Dashboard_Section Controller]
    D --> H
    D --> I
    D --> J
    D --> K
    H --> E
    I --> E
    H --> F
    I --> F
    J --> G
    K --> G
```

### Navigation_Controller Pattern

`Navigation_Controller` is a small state module inside `app.js` that owns a single source of truth for "which view is active" and renders that truth onto the DOM. It does not use client-side routing (no hash changes, no History API) since the requirements only demand single-document view switching (Requirement 1.2).

```js
// Conceptual shape (not final code)
const VIEWS = ["home", "ideas", "issues", "forum", "dashboard"];

const NavigationController = {
  activeView: "home",           // invariant: always exactly one of VIEWS

  goTo(viewId) {
    // 1. Validate viewId is in VIEWS
    // 2. Hide element for this.activeView
    // 3. Show element for viewId
    // 4. this.activeView = viewId
    // 5. toggle "Back to Home" button visibility (visible unless viewId === "home")
    // 6. run any on-enter hook (e.g., dashboard render, forum render)
  },

  goHome() { this.goTo("home"); }
};
```

Each of the five view containers (`#view-home`, `#view-ideas`, `#view-issues`, `#view-forum`, `#view-dashboard`) is rendered with a `.view` base class and a `.view--active` modifier class that alone controls `display`. `NavigationController.goTo` is the **only** code path allowed to add/remove `.view--active`, which is what guarantees the Requirement 1.4 invariant ("exactly one active view at any time"). Card clicks on the Home_Grid, the header's "Back to Home" button, and the reply/thread controls all funnel through `NavigationController.goTo` / `goHome`.

On-enter hooks are used so that the Technical_Dashboard_Section (chart, word cloud, table) and the Community_Forum_Section (thread feed) are (re)rendered fresh from `Mock_Data_Store` each time the user navigates into them, which keeps the Thread_Feed and dashboard data always in sync with the latest in-memory state without requiring persistent, per-view mutation observers.

### File Structure (Requirement 14)

| File | Responsibility |
|---|---|
| `index.html` | Root document. Contains the header markup, the Home_Grid markup, and the five markup skeletons for the four section containers (forms, forum, dashboard placeholders/canvas). Links `styles.css` via `<link rel="stylesheet">` and loads `app.js` via `<script src="app.js" defer></script>` plus the Chart.js CDN `<script>` tag (loaded before `app.js`). |
| `styles.css` | All visual styling: color variables, typography, spacing scale, card/elevation/corner-radius rules, ripple animation keyframes, form/table/chart layout. |
| `app.js` | All behavior: `Mock_Data_Store`, `Navigation_Controller`, `Tag_Selector`, `Submission_Handler`, form controllers for Idea/Issue forms, `Community_Forum_Section` controller, `Technical_Dashboard_Section` controller (including Chart.js invocation and word-cloud/table rendering). |

No other files are created. `app.js` is a single `<script>` module organized into clearly commented sections (Data, Utilities, Navigation, Tag Selector, Forms, Forum, Dashboard, Bootstrap) rather than split into multiple files, satisfying Requirement 14.1–14.4. Requirement 14.5 (works when `index.html` is opened directly, no build/server/package step) is satisfied by using only vanilla HTML/CSS/JS plus one CDN `<script>` tag for Chart.js — no bundler, transpiler, or `npm install` is required.

## Components and Interfaces

### Home_Grid

- Renders four `.nav-card` elements (Pre-Adoption Ideas, Issue Reporting, Community Forum, Technical Dashboard), each a `<button>`-like clickable card with an icon, a title, and a one-line description.
- Each card's click handler calls `NavigationController.goTo(viewId)` with the matching view id (Requirement 2.1–2.3).
- Card markup is static in `index.html`; no data-driven rendering is required since there are always exactly four cards.

### Tag_Selector

A shared, reusable behavior (not a visual component unique to one form) used identically by the Idea_Submission_Form and the Issue_Report_Form, parameterized per form instance:

```js
function createTagSelector({ predefinedTags, maxTags = 10, maxCustomTagLength = 30 }) {
  let selected = []; // ordered list of strings, unique

  return {
    getSelected() { return [...selected]; },

    addPredefined(tag) {
      // no-op (silently ignored) if already selected or selected.length >= maxTags
      // otherwise appends tag
    },

    addCustom(rawValue) {
      // trims rawValue; validates: non-empty after trim, length <= maxCustomTagLength,
      // not already present (case-sensitive exact match), selected.length < maxTags
      // returns { ok: true } and appends on success
      // returns { ok: false, reason } on failure (used to render the error message)
    },

    remove(tag) { /* removes a previously selected tag, used for tag "chip" delete affordance */ },

    reset() { selected = []; }
  };
}
```

- Idea_Submission_Form instantiates this with `predefinedTags: ["Analytics", "Summarisation", "Excel", "Email"]` (Requirement 4.5–4.7).
- Issue_Report_Form instantiates this with `predefinedTags: ["Missing data", "Hallucinations", "Email"]` (Requirement 5.5–5.8). The Issue form's custom-tag validation additionally rejects whitespace-only input (Requirement 5.8), which `addCustom` handles uniformly via `rawValue.trim().length === 0`.
- Rendered tag pills toggle an `.is-selected` class; selected custom/predefined tags are rendered as removable "chips" below the pill row so the user can see the current submission's tag set before submitting.

### Idea_Submission_Form

- Fields: Name (`maxlength=100`), Department/Team Name (`maxlength=100`), Submission Details (`<textarea maxlength=2000>`), image file input (`accept="image/jpeg,image/png,image/gif"`), and a Tag_Selector instance (Requirement 4.1, 4.5–4.7).
- **Image validation** (`validateIdeaImage(file)`): checks `file.type` against the allow-list `{image/jpeg, image/png, image/gif}` and `file.size <= 5 * 1024 * 1024`. On failure, the previously accepted valid `File` (if any) is left untouched in form state and an inline error is shown; the `<input type="file">` element's displayed value is reset to avoid the browser showing the rejected filename (Requirement 4.2–4.4).
- **Validate on submit** (`validateIdeaForm(state)`): required fields are Name, Department/Team Name, Submission Details — each must be non-empty (Requirement 4.8 uses "empty", not "whitespace-only", so this form only checks for a genuinely empty string, distinct from the Issue form's stricter whitespace check).
- **On successful submit**: `Submission_Handler.submitIdea(state)` logs `{ name, department, details, tags }` to the console (Requirement 4.10), the form displays a success banner, and `resetIdeaForm()` clears text fields, clears the file input/preview, and calls `tagSelector.reset()` (Requirement 4.9).
- **On failed submit**: an inline validation message lists which of Name/Department/Submission Details are empty; all entered values, the uploaded image, and selected tags are left untouched (Requirement 4.8).

### Issue_Report_Form

- Fields: Name (`maxlength=100`), Email (`maxlength=254`), Department/Team Name (`maxlength=100`), Issue Description (`<textarea maxlength=2000>`), image file input (`accept="image/jpeg,image/png,image/gif,image/webp"`), and its own Tag_Selector instance (Requirement 5.1, 5.5).
- **Image validation** (`validateIssueImage(file)`): allow-list `{image/jpeg, image/png, image/gif, image/webp}`, max size `10 * 1024 * 1024`. Unlike the Idea form, an oversized file leaves **no** file attached at all (Requirement 5.4), so `resetFileInput()` is always called on a size-rejection instead of preserving a prior valid image.
- **Validate on submit** (`validateIssueForm(state)`): Name, Email, Department/Team Name, Issue Description must each have at least one non-whitespace character (`value.trim().length > 0`), and Email must match the email pattern `EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/` (satisfies the "text@text.text" example in Requirement 5.9 without being a full RFC 5322 validator).
- **On successful submit**: `Submission_Handler.submitIssue(state)` logs `{ name, email, department, description, tags }` (Requirement 5.11), shows a success banner, and resets fields/image/tags (Requirement 5.9).
- **On failed submit**: an inline message names every invalid/missing field (including "Email" when the pattern fails), and all field values, the uploaded image, and selected tags are preserved (Requirement 5.10).

### Submission_Handler

A thin, form-agnostic module used by both forms:

```js
const SubmissionHandler = {
  submitIdea(payload) {
    console.log("[Gemini Enterprise Hub] Idea submission:", payload);
    MockDataStore.recordSubmission({ type: "Idea", ...payload, date: new Date() });
    return { confirmed: true };
  },
  submitIssue(payload) {
    console.log("[Gemini Enterprise Hub] Issue submission:", payload);
    MockDataStore.recordSubmission({ type: "Issue", ...payload, date: new Date() });
    return { confirmed: true };
  }
};
```

Both entry points log the full structured payload to the console (Requirement 13.2) and return a confirmation flag consumed by the calling form to render the on-screen success banner (Requirement 13.3, 4.10, 5.11). `recordSubmission` also appends the submission (with derived tag-frequency updates) into `Mock_Data_Store` so a freshly-submitted Idea/Issue immediately appears in the Technical_Dashboard_Section's metrics, tag chart, word cloud, and recent-submissions table if the user visits the dashboard afterward within the same page session — this is an internal design enhancement that does not contradict Requirement 13.1 ("no network requests"), since it remains purely in-memory.

### Community_Forum_Section

Composed of three sub-components:

**New Discussion form**: Name (`maxlength=100`), Department/Team Name (`maxlength=100`), Discussion Title (`maxlength=150`), Content (`<textarea maxlength=5000>`), and a "Post Thread" button (Requirement 6.1).

- `validateNewThread(state)`: Name, Discussion Title, Content must each have at least one non-whitespace character (Requirement 6.2, 6.4). Department/Team Name is optional.
- On success, `createThread(state)` builds a thread record (see Data Models) with `department: state.department.trim() || null` and prepends it to the in-memory thread list (Requirement 6.2, 6.3), then re-renders the Thread_Feed and resets the New Discussion form.
- On failure, an inline message lists the missing required fields and preserves the entered values (Requirement 6.4).

**Thread_Feed**: a container that renders one `Thread_Card` per thread in `Mock_Data_Store.threads`, ordered by `createdAt` descending (Requirement 7.2). If the list is empty, it renders a single empty-state message element instead of any cards (Requirement 7.4).

**Thread_Card / Reply_Panel**: each card shows Title, Author (Name), Department (or "No department specified" when `department` is `null`), and a preview computed by `truncate(content, 150)` (see [Data Models](#data-models--utility-functions) for `truncate`). Clicking a collapsed card calls `ThreadFeedController.toggleExpand(threadId)`, which flips only that thread's `expanded` boolean in memory and re-renders — no other thread's `expanded` state is touched (Requirement 8.1, 8.2). When `expanded === true`, the card renders a `Reply_Panel` showing the thread's `replies` array (in append order) plus a reply form (Name, Department, Reply Content) (Requirement 8.3).

- `validateReply(state)`: Name and Reply Content must be non-empty; Department is optional (blank if not entered) (Requirement 8.4, 8.6).
- On success, `addReply(threadId, state)` pushes `{ name, department: state.department || "", content }` onto the end of that thread's `replies` array (Requirement 8.4), then resets the reply form fields for that panel (Requirement 8.5). Because `replies` lives on the thread record inside `Mock_Data_Store` (not local-only component state), collapsing and re-expanding the same `Thread_Card` still shows all previously appended replies (Requirement 8.2).
- On failure, an inline validation message is shown and the reply form's entered values are preserved (Requirement 8.6).

### Technical_Dashboard_Section

Rendered fresh every time the user navigates into the dashboard view (`NavigationController` on-enter hook), reading exclusively from `Mock_Data_Store`:

- **Metric cards**: `renderMetricCard("Total Ideas Submitted", MockDataStore.getMetric("totalIdeas"))` and the equivalent for `"Total Issues Reported"`. `getMetric(key)` returns the stored integer if present and within `[0, 999999]`, otherwise `0` (Requirement 9.2, 9.3). Labels are literal strings matching the metric names exactly (Requirement 9.4).
- **"Top Tag Trends" chart**: `computeTopTags(MockDataStore.tagFrequencies, 10)` sorts `{ tag, count }` entries descending by `count` and slices the top 10 (or fewer). If the resulting list is empty, the dashboard renders a "No tag data available" message in the chart's container `<div>` instead of instantiating Chart.js (Requirement 10.4). Otherwise, a `<canvas id="tag-trend-chart">` is (re)initialized with `new Chart(ctx, { type: "bar", data: { labels: tags, datasets: [{ data: counts, ... }] }, options: {...} })`, destroying any prior `Chart` instance on re-render to avoid canvas reuse errors (Requirement 10.1–10.3).
- **"Submission WordCloud"**: `computeWordCloud(MockDataStore.wordFrequencies)` returns between 10–50 `{ term, frequency }` entries (seeded to satisfy this bound) each mapped to a font size via `scaleFontSize(frequency, min, max, 12, 48)` (linear interpolation; see [Data Models](#data-models--utility-functions)). Terms are rendered as inline `<span>` elements with `font-size` set inline, laid out via CSS flex-wrap. If `wordFrequencies` is empty, a "No submission data available" message replaces the word cloud container's contents (Requirement 11.1–11.3).
- **Recent submissions table**: `getRecentSubmissions(MockDataStore.submissions, 10)` sorts all submissions by `date` descending and takes the first 10, rendering one `<tr>` per row with Date formatted via `formatDate(date)` → `MM/DD/YYYY`, Type (`"Idea"`/`"Issue"`), User (Name), Department, and Tags (`tags.join(", ")`, or an empty string when `tags.length === 0`) (Requirement 12.1–12.3). If `submissions` is empty, the table body is left with zero `<tr>` rows and an empty-state message is shown above/in place of the table (Requirement 12.4).

### Mock_Data_Store

A single in-memory object literal (re-created fresh on every page load — no `localStorage`, satisfying Requirement 13.6) exposing the seed data plus small read/write helpers used by the components above. See [Data Models](#data-models--utility-functions) for the full shape.

## Data Models / Utility Functions

### Core record shapes

```js
// Thread record (Community_Forum_Section)
{
  id: string,               // e.g. "thread-3"
  title: string,             // <= 150 chars
  author: string,            // Name, <= 100 chars
  department: string | null, // null => "No department specified"
  content: string,            // <= 5000 chars, full text
  createdAt: number,          // epoch ms, used for descending sort (Req 7.2)
  expanded: boolean,          // UI-only, default false
  replies: Array<{
    name: string,
    department: string,       // "" allowed
    content: string
  }>
}

// Submission record (Idea or Issue), backs the dashboard table + metrics
{
  type: "Idea" | "Issue",
  name: string,
  department: string,
  details: string,            // Idea: "details" field text; Issue: "description" field text
  email: string | null,       // Issue only
  tags: string[],              // 0..10 entries
  date: Date                   // used for MM/DD/YYYY formatting + recency sort
}

// Tag frequency entry (Technical_Dashboard_Section chart)
{ tag: string, count: number }

// Word cloud term entry
{ term: string, frequency: number }
```

### Mock_Data_Store seed shape

```js
const MockDataStore = {
  threads: [ /* 5-8 seed Thread records, staggered createdAt timestamps */ ],
  submissions: [ /* 12-15 seed Submission records spanning both types, staggered dates */ ],
  tagFrequencies: [ /* 8-12 seed {tag, count} entries covering both forms' predefined tags + a few custom ones */ ],
  wordFrequencies: [ /* 15-30 seed {term, frequency} entries drawn from mock submission text */ ],
  metrics: { totalIdeas: 42, totalIssues: 17 }, // whole numbers within [0, 999999]

  getMetric(key) { const v = this.metrics[key]; return (Number.isInteger(v) && v >= 0 && v <= 999999) ? v : 0; },
  recordSubmission(sub) { this.submissions.unshift(sub); /* also bumps tagFrequencies + totalIdeas/totalIssues in-memory */ },
  addThread(thread) { this.threads.unshift(thread); },
};
```

### Shared utility functions (pure, unit/property-testable)

```js
function truncate(text, maxLength, ellipsis = "…") {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + ellipsis;
}

function formatDate(date) {
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${mm}/${dd}/${yyyy}`;
}

function scaleFontSize(freq, minFreq, maxFreq, minPx = 12, maxPx = 48) {
  if (maxFreq === minFreq) return (minPx + maxPx) / 2; // avoid divide-by-zero when all frequencies are equal
  const ratio = (freq - minFreq) / (maxFreq - minFreq);
  return minPx + ratio * (maxPx - minPx);
}

function computeTopTags(tagFrequencies, limit = 10) {
  return [...tagFrequencies].sort((a, b) => b.count - a.count).slice(0, limit);
}

function getRecentSubmissions(submissions, limit = 10) {
  return [...submissions].sort((a, b) => b.date - a.date).slice(0, limit);
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
```

**Design Decision — reconciling Requirement 6.2 and Requirement 7.3 preview lengths:** Requirement 6.2 describes the preview shown the moment a Thread_Card is created as "the first 200 characters ... followed by an ellipsis if Content exceeds 200 characters," while Requirement 7.3 states the standing rule that *any* Thread_Card whose associated content exceeds 150 characters is always displayed truncated to 150 characters. Because a created Thread_Card immediately becomes a member of the Thread_Feed governed by Requirement 7, the design treats Requirement 7.3's 150-character rule as the single, authoritative, always-applied rendering rule for every Thread_Card at every point in its lifecycle (creation included), and implements exactly one `truncate(content, 150)` call used uniformly by `Thread_Card` rendering. This keeps the Thread_Card preview length consistent and eliminates any risk of a card visually changing its truncation behavior between the instant of creation and later re-renders of the Thread_Feed.

## Visual Design System (Requirement 3)

All values below are declared as CSS custom properties in `:root` inside `styles.css` so every component references the same tokens (Requirement 3.3, 3.6).

| Token | Value | Requirement |
|---|---|---|
| `--font-family` | `"Roboto", Arial, Helvetica, sans-serif` | 3.1, 3.2 (Roboto first; sans-serif fallback chain if the Roboto `<link>`/CDN fails) |
| `--color-google-blue` | `#1A73E8` | 3.3 |
| `--color-google-red` | `#D93025` | 3.3 |
| `--color-google-yellow` | `#F9AB00` | 3.3 |
| `--color-google-green` | `#1E8E3E` | 3.3 |
| `--color-bg` | `#FFFFFF` | 3.3 |
| `--color-border` | `#E0E0E0` (light grey) | 3.3 |
| `--space-unit` | `8px` | 3.6 |
| Spacing scale used | `8px, 16px, 24px, 32px` (i.e. `1×`, `2×`, `3×`, `4×` of `--space-unit`) applied to all `margin`/`padding` on cards, forms, section containers | 3.6 |
| `--radius-card` | `8px` (within the required 4–16px band) | 3.4 |
| `--elevation-1` (default card) | `0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24)` (~2dp) | 3.4 |
| `--elevation-2` (hover/active card, section container) | `0 3px 6px rgba(0,0,0,0.16), 0 3px 6px rgba(0,0,0,0.23)` (~4dp) | 3.4 |
| Ripple duration | `300ms` (mid-point of the required 200–400ms band) | 3.5 |

**Roboto loading & fallback:** `index.html` loads Roboto via the standard Google Fonts `<link>` tag; `styles.css`'s `--font-family` custom property always lists `Arial, Helvetica, sans-serif` after `"Roboto"`, so if the font request fails (e.g., offline `file://` usage with no network), the browser's native `font-family` fallback mechanism transparently applies the sans-serif chain without any JavaScript feature-detection being required (Requirement 3.2).

**Ripple effect:** implemented as a small reusable helper attached to every `.nav-card`, `.tag-pill`, and `<button>`:

```js
function attachRipple(el) {
  el.addEventListener("click", (evt) => {
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    const rect = el.getBoundingClientRect();
    ripple.style.left = `${evt.clientX - rect.left}px`;
    ripple.style.top = `${evt.clientY - rect.top}px`;
    el.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove());
  });
}
```

The CSS `.ripple` class uses a `scale` + `opacity` `@keyframes` animation with `animation-duration: 300ms`, expanding outward from the `left`/`top` values set above so the ripple visibly originates at the click point (Requirement 3.5).

**Corner radius & elevation on cards/section containers:** `.nav-card`, `.section-container`, `.thread-card`, `.metric-card`, and `.dashboard-panel` all share a `.surface` base class defining `border-radius: var(--radius-card)` and `box-shadow: var(--elevation-1)` (or `--elevation-2` where a raised/interactive state is called for), keeping every surface within the mandated 4–16px / 1–8dp bands (Requirement 3.4).

## Interaction Flows

### Navigation flow

```mermaid
sequenceDiagram
    participant U as User
    participant NC as Navigation_Controller
    participant DOM as DOM

    U->>DOM: clicks "Community Forum" card
    DOM->>NC: goTo("forum")
    NC->>DOM: remove .view--active from #view-home
    NC->>DOM: add .view--active to #view-forum
    NC->>DOM: show "Back to Home" button
    NC->>DOM: run forum on-enter hook (render Thread_Feed from Mock_Data_Store)
    U->>DOM: clicks "Back to Home"
    DOM->>NC: goHome()
    NC->>DOM: remove .view--active from #view-forum
    NC->>DOM: add .view--active to #view-home
    NC->>DOM: hide "Back to Home" button
```

### Form submission flow (applies to both Idea_Submission_Form and Issue_Report_Form)

1. User edits fields / uploads an image / interacts with the Tag_Selector; every keystroke and file-select updates in-memory form state only.
2. User clicks "Submit".
3. Form controller calls its `validate*Form(state)` function.
4. If invalid → render inline error message(s) naming the offending field(s); **do not** clear any state; stop.
5. If valid → call `Submission_Handler.submit*(state)` (logs to console, records into `Mock_Data_Store`) → render success banner → call `reset*Form()` (clears fields, image, tags).

### Tag selection flow

1. Predefined pill click → `tagSelector.addPredefined(tag)` → if already selected or at the 10-tag cap, no visual change occurs (Idea form treats this as a silent no-op per Requirement 4.6's phrasing; Issue form additionally supports showing a "10 tags reached" message per Requirement 5.8 when the cap specifically blocks a *custom* tag add — predefined-pill behavior at the cap is treated the same permissive no-op way as the Idea form for consistency, since Requirement 5.6 only prescribes behavior "while... fewer than 10").
2. Custom tag "Add Tag" click → `tagSelector.addCustom(value)` → on `{ ok: false, reason }`, render `reason` as an inline error (empty/whitespace-only, too long, duplicate, or cap reached — Requirement 5.8); on `{ ok: true }`, render the new chip and clear the custom-tag input.
3. Chip "×" click → `tagSelector.remove(tag)` → re-render chip list (supporting affordance, not explicitly required but necessary for a usable tag cap of 10).

### Thread creation, expansion, and reply flow

1. "Post Thread" click → validate → on success, `MockDataStore.addThread(newThread)` → re-render Thread_Feed (new card on top, per descending `createdAt` sort) → reset New Discussion form. On failure → inline error, preserve values.
2. Thread_Card click (collapsed) → `toggleExpand(id)` sets that thread's `expanded = true` → re-render only that card's Reply_Panel open, all other cards' `expanded` flags untouched.
3. Thread_Card click (expanded) → `toggleExpand(id)` sets `expanded = false` → Reply_Panel hidden, `replies` array retained in `Mock_Data_Store` untouched.
4. Reply form submit inside an open Reply_Panel → validate Name + Content → on success, `addReply(id, state)` pushes to `replies`, re-renders the panel's reply list, resets the reply form. On failure → inline error, preserve entered reply-form values.

### Dashboard rendering flow

1. On navigating into `#view-dashboard`, the on-enter hook runs `renderDashboard()`.
2. `renderDashboard()` sequentially: renders the two metric cards from `getMetric`, computes and renders the tag-trend chart (or empty-state message) via Chart.js, computes and renders the word cloud (or empty-state message), computes and renders the recent-submissions table (or empty-state message).
3. Any previously instantiated `Chart` object is destroyed (`chartInstance?.destroy()`) before creating a new one, so repeated navigation into the dashboard never leaks canvas state or duplicates chart renders.

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

The Gemini Enterprise Hub is primarily a UI mockup, but a substantial portion of its behavior is implemented as pure, input-driven logic (Tag_Selector rules, form validation, truncation, sorting, date formatting, chart/word-cloud data derivation, and navigation-state invariants) that varies meaningfully with input and is well-suited to property-based testing. Purely visual/aesthetic acceptance criteria (font family, color tokens, ripple duration, corner radius/elevation bounds) are not testable as universal input/output properties and are instead covered by unit/snapshot-style checks in the Testing Strategy below.

### Property 1: Exactly one view is ever active, and the Back button tracks it

For any sequence of `NavigationController.goTo(viewId)` / `goHome()` calls with valid view ids, after each call exactly one of the five views (`home`, `ideas`, `issues`, `forum`, `dashboard`) has the `.view--active` state, and the "Back to Home" button is visible if and only if the active view is not `home`.

**Validates: Requirements 1.3, 1.4, 1.5, 1.6, 2.2, 2.4, 2.5, 2.6**

### Property 2: Home navigation cards route to the matching section

For any of the four Home_Grid card ids, invoking that card's handler results in the active view being the specific section container labeled for that card, and the Home_Grid is hidden.

**Validates: Requirements 2.1, 2.3**

### Property 3: Idea form required-field validation is exact

For any combination of Name, Department/Team Name, and Submission Details strings (empty or non-empty), `validateIdeaForm` reports the form as invalid if and only if at least one of the three is the empty string, and the set of fields it names as missing exactly equals the set of empty fields among the three.

**Validates: Requirements 4.8**

### Property 4: Idea form successful submission logs and resets; failed submission preserves

For any Idea_Submission_Form state where Name, Department/Team Name, and Submission Details are all non-empty, submitting logs a payload to the console containing exactly the entered Name, Department, Submission Details, and selected tags, then resets all fields/image/tags to empty; for any state where at least one required field is empty, submitting neither logs nor resets, and every previously entered field, image, and tag is unchanged afterward.

**Validates: Requirements 4.9, 4.10**

### Property 5: Image upload validation accepts only the allowed type/size envelope, per form

For any candidate file with a given MIME type and byte size, `validateIdeaImage` accepts the file if and only if its type is one of JPEG/PNG/GIF and its size is at most 5MB, otherwise it is rejected and any previously attached valid image is retained; `validateIssueImage` accepts the file if and only if its type is one of JPEG/PNG/GIF/WEBP and its size is at most 10MB, otherwise the file is rejected and no image remains attached.

**Validates: Requirements 4.2, 4.3, 4.4, 5.2, 5.3, 5.4**

### Property 6: Tag_Selector predefined-tag addition is idempotent and bounded

For any current selected-tags list (0 to 10 entries) and any predefined tag, calling `addPredefined` results in the tag being present afterward if and only if it was already present or the list had fewer than 10 entries beforehand, and the resulting list never exceeds 10 entries.

**Validates: Requirements 4.6, 5.6**

### Property 7: Tag_Selector custom-tag addition accepts and rejects exactly the specified inputs

For any current selected-tags list (0 to 10 entries) and any candidate string, `addCustom` succeeds (adds the trimmed value) if and only if the trimmed value has length between 1 and 30 characters, is not already present in the list, and the list has fewer than 10 entries; on any other input, it is rejected with a reason and the list is unchanged.

**Validates: Requirements 4.7, 5.7, 5.8**

### Property 8: Issue form field/email validation is exact and non-destructive on failure

For any combination of Name, Email, Department/Team Name, and Issue Description strings, `validateIssueForm` reports success if and only if Name, Email, Department, and Issue Description each contain at least one non-whitespace character and Email matches `EMAIL_PATTERN`; on success the form logs the payload, shows a success message, and resets to empty; on failure, the message names every invalid/missing field and every field value, the uploaded image, and selected tags remain exactly as they were before the submit attempt.

**Validates: Requirements 5.9, 5.10, 5.11**

### Property 9: Truncation never exceeds the configured bound and is a prefix of the source

For any string and any positive maximum length, `truncate(text, max)` returns a string whose length is at most `max + 1` (accounting for the appended ellipsis character), returns the original string unchanged when its length is at or under `max`, and otherwise returns a value whose non-ellipsis portion is exactly the first `max` characters of the original string.

**Validates: Requirements 6.2, 7.3**

### Property 10: New Discussion posting is all-or-nothing and preview-consistent

For any New Discussion form state, posting succeeds if and only if Name, Discussion Title, and Content each contain at least one non-whitespace character; on success, a new Thread_Card appears at the top of the Thread_Feed whose Title/Author/Department/preview exactly reflect the entered values (with the preview equal to `truncate(content, 150)`) and the New Discussion form resets to empty; on failure, no Thread_Card is added and all entered New Discussion values are preserved.

**Validates: Requirements 6.2, 6.3, 6.4**

### Property 11: Thread_Feed ordering is always by creation time, descending

For any sequence of thread creations with distinct creation timestamps, rendering the Thread_Feed at any point always yields Thread_Cards ordered such that every card's `createdAt` is greater than or equal to the `createdAt` of every card after it in the list.

**Validates: Requirements 7.2**

### Property 12: Expanding or collapsing one Thread_Card never changes another Thread_Card's expansion state

For any set of existing threads and any single thread id selected for `toggleExpand`, after the call, the `expanded` value of every other thread in the set is identical to its value before the call.

**Validates: Requirements 8.1, 8.2**

### Property 13: Reply submission is all-or-nothing, append-only, and order-preserving

For any thread's existing replies list and any reply form state, submitting appends exactly one new entry to the end of the list (preserving the prior order and contents of all existing entries) whose Name/Content/Department match the entered values (Department blank if not entered) if and only if Name and Reply Content each contain at least one non-whitespace character, and resets the reply form on success; on failure, the replies list is unchanged and the entered reply form values are preserved.

**Validates: Requirements 8.4, 8.5, 8.6**

### Property 14: Dashboard metric values are always a whole number within the valid bound

For any value stored under a metric key in `Mock_Data_Store.metrics` (including an absent/undefined key), `getMetric(key)` returns that value when it is an integer within `[0, 999999]`, and returns `0` in every other case (missing, negative, non-integer, or over the bound).

**Validates: Requirements 9.2, 9.3**

### Property 15: Top tag trend derivation is a correctly sorted, size-bounded slice of the source data

For any list of `{tag, count}` frequency entries, `computeTopTags` returns a list of length `min(10, N)` (or empty if the source is empty), sorted in non-increasing order of `count`, where every entry in the result also exists in the source with the same `count`, and no entry excluded from the result has a `count` greater than any entry included in the result.

**Validates: Requirements 10.1, 10.3, 10.4**

### Property 16: Word cloud font-size scaling is linear and bounded

For any non-empty list of `{term, frequency}` entries, `scaleFontSize` maps the entry with the minimum frequency to 12px and the entry with the maximum frequency to 48px (or all entries to the same fixed size when every frequency is equal), every computed size falls within `[12, 48]`, and for any two entries, the one with the strictly higher frequency receives a size greater than or equal to the other's.

**Validates: Requirements 11.2**

### Property 17: Recent submissions table is a correctly sorted, size-bounded slice with well-formed rows

For any list of submission records, `getRecentSubmissions` returns the top `min(10, N)` entries sorted in non-increasing order of `date`; for every returned entry, the rendered row's Type is exactly `"Idea"` or `"Issue"`, the Date cell equals `formatDate(entry.date)` in `MM/DD/YYYY` form, and the Tags cell equals `entry.tags.join(", ")`, which is the empty string when `entry.tags` is empty.

**Validates: Requirements 12.1, 12.2, 12.3**

## Error Handling

| Area | Failure Mode | Handling |
|---|---|---|
| Idea/Issue image upload | Wrong MIME type | Reject file, show "Only JPEG, PNG, and GIF files are supported." (Idea) / "...JPEG, PNG, GIF, or WEBP..." (Issue); previously attached valid image retained (Idea) — Requirement 4.3, 5.3 |
| Idea/Issue image upload | Oversized file | Reject file, show "File exceeds the maximum size of 5MB." (Idea, image retained) / "...10MB..." (Issue, no image retained) — Requirement 4.4, 5.4 |
| Tag_Selector custom tag | Empty/whitespace-only, >30 chars, duplicate, or cap of 10 reached | Reject, show a specific reason message per case (Issue form explicit per Requirement 5.8; Idea form treats an over-cap/duplicate add as a silent no-op consistent with Requirement 4.7's phrasing) |
| Idea_Submission_Form submit | Any required field empty | Block submit, list empty field names, retain all state — Requirement 4.8 |
| Issue_Report_Form submit | Any required field empty/whitespace, or invalid email | Block submit, list every invalid/missing field by name, retain all state — Requirement 5.10 |
| New Discussion / Reply form submit | Required field(s) missing | Block submit, show validation message, retain entered values — Requirement 6.4, 8.6 |
| Thread_Feed | No threads in Mock_Data_Store | Render empty-state message, no cards — Requirement 7.4 |
| Tag Trend chart | No tag-frequency data | Render "No tag data available" message instead of a chart, skip Chart.js instantiation — Requirement 10.4 |
| Submission WordCloud | No word-frequency data | Render "No submission data available" message instead of terms — Requirement 11.3 |
| Recent submissions table | No submissions | Render empty-state message, zero `<tr>` rows — Requirement 12.4 |
| Chart.js CDN unavailable (offline) | `Chart` global undefined | `renderTagTrendChart` checks `typeof Chart === "function"` before use; if unavailable, falls back to the same "No tag data available" empty-state rendering path so the dashboard degrades gracefully rather than throwing |
| Roboto font unreachable | Font request fails | No JS handling needed — CSS `font-family` fallback chain (`"Roboto", Arial, Helvetica, sans-serif`) is applied natively by the browser — Requirement 3.2 |

## Testing Strategy

The project has no build step, so tests are written as plain JavaScript using a lightweight, dependency-free property-based testing approach appropriate for a script loaded via `<script>` tag — specifically, `fast-check` is used in a Node-based test harness (run via `node` directly, not bundled into the shipped `app.js`) purely for development-time verification of the pure utility/logic functions described above; it is not loaded by `index.html` and has no effect on the zero-build-step requirement for the shipped mockup (Requirement 14.5).

**Unit tests** (specific examples and edge cases), one file conceptually per concern:
- Idea/Issue image validators: exact boundary cases at 5MB/10MB, each accepted MIME type, one rejected type.
- Tag_Selector: adding the 10th and 11th tag, duplicate predefined tag, exactly-30-character custom tag, 31-character custom tag, whitespace-only custom tag (Issue form).
- Email pattern: `a@b.co` (valid), `a@b` (invalid), `a@@b.co` (invalid), `a b@c.co` (invalid — contains whitespace).
- Thread_Feed empty state, Tag Trend chart empty state, WordCloud empty state, recent-submissions empty state (Requirement 7.4, 10.4, 11.3, 12.4).
- Department fallback text when a thread or reply omits Department.
- `scaleFontSize` when all frequencies are equal (fallback fixed size, no divide-by-zero).

**Property-based tests** (minimum 100 iterations each, using `fast-check`), one test per property above, each tagged in its test file with a comment in the form:

```js
// Feature: gemini-enterprise-hub, Property 9: For any string and any positive maximum length,
// truncate(text, max) returns a string whose length is at most max + 1 ...
test("truncate never exceeds bound and is a prefix of the source", () => {
  fc.assert(
    fc.property(fc.string(), fc.integer({ min: 1, max: 500 }), (text, max) => {
      // assertions per Property 9
    }),
    { numRuns: 100 }
  );
});
```

Each of Properties 1–17 above is implemented as exactly one such property-based test, generating: random view-transition sequences (Property 1–2), random field-value combinations including boundary lengths at 100/150/254/2000/5000 characters (Property 3, 4, 8, 10), random byte sizes/MIME types (Property 5), random tag lists and candidate tag strings including boundary lengths at 1/30/31 characters (Property 6, 7), random strings/lengths (Property 9), random timestamp sequences (Property 11), random thread/expansion-toggle sequences (Property 12), random reply sequences (Property 13), random integers including out-of-range and non-integer values (Property 14), random `{tag, count}` and `{term, frequency}` lists of varying size (Property 15, 16), and random submission lists with random dates/types/tags (Property 17).

Manual/browser-based verification (outside the automated suite, since it concerns rendered visuals rather than pure logic) is used once for the purely aesthetic acceptance criteria that are not expressible as input/output properties: Roboto font application (Requirement 3.1), the four-color palette applied consistently (Requirement 3.3), corner-radius/elevation bounds (Requirement 3.4), and ripple animation duration (Requirement 3.5).
