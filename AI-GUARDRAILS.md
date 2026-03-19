<!--
=============================================================================
INSTRUCTION FOR CLAUDE CODE — DO NOT DELETE THIS BLOCK
=============================================================================

THIS IS FILE 5 OF 6 IN THE BLUEPRINT SYSTEM. Complete files 1-4 first.
SKIP this file if the project does not use any AI/LLM features.

=============================================================================
-->

# AI Guardrails

> **This file is intentionally minimal for v1.**
> The Goal Tracking Dashboard has NO AI/LLM features in v1.
> All categorization, progress tracking, and review writing is done manually by the user.

---

## v1 Status: No AI Features

This application makes no calls to any AI/LLM API in v1. There is no:
- Automated categorization
- AI-generated suggestions
- Natural language processing
- External AI service dependency

The app is fully functional without any AI component.

---

## Future AI Feature: Weekly Review Summaries (Post-V1)

When this feature is eventually added, the following guardrails MUST be applied:

1. **AI is optional.** The review screen works fully without AI. The user can always write and save reviews manually.
2. **Input scope:** The AI summary prompt MUST only receive the current week's `weekly_reviews` notes for a given goal, and that goal's habit completion % for the current week. It MUST NOT receive notes from other weeks, other goals' data, or any personal identifiers.
3. **Output is a suggestion.** The AI-generated summary is shown as a draft the user can edit or discard. It is never auto-saved.
4. **Graceful degradation:** If the AI service is unavailable, the review screen shows and functions normally with no error. No blocking dialogs.
5. **No judgment.** The prompt MUST NOT instruct the AI to evaluate, judge, or motivate the user. It summarizes and reflects — it does not opine.
