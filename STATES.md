<!--
=============================================================================
INSTRUCTION FOR CLAUDE CODE — DO NOT DELETE THIS BLOCK
=============================================================================

THIS IS FILE 3 OF 6 IN THE BLUEPRINT SYSTEM. Complete CLAUDE.md and
BEHAVIORS.md first.

CONTEXT: Read CLAUDE.md to understand the data model and features.
Read BEHAVIORS.md to understand user-facing actions. This file is about
the INTERNAL rules that govern data flow, date boundaries, and transitions
between application states.

YOUR JOB: Define every state the app can be in, every transition between
states, and every data scoping rule. This prevents data leaking between
contexts (e.g., tomorrow's tasks appearing in today's view).

=============================================================================
-->

# States & Data Scoping Rules

> These rules are HARD CONSTRAINTS. They override any assumption or
> optimization. If a rule here conflicts with what seems logical in code,
> the rule wins.

---

## Date Scoping

### How "Today" and "This Week" Are Defined

- **Today:** The current calendar date in the user's local system timezone. Represented as a `YYYY-MM-DD` string. Spans from `00:00:00` to `23:59:59` local time.
- **This week:** The 7-day period beginning on the most recent Monday (inclusive) through the following Sunday (inclusive). `week_start` is always the Monday of the current week, formatted as `YYYY-MM-DD`.
- **Day rollover:** Automatic at local midnight. The app does not need to detect a running open-tab crossing midnight — the correct date is computed fresh from `new Date()` on every API call and every page load. There is no cached "current date" in memory.
- **Timezone source:** Always `Intl.DateTimeFormat().resolvedOptions().timeZone` from the browser (client-side) or the server's local timezone (server-side). For v1, the server and client are assumed to be the same machine (local dev), so they match. No UTC conversion is performed for date strings — dates are always stored and compared as local `YYYY-MM-DD` strings.

### Date Scoping Rules

1. A `habit_log` row belongs to exactly the `date` field stored on it. It MUST only be counted as "today's completion" when `habit_logs.date` equals today's local `YYYY-MM-DD`. A log from yesterday MUST NOT appear as checked in today's checklist.
2. When inserting a `habit_log` (checking a habit), the `date` field MUST be set to today's local `YYYY-MM-DD` at the moment of the API call — never derived from the client's last page load time.
3. Streak calculation reads backward from today's date. If no `habit_log` exists for today for a given habit, the streak calculation starts from yesterday and works backward. A habit is only considered "broken" for a day if the day is in the past AND no log exists for it.
4. A `weekly_review` row belongs to the `week_start` Monday it was created for. Notes from last week MUST NOT appear pre-filled in this week's text areas.
5. The 30-day habit consistency % on the dashboard is calculated over the 30 calendar days ending on today (inclusive). It counts days where ALL active habits for that goal have a `habit_log` entry, divided by 30.
6. The 90-day global heatmap counts, for each calendar day in the last 90 days, how many habits (across all goals, active only) were completed. Days with zero completions render as empty cells.

---

## Application States

### State: Empty (No Goals)

- **Definition:** The database has no rows in the `goals` table, or all goals are archived/completed. The user has not set up the app yet.
- **Entry trigger:** Fresh install (empty DB), or user has archived/completed all goals.
- **Exit trigger:** User creates at least one goal with `status = 'active'`.
- **Data accessible:** The Goal creation form on `/goals`. Nav is visible.
- **Data NOT accessible:** Dashboard shows an empty state prompt ("No active goals. Create your first goal to get started."). Habit checklist shows empty state. Weekly review shows empty state.

### State: Active (Goals Exist)

- **Definition:** At least one goal with `status = 'active'` exists. This is the normal operating state.
- **Entry trigger:** First active goal is created.
- **Exit trigger:** All goals are moved to `completed` or `archived`, returning to the Empty state.
- **Data accessible:** Dashboard renders all active goal cards with real data. Habit checklist renders all habits linked to active goals where `habits.active = 1`. Weekly review shows text areas for all active goals.
- **Data NOT accessible:** Goals with `status = 'completed'` or `'archived'` do not appear on the dashboard or habit checklist. Habits with `active = 0` do not appear on the habit checklist.

### State: Goal Detail View

- **Definition:** User is viewing `/goals/[id]` for a specific goal.
- **Entry trigger:** User clicks a goal card on the dashboard, or navigates from `/goals`.
- **Exit trigger:** User navigates away via the sidebar nav or browser back.
- **Data accessible:** The specific goal's fields, its milestones (all, regardless of completion), its habits (all, including inactive — shown with a distinct inactive style so the user can manage them). Progress bar showing milestone completion %. Streak and 30-day consistency stats for this goal's habits.
- **Data NOT accessible:** Other goals' data. Habit log history is not shown here (streaks and % are computed, not raw log data).

### State: Today's Habit Checklist

