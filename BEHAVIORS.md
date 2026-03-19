<!--
=============================================================================
INSTRUCTION FOR CLAUDE CODE — DO NOT DELETE THIS BLOCK
=============================================================================

THIS IS FILE 2 OF 6 IN THE BLUEPRINT SYSTEM. Complete CLAUDE.md first.

CONTEXT: Read CLAUDE.md thoroughly before starting. You need to understand
every feature, every data entity, and every user-facing action.

YOUR JOB: For EVERY user-facing action in the app, define an explicit
behavioral contract. This prevents the #1 failure mode of AI-built apps:
the code does something technically correct but behaviorally wrong.

PROCESS:
1. Go through each feature in CLAUDE.md one at a time.
2. For each feature, identify every user action (clicking, saving, submitting,
   navigating, toggling, deleting, etc.)
3. For each action, ask the user:
   - "When you [do this action], what exactly should happen?"
   - "What should definitely NOT happen?"
   - "Where should the user end up after this action? (which screen, tab, state)"
4. Pay EXTRA attention to these high-risk patterns:
   - Any action involving DATES (today vs. tomorrow, this week vs. next)
   - Any SAVE or SUBMIT action (where does the data go? which context?)
   - Any TAB or NAVIGATION action (what tab should be active after?)
   - Any action that creates data in one context but could leak into another
   - Any action that changes settings or configuration
5. Write each contract in the exact format below.
6. Read the completed behaviors back to the user and ask for confirmation.

COMMON PITFALLS THIS FILE PREVENTS:
- "Save" buttons saving to the wrong data context
- Navigation going to the wrong tab/screen after an action
- Data created for "tomorrow" appearing in "today"
- Settings changes not taking effect
- Delete actions not confirming with the user
- Form submissions not clearing the form after

=============================================================================
-->

# Expected Behaviors

> Every user action has an explicit contract. If a behavior is not defined
> here, Claude must ask before implementing — never assume.

---

## Feature: Macro Goal Definition

