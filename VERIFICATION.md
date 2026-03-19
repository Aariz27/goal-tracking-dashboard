<!--
=============================================================================
INSTRUCTION FOR CLAUDE CODE — DO NOT DELETE THIS BLOCK
=============================================================================

THIS IS FILE 6 OF 6 IN THE BLUEPRINT SYSTEM. Complete files 1-5 first.

CONTEXT: Auto-generated from all previous blueprint files.

AFTER BUILDING THE APP:
Present this checklist to the user with pass/fail status for each item.
For any failed items, explain what's wrong and fix it before considering
the build complete.

=============================================================================
-->

# Verification Checklist

> Run through this ENTIRE checklist after building. Do not skip items.
> Report each item as ✅ PASS or ❌ FAIL with a brief explanation.

---

## 1. Universal Checks (Every Project)

### Buttons & Interactions
- [ ] Every button in the app has a working `onClick` handler
- [ ] No button performs a different action than its label suggests
- [ ] Destructive actions (goal delete, habit delete) require confirmation before executing
- [ ] Milestone delete uses the two-click inline pattern (no modal)
- [ ] Async buttons (Save, Add, Delete confirm) show a loading spinner and are disabled during the operation
- [ ] Every button action provides user feedback (toast, state change, or redirect)
- [ ] Icon-only buttons have `aria-label` attributes

### Scrolling & Overflow
- [ ] Dashboard goal card grid scrolls properly when there are many goals
- [ ] Goal detail page (milestones + habits list) scrolls if content overflows
- [ ] `/habits` checklist scrolls if there are many habits
- [ ] `/review` page scrolls if there are many goals
- [ ] No horizontal overflow on any screen at 768px+ viewport

### Navigation
- [ ] Sidebar nav active item is visually highlighted and matches the current route
- [ ] All nav links navigate to the correct route
- [ ] Browser back/forward buttons work correctly on all routes
- [ ] After goal creation, user lands on `/goals/[id]` (not `/goals`)
- [ ] After goal deletion, user is redirected to `/goals`
- [ ] Clicking a goal card on the dashboard navigates to `/goals/[id]`
- [ ] Clicking a deleted goal's old URL shows a "Goal not found" message, not a crash

### Forms
- [ ] Goal name field is required; form does not submit when name is empty
- [ ] Milestone name input does not add an empty milestone on Enter
- [ ] Habit name input does not add an empty habit on Enter
- [ ] Inline validation errors appear below the relevant field (not as a generic toast)
- [ ] All inputs have placeholder text matching the spec in UI-CONTRACT.md
- [ ] After adding a milestone or habit, the input is cleared and re-focused
- [ ] Pressing Enter in single-line inputs triggers the associated add/submit action
- [ ] The weekly review textarea Enter key inserts a newline (does NOT submit)

### Empty States
- [ ] Dashboard with no active goals shows: "No active goals yet. [Create your first goal →]"
- [ ] Goal detail with no milestones shows: "No milestones yet. Add one above to track progress."
- [ ] Goal detail with no habits shows: "No habits yet. Add one above to start tracking daily actions."
- [ ] `/habits` with no active habits shows: "No habits to track today. Add habits to your goals to get started."
- [ ] `/review` with no active goals shows: "No active goals to review. Create a goal to get started."

### Error Handling
- [ ] Page-level data fetch failures show error message + "Retry" button (no blank screen)
- [ ] Optimistic UI failure (habit check/uncheck) reverts the UI and shows an error toast
- [ ] No unhandled exceptions in the browser console during normal usage

---

## 2. Behavioral Checks (From BEHAVIORS.md)

### Goal Management
- [ ] **Create goal:** New goal is saved; user redirects to `/goals/[id]`; green toast "Goal created."
- [ ] **Create goal:** Form does not submit with an empty name field
- [ ] **Edit goal:** Changes are saved; user stays on `/goals/[id]`; green toast "Goal updated."
- [ ] **Change goal status:** `goals.status` updates; toast confirms; goal disappears from dashboard immediately
- [ ] **Reactivate goal:** Status returns to `active`; goal reappears on dashboard on next visit
- [ ] **Delete goal:** Confirmation modal shown with goal name; on confirm, goal + all linked data cascade-deleted; user redirected to `/goals`; red toast "Goal deleted."
- [ ] **Delete goal:** Clicking Cancel on the modal does NOT delete the goal
- [ ] **Add milestone:** Milestone saved; appears at bottom of list; input cleared and re-focused; no toast
- [ ] **Complete milestone:** `completed_at` set; progress bar updates immediately; no navigation
- [ ] **Uncomplete milestone:** `completed_at` set to NULL; progress bar decreases; no navigation
- [ ] **Delete milestone:** Two-click inline confirm; on confirm, milestone removed; progress bar updates; clicking elsewhere resets the confirm state

### Habit Management
- [ ] **Create habit:** Habit saved linked to the current goal; appears in habit list and in `/habits`; input cleared and re-focused; no toast
- [ ] **Deactivate habit:** `habits.active = 0`; toggle shows off state; no confirmation required
- [ ] **Reactivate habit:** `habits.active = 1`; toggle shows on state; habit reappears in `/habits` on next load
- [ ] **Delete habit:** Confirmation modal shown; on confirm, habit + all `habit_logs` cascade-deleted; no toast; no navigation
- [ ] **Delete habit:** Clicking Cancel on the modal does NOT delete the habit