- **Definition:** User is viewing `/habits`. The visible checked/unchecked state represents only today's completions.
- **Entry trigger:** User navigates to `/habits`.
- **Exit trigger:** User navigates away.
- **Data accessible:** All habits where `habits.active = 1` AND the linked goal has `status = 'active'`. For each habit, the checked state = whether a `habit_log` row exists for `(habit_id, today's date)`.
- **Data NOT accessible:** Logs from any date other than today. Deactivated habits. Habits linked to completed/archived goals.
- **Critical rule:** The checked state MUST be computed from the database on every page load — it MUST NOT be cached from a previous visit. If the user opens the app on a new day, yesterday's checked habits appear unchecked.

### State: Weekly Review

- **Definition:** User is viewing `/review`. The screen shows the current week's notes only.
- **Entry trigger:** User navigates to `/review`.
- **Exit trigger:** User navigates away (with or without saving — no unsaved-changes warning in v1).
- **Data accessible:** All goals with `status = 'active'`. For each, the `weekly_reviews` row where `week_start` equals this week's Monday (if it exists). The current week label (e.g., "Week of Feb 24 – Mar 2").
- **Data NOT accessible:** Previous weeks' reviews. Completed or archived goals' review history. There is no navigation to past weeks in v1.

---

## State Transitions

```
[Empty State]
    │
    │ user creates first active goal
    ▼
[Active State]  ◄────────────────────────────────────────────────┐
    │                                                            │
    ├──── user clicks "Dashboard" nav ──────────────────────────►  /  (Dashboard)
    │                                                            │
    ├──── user clicks "Goals" nav ──────────────────────────────►  /goals (Goal List)
    │         │                                                  │
    │         └── user clicks a goal ──────────────────────────►  /goals/[id] (Goal Detail)
    │                   │                                        │
    │                   └── user clicks "Dashboard" card ───────┘
    │
    ├──── user clicks "Habits" nav ─────────────────────────────►  /habits (Today's Checklist)
    │
    ├──── user clicks "Review" nav ─────────────────────────────►  /review (Weekly Review)
    │
    └──── all goals archived/completed ─────────────────────────►  [Empty State]
```

### Transition Rules

1. **Dashboard → Goal Detail:** Clicking a goal card navigates to `/goals/[id]`. The goal detail page fetches fresh data for that goal — it does not rely on data passed from the dashboard card.
2. **Goal created → Goal Detail:** After a successful goal creation POST, the API returns the new goal's `id`. The client redirects to `/goals/[id]`. No intermediate loading screen.
3. **Goal deleted → Goal List:** After confirmed deletion, the client redirects to `/goals`. The deleted goal's `id` must never be accessed again — navigating to its old URL shows a 404-style "Goal not found" message.
4. **Any nav action:** Navigating via the sidebar always performs a full data fetch for the destination page. There is no cross-page state carried in memory between routes (Next.js App Router server components handle this naturally).
5. **Habit checked → same page:** Checking or unchecking a habit does not trigger navigation. The `/habits` page does not reload — only the affected habit row re-renders via optimistic UI.

---

## Data Visibility Rules by Goal Status

| Goal Status | Dashboard | Habit Checklist | Goal Detail | Weekly Review |
|-------------|-----------|-----------------|-------------|---------------|
| `active`    | ✅ Visible | ✅ Habits visible | ✅ Accessible | ✅ Text area shown |
| `completed` | ❌ Hidden | ❌ Habits hidden | ✅ Accessible via /goals/[id] | ❌ Not shown |
| `archived`  | ❌ Hidden | ❌ Habits hidden | ✅ Accessible via /goals/[id] | ❌ Not shown |

---

## Data Scoping Rules by Entity

| Entity | Scoped by | Visible when |
|--------|-----------|--------------|
| `goals` | `status` field | Only `active` goals shown in dashboard, checklist, review |
| `milestones` | `goal_id` | Shown on `/goals/[id]` for that goal only |
| `habits` | `goal_id` + `active` flag | Checklist shows only `active = 1` habits of `active` goals |
| `habit_logs` | `date` field (local `YYYY-MM-DD`) | Checklist uses only today's logs for checked state |
| `weekly_reviews` | `week_start` (Monday) | Review screen uses only the current week's Monday |

---

## Configuration Reactivity

This app has no user-configurable settings panel in v1. The following built-in state changes take effect immediately:

- **Habit deactivated (`active = 0`):** Takes effect on the next page load or navigation to `/habits`. The optimistic UI on `/goals/[id]` updates the toggle immediately. No restart needed.
- **Habit reactivated (`active = 1`):** Same as above — visible on `/habits` on next load.
- **Goal status change (active → completed/archived):** The goal disappears from the dashboard and habit checklist on the next data fetch. If the user is currently on `/habits`, the habits from that goal remain visible until the page is refreshed or navigated away from and back.
- **Goal deleted:** Takes effect immediately after the DELETE API call completes. The redirect to `/goals` serves as the UI update.
- **Milestone completed/uncompleted:** The progress bar recalculates and re-renders immediately on `/goals/[id]` via an optimistic UI update, confirmed by the API response.
