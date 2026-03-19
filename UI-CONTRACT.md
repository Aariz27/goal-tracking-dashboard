<!--
=============================================================================
INSTRUCTION FOR CLAUDE CODE — DO NOT DELETE THIS BLOCK
=============================================================================

THIS IS FILE 4 OF 6 IN THE BLUEPRINT SYSTEM. Complete files 1-3 first.

CONTEXT: Read CLAUDE.md for the feature list and UI structure.
Read BEHAVIORS.md for action contracts.

YOUR JOB: Define universal UI rules that EVERY component must follow.
These are non-negotiable guarantees about how the interface behaves.

=============================================================================
-->

# UI Contract

> These rules apply to EVERY component in the application. They are not
> suggestions — they are requirements. Before marking any UI work complete,
> verify every element against these contracts.

---

## Buttons

- Every `<button>` element MUST have a working `onClick` handler. No decorative buttons.
- Buttons that trigger async operations (API calls) MUST show a loading spinner and disable themselves during the operation to prevent double-clicks.
- Destructive buttons (Delete Goal, Delete Habit) MUST require confirmation before executing — as defined in BEHAVIORS.md. The confirmation may be a modal (for goal/habit deletion) or a two-click inline pattern (for milestone deletion).
- After every button action completes, the user MUST receive feedback: a toast notification, an immediate UI state change, or a redirect. Silent actions are not permitted.
- The "Save" / "Add" submit button on any form MUST be disabled when required fields are empty.
- Icon-only buttons (e.g., delete icon, edit icon) MUST have an accessible `aria-label` describing the action.

---

## Lists & Scrollable Content

- Any container that can hold more items than fit on screen MUST use `overflow-y: auto` (or `overflow-y: scroll`).
- Scrollable containers MUST show a visible scroll indicator when content overflows (native scrollbar is acceptable; a fade gradient at the bottom is a bonus).
- Every list MUST show a meaningful empty state when it has no items — never a blank area. Empty state messages by location:
  - Dashboard (no active goals): "No active goals yet. [Create your first goal →]" — the link navigates to `/goals`.
  - Goal detail — milestones section (no milestones): "No milestones yet. Add one above to track progress."
  - Goal detail — habits section (no habits): "No habits yet. Add one above to start tracking daily actions."
  - `/habits` (no active habits): "No habits to track today. Add habits to your goals to get started."
  - `/review` (no active goals): "No active goals to review. Create a goal to get started."
- Lists MUST render in `display_order` field order unless otherwise specified. New items appended at the bottom have the highest `display_order` value.

---

## Tabs & Navigation

- The active sidebar nav item MUST be visually distinct from inactive items at all times (e.g., brighter color, left border accent, or background highlight).
- Clicking a nav item MUST immediately update the active item highlight AND render the new page content.
- Tab/nav state MUST reflect the actual current route — it MUST NOT get out of sync with the URL.
- Browser back/forward buttons MUST work correctly. Every page navigation pushes to the browser history stack (Next.js App Router handles this automatically — do not override default behavior).

---

## Forms & Inputs

- Every form MUST validate required fields before submission. Name fields are always required. Validation errors appear as inline red text directly below the invalid field — not as a generic alert or toast.
- Required fields MUST be marked with a visual indicator (an asterisk `*` next to the label, or a red border on focus-without-value).
- Text inputs MUST have `placeholder` text demonstrating expected format:
  - Goal name: `e.g. Launch my business`
  - Target metric: `e.g. $10k MRR, 185 lbs`
  - Milestone name: `e.g. Build landing page`
  - Habit name: `e.g. Work on business for 1 hour`
  - Weekly review textarea: `How did this week go for this goal?`
- Pressing `Enter` in any **single-line** input that has an associated add/submit button MUST trigger that button's action.
- After a successful add action (Add Milestone, Add Habit), the input field MUST be cleared and re-focused automatically for fast sequential entry.
- After a successful edit/save action on an existing record, the form or edit mode closes and the updated value is shown in the display view.
- The weekly review textarea is multi-line; pressing `Enter` inserts a newline — it does NOT submit the form.

---

## Modals & Confirmation Dialogs

- Confirmation modals (Goal delete, Habit delete) MUST be closeable via: (1) a visible "Cancel" button, and (2) pressing `Escape`. Clicking outside the modal ALSO closes it.
- When a modal is open: the background MUST be dimmed with a semi-transparent overlay, and all background content MUST be non-interactive.
- Focus MUST be trapped inside the modal while it is open. The first focusable element (Cancel button or the text content) receives focus when the modal opens.
- The destructive action button in a confirmation modal (e.g., "Delete") MUST be styled in red/danger color. The cancel button is styled as secondary/neutral.
- Modals MUST NOT open other modals (no nested modals).

---

## Toast Notifications