### Dashboard
- [ ] Dashboard shows ONLY goals with `status = 'active'`
- [ ] Each goal card shows: name, target metric, target date, progress bar, streak, 30-day consistency %, mini 30-day heatmap
- [ ] Progress bar shows milestone completion % correctly (completed / total * 100)
- [ ] Progress bar for goal with 0 milestones shows 0% and displays "Add milestones to track progress."
- [ ] Goal card is entirely clickable and navigates to `/goals/[id]`
- [ ] Global 90-day heatmap renders below the goal cards
- [ ] Skeleton loading state appears during data fetch; never a blank screen

### Habit Checklist (`/habits`)
- [ ] Only habits with `active = 1` and linked to `active` goals are shown
- [ ] Habits are grouped by goal; goal name shows as a section header with color accent
- [ ] Each habit's checked state reflects today's `habit_logs` (local `YYYY-MM-DD`)
- [ ] Checking a habit: optimistic UI update (instant checkbox); `habit_log` inserted for today's date; row stays in place
- [ ] Unchecking a habit: optimistic UI update; `habit_log` row deleted (not `completed = 0`); row stays in place
- [ ] "All done! ✓" label appears on a goal group header when all its habits are checked for today
- [ ] "All done! ✓" label disappears when any habit in that group is unchecked
- [ ] On page load on a new day, previously checked habits appear unchecked (no stale state)

### Weekly Review (`/review`)
- [ ] Screen shows one textarea per active goal, and NO textarea for completed/archived goals
- [ ] Current week label shown at top of page (e.g., "Week of Feb 24 – Mar 2")
- [ ] If a `weekly_reviews` row exists for this goal + this week, its note is pre-filled
- [ ] If no row exists, the textarea is empty
- [ ] "Save Review" saves/upserts all goal notes for the current `week_start` (Monday)
- [ ] Notes are NOT saved to the wrong week
- [ ] After save: user stays on `/review`; text areas retain content; green toast "Review saved for week of [Monday date]."
- [ ] "Save Review" button shows loading state during the save operation

---

## 3. State & Data Scoping Checks (From STATES.md)

- [ ] `habit_logs.date` is always set to today's local `YYYY-MM-DD` at the time of the API call (not from client cache)
- [ ] A `habit_log` from yesterday does NOT appear as checked in today's checklist
- [ ] `weekly_reviews.week_start` is always a Monday
- [ ] Previous week's review notes do NOT pre-fill this week's text areas
- [ ] Goals with `status = 'completed'` or `'archived'` do NOT appear on the dashboard
- [ ] Habits linked to non-active goals do NOT appear on `/habits`
- [ ] Deactivated habits (`active = 0`) do NOT appear on `/habits`
- [ ] 30-day consistency % counts the 30 calendar days ending today (inclusive)
- [ ] Streak calculation starts from today (or yesterday if today has no logs) and works backward
- [ ] One missed active habit on a day breaks the streak for that goal
- [ ] Navigating to a deleted goal's URL shows "Goal not found," not a crash or blank page

---

## 4. UI Contract Checks (From UI-CONTRACT.md)

### Visual
- [ ] App renders in dark mode only (background ~`#0a0a0a`)
- [ ] Each goal uses its own color for progress bar, heatmap cells, and card accent
- [ ] Progress bars animate from 0 to their actual value on mount (600ms transition)
- [ ] Dashboard grid is: 1 col at 768–1023px, 2 col at 1024–1439px, 3 col at 1440px+
- [ ] Toasts appear bottom-right; success = green (3s); error = red (5s); one at a time

### Modals
- [ ] Goal delete modal closes on: Cancel button, Escape key, or clicking outside
- [ ] Habit delete modal closes on: Cancel button, Escape key, or clicking outside
- [ ] Background is dimmed and non-interactive when a modal is open
- [ ] Focus is trapped inside the modal
- [ ] Destructive button (Delete) is styled in red; Cancel is styled as secondary

### Habit Checklist UI
- [ ] Checked habit rows show strikethrough text and muted color
- [ ] Checked habit rows stay in their position (do NOT move to a "done" section)
- [ ] Habits render in `display_order` within their goal group

### Weekly Review UI
- [ ] Textareas have minimum height 120px
- [ ] Textareas are resizable vertically by the user
- [ ] Each goal's textarea is labeled with the goal name + color accent
- [ ] "Save Review" button is at the bottom of the page (not per-goal)

### Accessibility
- [ ] All interactive elements are reachable via Tab key
- [ ] Focus ring is visible on all focused elements (indigo ring, not `outline: none`)
- [ ] Checkboxes are operable via Space key when focused
- [ ] Meaning is not conveyed by color alone (checked habits have checkmark icon, not just color)

---

## 5. AI Guardrail Checks (From AI-GUARDRAILS.md)

- [ ] No AI/LLM API calls are made anywhere in the v1 codebase
- [ ] No external service dependencies exist (no `OPENAI_API_KEY`, no `fetch` to AI endpoints)
- [ ] App functions fully without any AI component (this is verified by the entire checklist above)

---

## Results Summary

| Category | Total | Passed | Failed |
|----------|-------|--------|--------|
| Universal Checks | 32 | | |
| Behavioral Checks | 35 | | |
| State Checks | 13 | | |
| UI Checks | 22 | | |
| AI Checks | 3 | | |
| **Total** | **105** | | |

### Failed Items & Fixes

| # | Check | Issue | Fix Applied |
|---|-------|-------|-------------|
| 1 | | | |
| 2 | | | |
