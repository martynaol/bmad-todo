---
stepsCompleted:
  [
    "step-01-init",
    "step-02-discovery",
    "step-03-core-experience",
    "step-04-emotional-response",
  ]
inputDocuments: ["_bmad-output/planning-artifacts/prd.md", "project-context.md"]
---

# UX Design Specification bmad-todo

**Author:** martynaol
**Date:** 2026-04-08

---

## Executive Summary

### Project Vision

bmad-todo is a deliberately minimal full-stack todo application for individual users who want to manage personal tasks without friction. The product philosophy is _simplicity as a feature_ — no accounts, no priorities, no deadlines. Users should open the app, see their tasks, act on them, and move on. The interface must be completely self-evident, requiring zero onboarding.

### Target Users

Individuals managing personal tasks who value clarity over feature density. They may range from tech-savvy to casual users, but all share a need for a tool that _stays out of the way_. The app should work seamlessly on both desktop and mobile devices, adapting naturally to whichever screen the user reaches for.

### Key Design Challenges

1. **The "completed burial" problem** — As completed todos accumulate, active tasks risk being visually overwhelmed. The design must maintain a clear hierarchy where active todos always feel prominent and actionable, regardless of how many items are marked done.
2. **Empty state as first impression** — The zero-state is the user's first encounter with the app. It must feel inviting and warm — not hollow — guiding the user to create their first task naturally.
3. **Error states without alarm** — Network failures and database issues must be communicated clearly but calmly, matching the app's serene aesthetic rather than introducing anxiety.

### Design Opportunities

1. **Typography-driven identity** — In a minimal app, type _is_ the design. A modern, humanist sans-serif (e.g., Plus Jakarta Sans or Inter) paired with generous sizing and spacing can carry the entire visual personality.
2. **The beige-green-dark palette as emotional design** — Light beige warmth, soft sage green for completion/success states, and a grounding dark accent for primary text and key interactions. This palette communicates calm confidence and feels like a personal, trusted space.
3. **Micro-interactions as polish** — Subtle check animations, gentle fade-outs on delete, smooth input focus transitions. These small moments transform a simple tool into something that _feels_ premium.

## Core User Experience

### Defining Experience

The core loop is **think → type → forget about it**. The app greets you with a calm, centered **"WHAT TO DO?"** title that serves as both brand identity and a gentle nudge. The input field below whispers _"Write before you forget"_ — and that's all the onboarding anyone needs.

The title persists whether the list is empty or full — it's the app's identity, not a conditional state. When items exist, they flow naturally between the title and the input, newest first.

### Page Layout Structure

**Empty State:**

- Centered vertically: large, aesthetic **"WHAT TO DO?"** title — bright, calm, prominent
- Bottom of page: text input with placeholder _"Write before you forget"_
- The overall feel is spacious, inviting, and unhurried

**Active State (1+ items):**

- Top: **"WHAT TO DO?"** title — same styling, same presence, always visible
- Below title: text input field
- Below input: todo list — newest items appear at the top
- Completed items sink to the bottom of the list automatically
- When 1+ completed items exist: a red trash icon button appears with tooltip _"Remove completed items"_

### Input Validation

- **Minimum:** 2 characters
- **Maximum:** 100 characters
- Empty or whitespace-only submissions are silently rejected (input not accepted)
- Below 2 characters: gentle error — _"Almost there — just need a couple more characters"_
- Above 100 characters: gentle error — _"That's quite a mouthful — try keeping it under 100 characters"_
- Error messages displayed inline, calm styling consistent with the app's warm palette

### Item Display

- Default text field width: ~30 characters
- **No truncation** — text wraps naturally for longer entries
- Each item is a full, readable block — no ellipsis, no hidden content

### Effortless Interactions

| Action                   | Mobile                                   | Desktop                                                     |
| ------------------------ | ---------------------------------------- | ----------------------------------------------------------- |
| **Add todo**             | Type in input field, tap submit          | Type in input field, press Enter                            |
| **Complete todo**        | Swipe right on item                      | Hover reveals checkbox icon (right side), click to complete |
| **Delete todo**          | Swipe left on item                       | Hover reveals trash icon (left side), click to delete       |
| **Reorder todos**        | Touch-drag and drop (active items only)  | Mouse-drag and drop with grab cursor (active items only)    |
| **Remove all completed** | Tap red trash icon (confirmation prompt) | Click red trash icon (confirmation prompt)                  |

### Drag-and-Drop Behavior

- **Active items only** — completed items are not draggable; they rest at the bottom
- Cursor changes to **grab/hold** on hover over draggable items
- Classic drag-and-drop: pick up, move, drop at new position
- **Optimistic UI** — reorder reflects instantly; API save is debounced on drop
- Stores user-defined `sort_order` in the data model
- **Scope note:** If implementation friction arises, drag-and-drop is deferrable to v1.1 — the core experience works without it

### Bulk Delete Completed

- Red trash icon visible only when 1+ completed items exist
- Tooltip: _"Remove completed items"_
- **Permanent deletion** from database — not just a UI hide
- Lightweight **confirmation prompt** before execution (e.g., _"Delete 3 completed items?"_)
- Inline expand or bottom sheet on mobile — no heavy modals