- Toasts appear in the bottom-right corner of the screen.
- Success toasts: green background, white text, auto-dismiss after **3 seconds**.
- Error toasts: red background, white text, auto-dismiss after **5 seconds** (longer because the user needs to read them).
- Only one toast is shown at a time. If a new toast fires while one is visible, the old one is replaced.
- Toasts do NOT require user dismissal — they auto-dismiss. No close button needed.

---

## Loading & Error States

- Every API call that fetches data for a page MUST show a **skeleton loading state** while pending — placeholder shapes matching the expected content layout (e.g., pulsing gray rectangles where goal cards will appear). Never show a blank white or black screen.
- If a data fetch fails (network error, server error), the skeleton is replaced with an error message and a **"Retry"** button that re-fires the same request. The error message is simple: "Something went wrong. Please try again."
- Async button operations (Save, Add, Delete after confirm) show an inline spinner on the button itself, not a full-page overlay.
- If an optimistic UI update fails (habit check/uncheck), the UI reverts to its pre-action state AND shows an error toast: "Couldn't save. Please try again."

---

## Responsiveness & Layout

- The app is **desktop-first**. The minimum supported viewport width is **768px** (tablet landscape and above).
- The layout uses a fixed left sidebar for navigation and a main content area to the right. The sidebar does NOT collapse in v1.
- Content MUST never overflow the viewport horizontally. Horizontal scroll anywhere in the app is a bug.
- The main content area MUST be scrollable vertically when content exceeds the viewport height.
- Dashboard goal cards are displayed in a responsive grid: 1 column on 768–1023px, 2 columns on 1024–1439px, 3 columns on 1440px+.

---

## Visual Design Constraints

- **Dark mode only.** Background: `#0a0a0a` (near-black). Surface/card: `#111111` or `#18181b`. No light mode toggle.
- **Accent color:** Indigo (`#6366f1`) is the default. Each goal overrides this with its own `color` field — used for the goal's progress bar, mini heatmap cells, and left-border accent on the goal card.
- **Typography:** A premium sans-serif (e.g., Inter or Geist). Headings are bright white (`#ffffff`). Body text is `#a1a1aa` (muted zinc). Labels and metadata are `#71717a` (dimmer).
- **Progress bars:** Use the goal's color for the filled portion. Background track is `#27272a`. Animate fill with a CSS transition on mount (0 → actual value over 600ms).
- **Heatmap cells:** Empty days = `#1c1c1e`. Partial completion = a lighter tint of the goal's color. Full completion = full goal color. Global heatmap uses indigo scale.
- **Borders and separators:** `#27272a` (subtle zinc). No harsh white borders.
- **Border radius:** Cards use `rounded-xl` (12px). Buttons use `rounded-lg` (8px). Inputs use `rounded-md` (6px).
- **Shadows:** Cards use a subtle `shadow-lg` with a very dark shadow color (no bright glows). Premium feel — not flat, not neon.

---

## Keyboard & Accessibility

- All interactive elements (buttons, links, inputs, checkboxes, toggles) MUST be reachable and operable via the `Tab` key.
- The currently focused element MUST have a visible focus ring (use Tailwind's `focus-visible:ring-2 focus-visible:ring-indigo-500`). Never use `outline: none` without providing an alternative focus indicator.
- Checkboxes (habit checklist) MUST be operable via `Space` when focused.
- Color alone MUST NOT be the only way to convey meaning (e.g., a checked habit also has a visual checkmark icon, not just a color change).

---

## Project-Specific Rules

### Goal Cards (Dashboard)
- The entire card surface is a click target that navigates to `/goals/[id]`. There is no separate "View" or "Details" button on the card.
- The progress bar fills from left to right. If progress is 0% (no milestones), the bar is empty with a label: "Add milestones to track progress."
- Streak count of 0 displays as "0 day streak" — never hidden or shown as a dash.
- The mini heatmap renders the last 30 days left-to-right, oldest to newest.

### Habit Checklist (`/habits`)
- Habits are grouped by goal, with the goal name as a bold section header. The goal's color appears as a small colored dot or left-border accent next to the header.
- Within each group, habits render in `habits.display_order` order.
- A checked habit row shows a strikethrough on the habit name and a muted color — but the row stays in place (does not reorder or move to a "done" section).
- The "All done! ✓" indicator on a goal group header appears when every active habit in that group has a log for today. It disappears if any habit is unchecked.

### Weekly Review (`/review`)
- Text areas are visually generous — minimum height of 120px, resizable vertically by the user.
- Each goal section shows the goal name as a label above its textarea, styled with the goal's color accent.
- The "Save Review" button is at the bottom of the page, below all goal sections. It saves ALL goals' notes in one action.
- The current week label (e.g., "Week of Feb 24 – Mar 2") appears once at the top of the page, not repeated per goal.

### Milestone Inline Delete (Two-Click Pattern)
- First click on the delete icon changes the icon to a red "Confirm?" state with a checkmark button.
- If the user clicks the checkmark, the milestone is deleted.
- If the user clicks anywhere else (another element, outside the row), the delete confirmation state resets back to the normal delete icon. No timeout needed — reset on blur.
