# EventSync AI

## Current State
New project. No existing code. Starting from scratch.

## Requested Changes (Diff)

### Add
- Internet Identity authentication (platform-native; replaces Google/JWT)
- Event management: create, edit, delete events with name, date, time, location, event type
- Dashboard with upcoming events list and calendar-style view
- Smart reminder system: status-based reminders (24h before, 2h before, during, after) stored per event
- Media management: upload images per event, multi-select, highlight toggle, reorder
- AI Caption Generator: select platform (Instagram/LinkedIn/Facebook) + tone (Professional/Fun/Emotional/Formal), generate caption + hashtags + emoji formatting using deterministic AI logic (OpenAI not available on platform; use smart template-based generation)
- Smart AI suggestions: recommend best platform by event type, best time to post, highlight top media
- Social sharing via Web Share API with formatted post preview
- Dashboard panels: upcoming events, draft captions, AI recommendations, engagement placeholder analytics
- Pre-seeded sample events for demo
- Landing page with product feature showcase and demo section
- Dark/light mode toggle
- Glassmorphism card UI, mobile-first responsive design, smooth animations

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan

**Backend (Motoko)**
1. User profiles: store display name, preferences, last login
2. Events: create/read/update/delete with fields: id, owner, name, dateTime, location, eventType (Birthday/Wedding/Conference/Concert/Sports/Other), status (upcoming/ongoing/past)
3. Reminders: per-event reminder records with type and acknowledged flag
4. Media: store media metadata per event (blob references, highlight flag, order index, caption draft)
5. Captions: store generated/draft captions linked to events and media selection
6. AI suggestion logic: rule-based platform + time recommendations by event type

**Frontend (React + Tailwind)**
1. Landing page: hero section, feature cards, demo section with animated preview, CTA
2. Auth: Internet Identity login gate
3. Dashboard: stats row, upcoming events feed, AI recommendations panel, draft captions panel
4. Events page: event cards, create/edit modal with full fields, calendar-style list grouped by date
5. Event detail page: media grid, multi-select, highlight toggle, reorder drag, reminder status timeline
6. Caption Generator: platform + tone selector, AI generation with loading state, editable result, hashtags + emoji, share button
7. Social share modal: formatted preview, Web Share API + copy-to-clipboard fallback
8. Dark/light mode toggle persisted to localStorage
9. Pre-seeded demo events on first login

## UX Notes
- Mobile-first layout: single-column stacked cards, bottom nav bar for mobile
- Glassmorphism: frosted glass cards with backdrop-blur and semi-transparent backgrounds
- Animations: page transitions, card hover lifts, caption generation typing effect
- Color palette: deep indigo/violet primary, soft purple accents, dark mode default
- Typography: clean sans-serif, large event titles, subtle metadata
- Empty states: illustrated prompts to create first event or upload media
- AI suggestions shown inline as subtle chip badges on event cards
