<!--
=============================================================================
INSTRUCTION FOR CLAUDE CODE — DO NOT DELETE THIS BLOCK
=============================================================================

THIS IS FILE 1 OF 6 IN THE BLUEPRINT SYSTEM. Complete this file first.

Your job is to populate this file by asking the user targeted questions about
their project. This file defines WHAT the project is. Do not write any code
until all 6 blueprint files are completed.

PROCESS:
1. Ask the user to describe their problem in plain language — what pain
   they're solving, who it's for, and why existing solutions don't work.
2. Ask about technical preferences: what platform (web, desktop, mobile),
   what tech stack they know or want, any constraints (must work offline,
   must be free, etc.). However, if the user is not tech savvy, you can
   suggest a tech stack that you think would be appropriate for the project.
3. Ask about the core features — start with "what are the 3 most important
   things this app must do?" then expand from there.
4. Ask about the data model — what things need to be stored, and how do
   they relate to each other?
5. Populate each section below with their answers. Use specific, concrete
   language. Avoid vague descriptions.
6. Read the completed file back to the user and ask for confirmation before
   moving to BEHAVIORS.md.

IMPORTANT RULES:
- Write in declarative language: "The app does X" not "The app should do X"
- Include anti-requirements: what this app is NOT (prevents scope creep)
- Include an architecture diagram using ASCII art if the project has
  multiple components (frontend, backend, database, APIs)
- Be specific about data relationships — define the schema early because
  every downstream file depends on this being right
- If the user mentions "maybe" or "nice to have" features, put them in the
  Future Enhancements section, not in Core Features

=============================================================================
-->

# Goal Tracking Dashboard

## What This Project Is

A personal, local-first web dashboard that visually connects daily habits to macro goals. Built for a single user, it provides a premium dark-mode-first interface where annual and quarterly goals (with target metrics and milestones) sit alongside daily habit checklists that are explicitly linked to those goals. The core value is a unified view that answers "are my daily actions actually moving my big goals forward?" — something that Notion and Apple Notes cannot answer without significant manual effort.

## The Problem It Solves

Big annual goals (e.g., "Launch a Business", "Get in Shape") get buried in daily to-do lists and never connect to the bigger picture. The user currently tracks goals in Notion and notes in Apple Notes, but both tools require constant manual updating, have no automated progress visualization, and do not link daily actions to long-term outcomes. The result: goals are written down once and forgotten. This app fixes that by making the link between daily habit completion and macro goal progress automatic and always visible.

## Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Framework | **Next.js 14 (App Router) + TypeScript** | Full-stack in one repo; API routes serve local data with zero external dependencies |
| Styling | **TailwindCSS** | Utility-first, fast to build premium dark-mode UI without a separate CSS architecture |
| Charts | **Recharts** | Composable React chart library; handles progress bars, heatmaps, and streak graphs |
| Database | **SQLite via `better-sqlite3`** | Zero-config, single file, fully local — no server, no Docker, no network |
| Runtime | **Node.js** | Required for Next.js server-side API routes that talk to SQLite |

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                      Browser (User)                     │
│   Dashboard │ Goals │ Habits │ Review                   │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP (localhost)
┌──────────────────────▼──────────────────────────────────┐
│              Next.js App (App Router)                   │
│                                                         │
│  /app/page.tsx          →  Dashboard view               │
│  /app/goals/page.tsx    →  Goal list & creation         │
│  /app/goals/[id]/       →  Single goal detail           │
│  /app/habits/page.tsx   →  Today's habit checklist      │
│  /app/review/page.tsx   →  Weekly review screen         │
│                                                         │
│  /app/api/goals/        →  CRUD for goals               │
│  /app/api/habits/       →  CRUD for habits              │
│  /app/api/habit-logs/   →  Log daily completions        │
│  /app/api/milestones/   →  CRUD for milestones          │
│  /app/api/weekly-reviews/ → Log weekly review notes     │
└──────────────────────┬──────────────────────────────────┘
                       │ better-sqlite3 (synchronous)