### Critical Success Moments

1. **First task added** — The list goes from empty to one item; the user feels _"this is my space now."_ The item slides in smoothly.
2. **Swipe to complete** — The satisfying gesture of swiping right, watching the task gently drift to the completed section at the bottom.
3. **Drag to prioritize** — Grabbing a task and placing it exactly where you want it. Your list, your order.
4. **Clean sweep** — Confirming the bulk delete of completed items — a small moment of closure and clarity.

### Experience Principles

1. **Always welcoming** — The "WHAT TO DO?" title and calm palette greet you the same way every time, zero tasks or fifty.
2. **Gesture-first, button-second** — Swipe and drag are primary on mobile; hover-reveal icons serve desktop seamlessly.
3. **No hidden content** — Text wraps, never truncates. You wrote it, you see all of it.
4. **Completed = resolved, not deleted** — Done items move down, stay visible, and can be bulk-cleared when you're ready.
5. **Gentle voice** — Error messages, confirmations, and empty states all speak in the same calm, conversational tone.

### Platform Strategy

- **Web app (SPA)** — responsive across desktop and mobile
- **Touch gestures** (swipe left/right) for mobile; **hover-reveal icons** for desktop
- **Drag and drop** works on both touch and mouse input
- No offline mode in v1 — requires network connection

## Desired Emotional Response

### Primary Emotional Goals

1. **Gently productive** — Users should feel they're making progress without pressure. No streaks, no metrics, no guilt. Just the quiet satisfaction of writing a task and crossing it off. The app whispers _"you're doing great"_ through its design, never shouts it.

2. **Trusted** — The app should feel like a reliable tool that simply _works_. Tasks persist, actions are instant, nothing is lost. When users close the tab and come back tomorrow, everything is exactly where they left it. Trust is built through consistency and zero surprises.

### Emotional Journey Mapping

| Stage                         | Desired Feeling         | How We Achieve It                                                      |
| ----------------------------- | ----------------------- | ---------------------------------------------------------------------- |
| **First visit (empty state)** | Welcomed, curious       | Warm "WHAT TO DO?" title, inviting placeholder, spacious layout        |
| **Adding first task**         | Ownership, agency       | Smooth animation, instant appearance — _"this is my space now"_        |
| **Managing tasks**            | In control, organized   | Drag-and-drop reorder, clear active/completed separation               |
| **Completing a task**         | Quiet satisfaction      | Gentle swipe-right gesture, item gracefully moves to completed section |
| **Clearing completed**        | Closure, freshness      | Bulk delete with confirmation, list feels clean and renewed            |
| **Returning next day**        | Confidence, familiarity | Same warm greeting, list exactly as they left it, no surprises         |
| **Error occurs**              | Informed, not anxious   | Calm messaging in conversational tone, no aggressive alerts            |

### Micro-Emotions

**Emotions we cultivate:**

- **Confidence** — Every action has clear, immediate feedback. No "did it save?" uncertainty.
- **Calm** — The beige-green palette, generous whitespace, and gentle typography create a low-stress environment.
- **Accomplishment** — Completing and clearing tasks delivers small, genuine moments of satisfaction.
- **Autonomy** — Drag-and-drop ordering means _your priorities, your way_.

**Emotions we actively avoid:**

- **Guilt** — No reminders about overdue tasks, no "you haven't opened the app in 3 days." This is a tool, not a nag.
- **Overwhelm** — Completed items auto-sink, keeping the active list focused. No visual clutter.
- **Anxiety** — Error states are calm, not alarming. No red banners screaming at you (the _only_ red is the deliberate trash icon for permanent deletion).
- **Distrust** — No ambiguous states. If something fails, we tell you clearly and honestly.

### Design Implications

| Emotional Goal    | UX Design Approach                                                      |
| ----------------- | ----------------------------------------------------------------------- |
| Gently productive | No gamification, no streaks, no metrics. Just clear task flow.          |
| Gently productive | Micro-animations on complete/add feel rewarding but not flashy          |
| Gently productive | Input placeholder _"Write before you forget"_ — helpful, not demanding  |
| Trusted           | Optimistic UI with background persistence — feels instant               |
| Trusted           | Confirmation prompt on destructive bulk delete — prevents accidents     |
| Trusted           | Consistent layout: "WHAT TO DO?" title is always there, always the same |
| Avoid guilt       | No task age indicators, no "created X days ago" shaming                 |
| Avoid anxiety     | Error messages use warm, conversational language matching the palette   |

### Emotional Design Principles

1. **Reward without gamifying** — The reward is the satisfaction of a clean list, not points or badges.
2. **Communicate, don't alarm** — Every system message (errors, confirmations, validations) uses the same calm voice as the rest of the app.
3. **Respect the user's pace** — No urgency cues, no time pressure, no social comparison. Your tasks, your timeline.
4. **Build trust through predictability** — Same layout every visit. Same behavior every interaction. Reliability _is_ the feature.