### Action: Create a Goal
- **Trigger:** User fills out the New Goal form on `/goals` and clicks "Save Goal". Name is the only required field.
- **Expected result:** A new row is inserted into the `goals` table with status `active`. The user is redirected to the new goal's detail page (`/goals/[id]`).
- **Must NOT:** Save the goal if the name field is empty. Must NOT stay on `/goals` after save. Must NOT create duplicate goals silently.
- **UI state after:** User lands on `/goals/[id]` (the newly created goal's detail page). The page shows the goal's name and empty milestone/habit sections with prompts to add them.
- **Feedback to user:** Green toast notification: "Goal created." Auto-dismisses after 3 seconds.

### Action: Edit a Goal
- **Trigger:** User clicks the "Edit" button on the goal detail page (`/goals/[id]`), modifies fields inline or in a modal, and clicks "Save Changes".
- **Expected result:** The `goals` row is updated with the new values. All fields are editable: name, description, target metric, target date, color, status.
- **Must NOT:** Reset fields that weren't changed. Must NOT navigate away from the goal detail page.
- **UI state after:** User remains on `/goals/[id]`. The page reflects the updated values immediately.
- **Feedback to user:** Green toast: "Goal updated." Auto-dismisses after 3 seconds.

### Action: Change Goal Status (Complete or Archive)
- **Trigger:** User clicks a status control (dropdown or button group) on the goal detail page and selects "Completed" or "Archived".
- **Expected result:** The `goals.status` field is updated to `'completed'` or `'archived'`. The goal is immediately removed from the dashboard's active goals view.
- **Must NOT:** Delete the goal or its linked habits/milestones/logs. Must NOT require the user to navigate elsewhere to confirm.
- **UI state after:** User remains on `/goals/[id]`. The goal detail page remains accessible. A badge shows the new status. The dashboard, when visited, no longer shows this goal in the active section.
- **Feedback to user:** Green toast: "Goal marked as [completed/archived]." Auto-dismisses after 3 seconds.

### Action: Reactivate a Goal
- **Trigger:** User is on `/goals/[id]` for a completed or archived goal and changes status back to "Active".
- **Expected result:** `goals.status` is set back to `'active'`. Goal reappears on the dashboard.
- **Must NOT:** Reset any milestone completion states or habit logs.
- **UI state after:** User remains on `/goals/[id]`. Dashboard will show the goal again on next visit.
- **Feedback to user:** Green toast: "Goal reactivated." Auto-dismisses after 3 seconds.

### Action: Delete a Goal
- **Trigger:** User clicks the "Delete Goal" button on the goal detail page.
- **Expected result:** A confirmation modal appears. If the user confirms, the goal row is deleted from `goals`. All linked habits, milestones, habit_logs, and weekly_reviews are cascade-deleted by the database.
- **Must NOT:** Delete the goal without confirmation. Must NOT leave orphaned habits, milestones, or logs.
- **UI state after:** User is redirected to `/goals` (the goals list). The deleted goal no longer appears.
- **Feedback to user:** Confirmation modal text: "Delete '[Goal Name]'? This will permanently delete all linked habits, milestones, and logs. This cannot be undone." Two buttons: "Cancel" and "Delete". After confirmed deletion, red toast: "Goal deleted." Auto-dismisses after 3 seconds.

### Action: Add a Milestone
- **Trigger:** User types a milestone name in the milestone input on `/goals/[id]` and clicks "Add Milestone" (or presses Enter).
- **Expected result:** A new row is inserted into `milestones` with the given name, linked to this goal. The milestone appears at the bottom of the milestone list immediately.
- **Must NOT:** Add a milestone with an empty name. Must NOT navigate away from the page.
- **UI state after:** User remains on `/goals/[id]`. The new milestone appears in the list unchecked. The input field is cleared and re-focused for fast sequential entry.
- **Feedback to user:** Milestone slides into the list with a subtle fade-in animation. No toast (low-friction action).

### Action: Complete a Milestone
- **Trigger:** User clicks the checkbox next to a milestone on `/goals/[id]`.
- **Expected result:** `milestones.completed_at` is set to the current timestamp. The goal's progress bar on this page (and on the dashboard) updates to reflect the new completion percentage.
- **Must NOT:** Delete the milestone. Must NOT navigate away.
- **UI state after:** User remains on `/goals/[id]`. The milestone row shows a strikethrough or muted style. The progress bar updates immediately.
- **Feedback to user:** Checkbox animates to checked state. Progress bar updates with a smooth transition. No toast.

### Action: Uncomplete a Milestone
- **Trigger:** User clicks a completed milestone's checkbox to uncheck it.
- **Expected result:** `milestones.completed_at` is set back to NULL. The progress bar decreases accordingly.
- **Must NOT:** Delete the milestone.
- **UI state after:** User remains on `/goals/[id]`. Milestone returns to unchecked style. Progress bar updates.
- **Feedback to user:** Checkbox animates to unchecked. Progress bar updates with a smooth transition. No toast.

### Action: Delete a Milestone
- **Trigger:** User clicks a delete icon on a milestone row on `/goals/[id]`.
- **Expected result:** A brief inline confirmation appears (two-click pattern: icon changes to "Confirm delete?" with a confirm button). On confirm, the milestone row is deleted from `milestones`. Progress bar recalculates.
- **Must NOT:** Delete without any confirmation. Must NOT navigate away.
- **UI state after:** User remains on `/goals/[id]`. Milestone disappears from the list. Progress bar updates.
- **Feedback to user:** Milestone row fades out. No toast.

---

## Feature: Habit & Task Linking

### Action: Create a Habit
- **Trigger:** User types a habit name in the habit input on `/goals/[id]` and clicks "Add Habit" (or presses Enter).
- **Expected result:** A new row is inserted into `habits` with `active = 1`, linked to this goal. The habit appears in the goal's habit list on this page AND will appear in today's checklist at `/habits`.
- **Must NOT:** Add a habit with an empty name. Must NOT create the habit linked to any goal other than the current one. Must NOT navigate away.
- **UI state after:** User remains on `/goals/[id]`. The new habit appears in the habit list. Input is cleared and re-focused.
- **Feedback to user:** Habit slides into the list with a fade-in animation. No toast.

### Action: Deactivate a Habit
- **Trigger:** User clicks a toggle/switch on a habit row on `/goals/[id]` to set it inactive.
- **Expected result:** `habits.active` is set to `0`. The habit immediately disappears from `/habits` (today's checklist). Historical logs are preserved.
- **Must NOT:** Delete the habit or its logs. Must NOT require a confirmation (this is reversible).
- **UI state after:** User remains on `/goals/[id]`. The habit row shows a muted/inactive style with a label like "Inactive". The toggle shows the off state.
- **Feedback to user:** Toggle animates to off state. No toast.

### Action: Reactivate a Habit
- **Trigger:** User clicks the toggle on an inactive habit row to turn it back on.
- **Expected result:** `habits.active` is set to `1`. The habit reappears in `/habits` for today's checklist.
- **Must NOT:** Create duplicate habit rows or logs.
- **UI state after:** User remains on `/goals/[id]`. Habit row returns to active style.
- **Feedback to user:** Toggle animates to on state. No toast.

### Action: Delete a Habit
- **Trigger:** User clicks a delete icon on a habit row on `/goals/[id]`.
- **Expected result:** A confirmation modal appears. On confirm, the habit row is deleted from `habits`. All linked `habit_logs` are cascade-deleted.
- **Must NOT:** Delete without confirmation. Must NOT preserve dangling habit_logs after deletion.
- **UI state after:** User remains on `/goals/[id]`. Habit disappears from the list.
- **Feedback to user:** Confirmation modal: "Delete '[Habit Name]'? All completion history will be permanently deleted." Two buttons: "Cancel" and "Delete". After confirmed deletion: habit row fades out. No toast.

---

## Feature: The Dashboard

### Action: View Dashboard
- **Trigger:** User navigates to `/` (app loads or user clicks "Dashboard" in nav).
- **Expected result:** All goals with `status = 'active'` are fetched and displayed as cards. Each card shows: goal name, target metric, target date, progress bar (milestone %), current streak, 30-day consistency %, and mini 30-day heatmap. The global 90-day heatmap renders below the cards.
- **Must NOT:** Show goals with `status = 'completed'` or `'archived'`. Must NOT show an empty white screen while loading.
- **UI state after:** Dashboard is visible with all active goal cards.
- **Feedback to user:** A skeleton loading state (pulsing placeholder cards) shows while data fetches. Replaced by real data on load.

### Action: Click a Goal Card
- **Trigger:** User clicks anywhere on a goal card on the dashboard.
- **Expected result:** User is navigated to `/goals/[id]` for the clicked goal.
- **Must NOT:** Open a modal. Must NOT require clicking a specific "View" button — the entire card is the click target.
- **UI state after:** User is on `/goals/[id]`.
- **Feedback to user:** Standard page navigation transition.

---

## Feature: Today's Habit Checklist

### Action: Check a Habit (Mark Complete)
- **Trigger:** User clicks the checkbox on a habit row on `/habits`.
- **Expected result:** A row is inserted into `habit_logs` for this `habit_id` and today's date (`YYYY-MM-DD` in local timezone). The checkbox updates to checked state immediately (optimistic UI — update the UI before the API call completes). If the API call fails, the checkbox reverts to unchecked and shows an error toast.
- **Must NOT:** Insert duplicate logs (the DB UNIQUE constraint prevents this, but the UI must not show a double-check state). Must NOT navigate away. Must NOT require a page reload.
- **UI state after:** User remains on `/habits`. The habit row stays in place (does not move to a completed section). The checkbox is checked.
- **Feedback to user:** Checkbox animates to checked. If this was the last unchecked habit in a goal's group, a subtle "All done! ✓" label appears next to the goal group header. No toast for individual checks.

### Action: Uncheck a Habit (Remove Completion)
- **Trigger:** User clicks a checked checkbox on `/habits`.
- **Expected result:** The matching `habit_logs` row for this `habit_id` and today's date is deleted. The checkbox updates to unchecked immediately (optimistic UI). If API fails, reverts to checked and shows error toast.
- **Must NOT:** Set `completed = 0` — the row must be deleted. Must NOT navigate away. Must NOT affect logs from any other date.
- **UI state after:** User remains on `/habits`. Checkbox is unchecked. The "All done!" label on the goal group header disappears if it was showing.
- **Feedback to user:** Checkbox animates to unchecked. No toast.

### Action: View Habits Page
- **Trigger:** User navigates to `/habits`.
- **Expected result:** All habits with `active = 1` are fetched and displayed, grouped by their linked goal (goal name as a group header). For each habit, its checked state reflects whether a `habit_log` exists for today's date in the user's local timezone.
- **Must NOT:** Show deactivated habits. Must NOT show habits belonging to archived or completed goals. Must NOT show logs from yesterday or any other date as checked.
- **UI state after:** Habit checklist is visible, correctly reflecting today's completion state.
- **Feedback to user:** Skeleton loading state while fetching. If there are no active habits, show empty state: "No habits yet. Add habits to your goals to start tracking."

---

## Feature: Weekly Review Screen

### Action: View Weekly Review
- **Trigger:** User navigates to `/review`.
- **Expected result:** The current week (Monday–Sunday, local timezone) is displayed as the active week. One text area is shown per active goal, labeled with the goal name. If a `weekly_reviews` row exists for this goal and this `week_start`, its note is pre-filled in the text area. Otherwise the text area is empty.
- **Must NOT:** Show goals that are archived or completed. Must NOT show previous weeks' notes in the current week's text areas.
- **UI state after:** Review screen shows all active goals with their text areas, labeled with the current week range (e.g., "Week of Feb 24 – Mar 2").
- **Feedback to user:** Skeleton loading while fetching. If no active goals exist, show: "No active goals to review. Create a goal to get started."

### Action: Save Weekly Review
- **Trigger:** User clicks "Save Review" on `/review`.
- **Expected result:** For each active goal, the app upserts a `weekly_reviews` row: if one exists for `(goal_id, week_start)`, it updates `note` and `updated_at`; if not, it inserts a new row. Empty text areas result in a row with `note = NULL` (or an empty string — treated the same). All goals' notes are saved in a single action.
- **Must NOT:** Save notes to the wrong `week_start` date. Must NOT navigate away from `/review`. Must NOT clear the text areas after saving (user should be able to review what they wrote).
- **UI state after:** User remains on `/review`. Text areas retain their content.
- **Feedback to user:** Green toast: "Review saved for week of [Monday date]." Auto-dismisses after 3 seconds. The "Save Review" button shows a brief loading state during the save.

---

## Cross-Feature: Navigation

### Action: Navigate via Sidebar/Nav
- **Trigger:** User clicks any nav link (Dashboard, Goals, Habits, Review).
- **Expected result:** User is taken to the correct route. The active nav item is visually highlighted.
- **Must NOT:** Lose unsaved form data without warning. (Exception: the habit checklist has no "unsaved" state — every check is auto-saved. The weekly review has a "Save" button, so navigating away before saving is the user's responsibility in v1 — no unsaved-changes warning needed for v1.)
- **UI state after:** The clicked route is rendered. The corresponding nav item is active.
- **Feedback to user:** Standard page transition.