┌──────────────────────▼──────────────────────────────────┐
│              SQLite Database (data/app.db)              │
│   goals │ habits │ habit_logs │ milestones │            │
│   weekly_reviews                                        │
└─────────────────────────────────────────────────────────┘
```

## Core Features (In Priority Order)

### 1. Macro Goal Definition

The user creates top-level goals from the Goals page. Each goal has a name, an optional description, a target date, a target metric (free-text, e.g., "$10k MRR" or "185 lbs"), and a color for visual identification on the dashboard. Goals have a status: `active`, `completed`, or `archived`.

**User flow:** User navigates to /goals → clicks "New Goal" → fills out form (name required, all others optional) → clicks Save → goal appears in the list and on the dashboard.

**Goal progress** is calculated from milestone completion: `(completed milestones / total milestones) * 100`. If a goal has no milestones, progress displays as 0% with a prompt to add milestones. The target_metric is displayed as a reference label, not used for automated calculation.

**Data stored:** `goals` table.

### 2. Habit & Task Linking

The user creates habits under a specific goal. Each habit has a name and is linked to exactly one goal. Habits are `daily` frequency for v1. A habit can be deactivated (hidden from the daily checklist) without deleting its log history.

**User flow:** On the Goal detail page (/goals/[id]) → user clicks "Add Habit" → types habit name → clicks Save → habit appears in that goal's habit list AND in today's global habit checklist (/habits).

**Data stored:** `habits` table (definition), `habit_logs` table (daily completion records).

### 3. The Dashboard (Core Value)

The main view (/). Shows all active goals as cards. Each card displays:
- Goal name, target metric, target date
- Progress bar (milestone-based %)
- Streak count for linked habits (current streak in days)
- 30-day habit consistency % for linked habits (days with all habits completed / 30)
- A mini heatmap showing the last 30 days of combined habit completion for that goal

Below the goal cards, a full-width heatmap shows overall habit completion across ALL goals for the last 90 days.

**Data stored:** Reads from `goals`, `habits`, `habit_logs`, `milestones`.

### 4. Weekly Review Screen

A dedicated screen (/review) where the user logs a qualitative note for each active goal, once per week. The screen shows one text area per active goal, pre-labeled with the goal name. The current week's existing notes are pre-filled if they exist (so the user can edit them). Week boundaries are Monday–Sunday.

**User flow:** User navigates to /review → sees one text area per active goal with the week label (e.g., "Week of Feb 24") → types notes → clicks "Save Review" → all notes for this week are saved → a success toast confirms.

**Data stored:** `weekly_reviews` table.

### 5. Today's Habit Checklist

A focused view (/habits) showing only today's habits grouped by goal. Each habit has a checkbox. Checking it creates or updates a `habit_log` record for today. Unchecking removes the completion for today.

**User flow:** User opens /habits → sees habits grouped by goal → checks off completed habits → UI updates immediately (optimistic update) → data persists to SQLite.

**Data stored:** `habit_logs` table.

## Database Schema

```sql
-- Goals: the top-level macro targets
CREATE TABLE goals (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL,
  description TEXT,
  target_metric TEXT,           -- Free-text label, e.g. "$10k MRR"
  target_date DATE,             -- NULL means no hard deadline
  status      TEXT NOT NULL DEFAULT 'active', -- 'active' | 'completed' | 'archived'
  color       TEXT NOT NULL DEFAULT '#6366f1', -- hex color for visual differentiation
  display_order INTEGER NOT NULL DEFAULT 0,    -- user-defined ordering on dashboard
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Milestones: smaller steps under a goal; used to calculate goal progress %
CREATE TABLE milestones (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  goal_id      INTEGER NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  target_date  DATE,
  completed_at DATETIME,        -- NULL means not yet completed
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Habits: recurring daily actions, always linked to exactly one goal
CREATE TABLE habits (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  goal_id    INTEGER NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  active     INTEGER NOT NULL DEFAULT 1, -- 1 = active, 0 = deactivated (hidden from checklist)
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- HabitLogs: one record per habit per calendar day the user completes it
CREATE TABLE habit_logs (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  habit_id     INTEGER NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  date         DATE NOT NULL,    -- YYYY-MM-DD, the calendar day this log belongs to
  completed    INTEGER NOT NULL DEFAULT 1, -- always 1 when row exists; row deleted on uncheck
  completed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(habit_id, date)         -- one log per habit per day, enforced at DB level
);

-- WeeklyReviews: qualitative notes logged once per week per goal
CREATE TABLE weekly_reviews (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  goal_id      INTEGER NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  week_start   DATE NOT NULL,    -- always a Monday (YYYY-MM-DD)
  note         TEXT,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(goal_id, week_start)    -- one review entry per goal per week
);
```

## File Structure (Target)

```
goal-tracking-dashboard/
├── app/                              # Next.js App Router pages and API routes
│   ├── layout.tsx                    # Root layout: dark theme, fonts, sidebar nav
│   ├── page.tsx                      # Dashboard — main view
│   ├── goals/
│   │   ├── page.tsx                  # Goals list + create new goal
│   │   └── [id]/
│   │       └── page.tsx              # Single goal: milestones, linked habits, stats
│   ├── habits/
│   │   └── page.tsx                  # Today's habit checklist, grouped by goal
│   ├── review/
│   │   └── page.tsx                  # Weekly review screen
│   └── api/
│       ├── goals/
│       │   └── route.ts              # GET (list), POST (create)
│       ├── goals/[id]/
│       │   └── route.ts              # GET, PATCH (update), DELETE
│       ├── milestones/
│       │   └── route.ts              # POST (create)
│       ├── milestones/[id]/
│       │   └── route.ts              # PATCH, DELETE
│       ├── habits/
│       │   └── route.ts              # GET (today's list), POST (create)
│       ├── habits/[id]/
│       │   └── route.ts              # PATCH (toggle active), DELETE
│       ├── habit-logs/
│       │   └── route.ts              # POST (check), DELETE (uncheck), GET (range)
│       └── weekly-reviews/
│           └── route.ts              # GET (by week), POST/PUT (upsert note)
├── components/
│   ├── dashboard/
│   │   ├── GoalCard.tsx              # Goal card: name, progress bar, streak, mini heatmap
│   │   ├── MiniHeatmap.tsx           # 30-day heatmap per goal (Recharts)
│   │   ├── GlobalHeatmap.tsx         # 90-day overall heatmap (Recharts)
│   │   └── StatsRow.tsx              # Summary stats at top of dashboard
│   ├── goals/
│   │   ├── GoalForm.tsx              # Create/edit goal form
│   │   ├── MilestoneList.tsx         # List of milestones with completion toggles
│   │   └── HabitList.tsx             # Habits linked to a goal (on detail page)
│   ├── habits/
│   │   ├── HabitChecklist.tsx        # Today's grouped checklist
│   │   └── HabitRow.tsx              # Single habit row with checkbox
│   ├── review/
│   │   └── WeeklyReviewForm.tsx      # One textarea per active goal
│   └── ui/                           # Reusable primitives
│       ├── Button.tsx
│       ├── Modal.tsx
│       ├── Toast.tsx
│       ├── ProgressBar.tsx
│       └── Badge.tsx
├── lib/
│   ├── db.ts                         # SQLite connection singleton (better-sqlite3)
│   ├── seed.ts                       # Dev seed script for sample data
│   └── queries/
│       ├── goals.ts                  # Goal CRUD + progress calculations
│       ├── milestones.ts             # Milestone CRUD
│       ├── habits.ts                 # Habit CRUD
│       ├── habit-logs.ts             # Log creation, deletion, range queries
│       ├── streaks.ts                # Streak calculation logic (current, longest)
│       └── weekly-reviews.ts         # Review upsert and fetch
├── data/
│   └── app.db                        # SQLite database file — GITIGNORED
├── public/
├── tailwind.config.ts
├── next.config.ts
├── tsconfig.json
└── package.json
```

## Design Principles

1. **Local-first, zero-config.** All data lives in `data/app.db` on the user's machine. No accounts, no network calls, no environment variables required to run. `npm run dev` is all it takes.
2. **The dashboard is the product.** Every other screen exists to feed the dashboard. Design decisions that make the dashboard less clear or more cluttered are wrong, even if they add functionality elsewhere.
3. **Zero-friction habit logging.** Checking off a habit must feel instant — one click, optimistic UI update, no loading spinners in the critical path. Perceived performance is a feature.
4. **Dark mode is the only mode.** The UI is designed exclusively for dark mode. No light/dark toggle, no `prefers-color-scheme` switching. Consistency over flexibility for v1.
5. **Declarative data relationships.** Every view derives its state from the database. There is no client-side state that isn't reflected in SQLite within one request cycle.

## Important Implementation Notes

- **`better-sqlite3` is synchronous.** Use it directly in Next.js API route handlers — no `async/await` needed for DB calls. This keeps the code simple and avoids async edge cases.
- **SQLite WAL mode.** Enable WAL mode on DB initialization (`PRAGMA journal_mode=WAL`) for better read performance under concurrent requests from the dev server.
- **Streak calculation logic.** Current streak = the number of consecutive calendar days ending on today (or yesterday, if today has no logs yet) where ALL active habits linked to a goal were completed. A single missed active habit on a day breaks the streak.
- **`habit_logs` — delete on uncheck.** When a user unchecks a habit, DELETE the row from `habit_logs` rather than setting `completed = 0`. The UNIQUE constraint guarantees one row per habit per day.
- **Week boundaries.** Week start is always Monday. Calculate with: `week_start = today - (today.dayOfWeek - 1)` where Monday = 1.
- **Recharts must be client components.** Any component using Recharts needs the `"use client"` directive. Keep data-fetching in server components and pass data down as props.
- **Database initialization.** On first run, `lib/db.ts` checks if tables exist and runs the schema migration if not. No separate migration tool needed for v1.
- **`data/app.db` is gitignored.** The `data/` directory is excluded from version control. The schema is the source of truth, not the database file.

## What This App Is NOT

- It is NOT a multi-user or team app — there is no authentication, no user accounts, no sharing.
- It does NOT send notifications, emails, or push alerts of any kind.
- It does NOT integrate with external calendars, task managers, or any third-party API.
- It does NOT have a tagging or labeling system for goals or habits.
- It does NOT track time spent on tasks (no Pomodoro, no time logging).
- It does NOT calculate goal progress from the target metric — that is a free-text reference label only.

## Future Enhancements (Not for V1)

- Mobile app wrapper (Tauri or Capacitor)
- AI-powered weekly review summaries
- Pomodoro timer integration linked to habits
- CSV/JSON export of habit log history
- Goal templates for common goal types
