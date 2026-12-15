# DayFlow

**DayFlow** is a personal productivity web app. It brings together a calendar, a daily habit tracker, a personalised news feed and an **adaptive recommendation engine** that learns from what you do. Everything runs in the browser. There is no backend, no account and no API key. All data is kept in `localStorage`.

---

## 1. Project overview

DayFlow aims to be a small but complete SaaS-style product, with clean architecture and real data persistence. The adaptive logic is transparent: you can see every parameter, why each recommendation was made, and reset it all.

| Area | What it does |
| --- | --- |
| **Dashboard** | Greeting by time of day, current date, today's events, today's habits with completion %, weekly productivity chart, adaptive recommendations, personalised headlines |
| **Calendar** | Month and week views, previous/next/today navigation, today highlighted, create/edit/delete events, colour-coded categories |
| **Habits** | Create/edit/delete habits, check off today (or fix any of the last 7 days), streaks, weekly goals, progress indicators, 7-day statistics |
| **News** | News cards, category filters, search, bookmarks, read/unread status, "For you" vs "Latest" sorting |
| **Personalization Settings** | Live adaptation weights, learned topic affinities and habit priorities, behavioural statistics, interaction log, preferences, **Reset Adaptation** |

## 2. Features

- **Calendar**
  - Monthly grid, with chips on desktop and coloured dots on phones.
  - Weekly time grid. Overlapping events are laid out side by side.
  - Agenda panel for the selected day.
  - Add events with the "New event" button, by double-clicking a day, or by clicking a time slot in week view.
  - Validation: a title is required, the date must be valid, and the end time must be after the start time.
  - Six categories with distinct colours: work, personal, health, social, learning and other.
- **Habits**
  - Custom name, description, icon and colour.
  - A weekly target from 1 to 7 days.
  - Current streak, best streak, weekly goal progress and a 7-day history strip that you can click to edit.
  - Daily completion ring and a 7-day completion chart.
- **News**
  - Mock feed of 22 fictional articles across 7 categories.
  - Search by title, summary, source or author.
  - Category chips, plus Saved and Unread filters.
  - Article reader dialog. Opening an article marks it as read.
- **Adaptive recommendations**, each with a **"Why this?"** panel that shows the explanation, the contributing factors and the final score. You can accept (which runs the action) or dismiss each one.
- **Responsive layout**
  - Desktop: full sidebar.
  - Tablet: icon-only sidebar.
  - Phone: top bar and bottom tab bar. Dialogs open as bottom sheets.
- **Accessibility**
  - Semantic dialogs with focus handling and Escape to close.
  - ARIA labels on icon buttons, `aria-pressed` and `aria-checked` on toggles.
  - Charts include a screen-reader table.
- Meaningful **empty states** everywhere: no events, no habits, no saved articles, no recommendations, no interactions.
- **Demo data** is seeded on first launch, relative to the current date, so the app always looks lived-in.

## 3. Technology stack

| Concern | Choice |
| --- | --- |
| UI | React 19 + TypeScript (strict) |
| Build | Vite 6 |
| Styling | Tailwind CSS 4 (with `@theme` design tokens) and the locally bundled Inter font (`@fontsource-variable/inter`) |
| Routing | React Router 7 |
| State | Zustand 5 |
| Icons | Lucide React |
| Dates | date-fns 4 |
| Charts | Recharts 2 |
| Persistence | `localStorage` |
| Tests | Vitest 3, React Testing Library, jsdom |

## 4. Architecture

```
src/
  app/              App shell and route table
  components/
    common/         Design-system primitives (Button, Card, Modal, Field, Progress, …)
    layout/         AppLayout, Sidebar, mobile header and tab bar
    charts/         SimpleBarChart (single-series Recharts wrapper and sr-only table)
  features/         One folder per page: UI only, no business rules
    dashboard/  calendar/  habits/  news/  personalization/  recommendations/
  services/         Pure, framework-free business logic (fully unit-tested)
    adaptive/       config, learning (weight updates), engine (recommendations),
                    missedHabits, analytics (behavioural stats)
    calendar/       validation, create/update, month/week grids, overlap layout
    habits/         toggling, streaks, rolling rates, weekly progress
    news/           NewsProvider interface, MockNewsProvider, filtering, ranking
    storage/        safe localStorage wrapper and runtime parsers/validators
  store/            Zustand stores: a thin layer that calls services and persists
  hooks/            useToday/useNow, useRecommendations, useSortedNews, useAppBootstrap
  data/             Demo seed data and mock news (clearly marked as fictional)
  types/            Domain types
  utils/            date keys, ids, clamp/round, class names
  test/             Test setup, factories, renderApp helper
```

Key decisions:

- **Business logic lives in `services/` as pure functions.** For example, `applyInteraction(state, event)` is a reducer, and `generateRecommendations(context)` is a pure function of habits, articles and adaptive state. Neither knows about React or storage, which keeps them deterministic and easy to test.
- **Stores are thin.** Each Zustand store holds one domain's state and delegates to services. Cross-domain effects are explicit. Toggling a habit calls `useAdaptiveStore.getState().track(...)`, and so does reading an article. No components orchestrate this.
- **Day-level data uses local `yyyy-MM-dd` keys.** This avoids time-zone bugs in streaks and calendars.
- **The news source is behind an interface** (`NewsProvider`). The UI depends only on that interface, so a real API can replace the mock without UI changes.
- **Components stay small.** Each page composes focused widgets. Style maps (categories, habit colours, news covers) are static objects, so Tailwind can detect the classes.

## 5. Installation

Requirements: Node.js 20 or later, and npm.

```bash
npm install
```

## 6. Running the application

```bash
npm run dev        # development server at http://localhost:5173
npm run build      # type-check and production build to dist/
npm run preview    # serve the production build
npm run typecheck  # TypeScript only
```

## 7. Running tests

```bash
npm test           # run once
npm run test:watch # watch mode
```

There are 77 tests in 12 files:

| Suite | Covers |
| --- | --- |
| `services/habits/habitService.test.ts` | completion toggling, daily/weekly progress, rolling rate, **streak calculation** (today done or not, broken streaks, month boundaries, longest streak) |
| `services/calendar/calendarService.test.ts` | **event creation and editing**, validation, sorting, month grid, overlap layout |
| `services/adaptive/learning.test.ts` | **adaptive weight updates** for every interaction, bounds, immutability, ignored detection, **adaptation reset** |
| `services/adaptive/engine.test.ts` | **recommendation generation**, explanations, ranking, diversity, use of updated weights, dismiss/ignore effects |
| `services/adaptive/missedHabits.test.ts` | miss detection, rest-day tolerance, evaluation window |
| `services/storage/storage.test.ts` | **localStorage** round-trip, missing/corrupt/invalid data, quota errors, parsers |
| `store/stores.test.ts` | **persistence across reloads** for events, habits, news, preferences and adaptive state; reset keeps user data; misses applied once per day |
| `features/*/…Page.test.tsx` | UI flows with React Testing Library: complete a habit and see the streak grow, create/edit/delete a habit, create/edit an event, validation errors, view switching, news filters/search/bookmarks/read tracking, accepting/dismissing recommendations, "Why this?", Reset Adaptation |

## 8. Data storage

Every key is namespaced and versioned (`dayflow:v1:<key>`):

| Key | Content |
| --- | --- |
| `dayflow:v1:events` | Calendar events |
| `dayflow:v1:habits` | Habits, including their completion history (`completions: "yyyy-MM-dd"[]`) |
| `dayflow:v1:news` | `{ bookmarks: string[], readIds: string[] }` |
| `dayflow:v1:preferences` | `{ name, weekStartsOn }` |
| `dayflow:v1:adaptive` | Adaptation weights, topic affinities, habit priorities, per-recommendation feedback, and the missed-habit evaluation cursor |
| `dayflow:v1:interactions` | Interaction history (last 500 events) |

Safety guarantees (`services/storage`):

- **Missing key:** use the default. On first launch this is the demo data, which is written straight away so generated IDs stay stable.
- **Corrupt JSON or wrong shape:** log a warning and fall back to defaults. The app never crashes on bad storage.
- **Partially invalid lists:** invalid items are dropped and valid ones kept. Habits are also normalised: completions are deduplicated and sorted, and the target is clamped to 1–7.
- **Adaptive state:** merged over defaults, so a future version can add weights without breaking stored data.
- **Write errors** (quota, private mode) are caught and logged.

To start completely fresh, clear the site's localStorage in your browser's dev tools.

## 9. Adaptive algorithm

The engine is rule-based and needs no ML or retraining. It has two parts. Both are configured in `services/adaptive/config.ts` (`ADAPTIVE_CONFIG`, `DEFAULT_WEIGHTS`).

### 9.1 Learning: `learning.ts`

Every user action becomes an `InteractionEvent`. `applyInteraction(state, event)` returns the new state. All values are clamped: weights and priorities to [0.2, 3], affinities to [0.2, 5].

| Event | Effect |
| --- | --- |
| `habit_completed` | `habitCompletionWeight` +0.03, habit priority +0.12 |
| `habit_uncompleted` | exact reverse of the above, so toggling can't inflate weights |
| `habit_missed` | `missedHabitWeight` +0.05, habit priority −0.10 |
| `news_read` | category affinity +0.25, `preferredCategoryWeight` +0.03 |
| `news_bookmarked` | category affinity +0.35, `preferredCategoryWeight` +0.02 |
| `recommendation_accepted` | its source weight +0.12, `recommendationInteractionWeight` +0.05, `feedback.accepted` +1 |
| `recommendation_dismissed` | its source weight −0.15, `recommendationInteractionWeight` +0.05, `feedback.dismissed` +1, hidden for the rest of the day |
| `recommendation_ignored` | its source weight −0.06, `recommendationInteractionWeight` +0.02, `feedback.ignored` +1 |
| `adaptation_reset` | restores all defaults |

- **Missed habits** are detected once per day, for each fully elapsed day since the last evaluation (at most 14 days back). A day counts as missed when the habit wasn't done *and* the rolling 7-day count is below the weekly target. A 3×/week habit is not penalised for rest days.
- **Ignored recommendations:** a recommendation shown on 3 different days without any accept or dismiss is treated as ignored.

### 9.2 Recommending: `engine.ts`

Five generators produce candidates. Each candidate comes from one **signal source**, and each source has its own weight:

| Recommendation | Source / weight | When | Action |
| --- | --- | --- | --- |
| Keep your streak / make time for X | `habitCompletionWeight` × habit priority | habit not done today, at least 40% of weekly target met | mark done |
| Try a smaller goal | `missedHabitWeight` × (1 + priority deficit) | at least 50% of last week's target missed | lower the weekly target (≈ half, never below achieved + 1) |
| N unread {Topic} stories | `preferredCategoryWeight` × relative affinity | top topic at least 1.1× the average affinity, with unread articles | open that topic |
| Your most productive day | `productiveDayWeight` | a weekday clearly leads habit completions over 4 weeks, and it is today or within 2 days | open calendar on that day |
| Great momentum | `habitCompletionWeight` | 2–3 or more habits at 80% or more of target | acknowledge |

```
score = baseScore(signal strength × source weight × entity priority)
      × feedbackMultiplier
feedbackMultiplier = clamp(1 + recommendationInteractionWeight
                             × (0.15·accepted − 0.30·dismissed − 0.15·ignored), 0.1, 2)
```

The candidates are then processed in four steps:

1. Candidates acted on today are dropped.
2. Candidates scoring below 0.35 are dropped.
3. The rest are sorted by score.
4. They are **diversified**: the best of each type comes first, so one signal can't crowd out the others.

Each recommendation includes a plain-language `explanation` and a list of `factors`, which the UI shows under "Why this?".

**News ranking** uses the same learned state:

```
score = (recency + (relativeAffinity − 1) × preferredCategoryWeight) × (read ? 0.5 : 1)
```

Here `recency = e^(−ageHours/48)`. This ranking drives "For you" on the News page and the dashboard headlines. **Habit priority** also orders the dashboard's habit list.

### 9.3 Personalization Settings

This page shows:

- all five weights, with their change from default
- topic affinities and habit priorities
- behavioural statistics: check-ins, goal rate, detected misses, most productive day, top topic, accepted/dismissed/ignored counts and acceptance rate
- the recent interaction log
- preferences

**Reset Adaptation** restores the defaults for weights, affinities, priorities and feedback. **It does not touch** events, habits, completion history, bookmarks, read status or preferences. The interaction log is kept, with an "adaptation reset" entry appended.

## 10. Examples: before and after

These numbers come from running the real engine (`TODAY` = a Thursday). There are two habits:

- "Read", done on each of the last 6 days
- "Exercise", target 5×/week, done once in the last 10 days

**Initial state (all weights 1.00)**

| Recommendation | Score |
| --- | --- |
| Keep your 6-day streak (Read) | **1.214** |
| Try a smaller goal for Exercise | 1.000 |

**After completing Read on 5 occasions.** `habitCompletionWeight` goes from 1.00 to **1.15**, and Read's priority from 1.00 to **1.60**.

| Recommendation | Score |
| --- | --- |
| Keep your streak (Read) | 1.214 → **2.234** |
| Smaller goal (Exercise) | 1.000 (unchanged) |

**After Exercise is missed on 3 days.** `missedHabitWeight` goes from 1.00 to **1.15**, and Exercise's priority from 1.00 to **0.70**.

| Recommendation | Score |
| --- | --- |
| Smaller goal (Exercise) | 1.000 → **1.495** (now ranked first) |
| Keep your streak (Read) | 1.214 |

**After dismissing "Keep your streak (Read)".** It is hidden for the rest of the day. `habitCompletionWeight` goes from 1.00 to **0.85** and `recommendationInteractionWeight` from 1.00 to 1.05. On the next day, its score is **0.532** instead of 0.914 without the dismissal, so it drops below the smaller-goal suggestion.

**After reading 3 Technology articles.** The Technology affinity goes from 1.00 to **1.75**, which is ×1.62 the average topic. `preferredCategoryWeight` goes from 1.00 to **1.09**. Technology stories rise to the top of "For you" and the dashboard headlines, and an "N unread Technology stories" recommendation appears.

**Accepting "Try a smaller goal".** The habit's weekly target really changes (for example 5× to 3×). `missedHabitWeight` rises by 0.12, because the user responds to that kind of advice.

**Reset Adaptation.** All weights go back to 1.00, affinities to ×1.00 and priorities to ×1.00. Events, habits and bookmarks are unchanged.

## 11. External services and APIs

**None.** The app makes no network requests at runtime. The font is bundled locally.

> ⚠️ **News data is mock data.** All articles, authors and outlets in `src/data/mockNews.ts` are fictional. Timestamps are generated relative to the current time so the feed looks fresh. The News page shows a "Demo feed" notice.

To connect a real news API, implement `NewsProvider` in `src/services/news/newsService.ts`:

```ts
class MyApiProvider implements NewsProvider {
  readonly name = 'My API';
  readonly isMock = false;
  async fetchArticles(): Promise<NewsArticle[]> {
    const res = await fetch('/api/news'); // ideally via a small proxy that holds the API key
    return mapToNewsArticles(await res.json());
  }
}
export const newsProvider: NewsProvider = new MyApiProvider();
```

Loading, error and retry states are already handled in `newsStore` and on the News page.

## 12. Current limitations

- Data lives in one browser's localStorage. There is no sync between devices, no accounts and no backup or export.
- Calendar events are single-day and non-recurring. There are no all-day or multi-day events, reminders or time-zone handling.
- Missed-habit detection runs when the app is opened, or when the day changes while it is open. Back-fill covers at most 14 days.
- News is static mock content. There is no real article source or full-text fetching.
- The adaptive engine uses hand-tuned linear rules with bounded weights. It does not model time decay of old behaviour.
- Productive-day detection uses habit completions only, not calendar density.

## 13. Future improvements

- Real news provider via a small serverless proxy, with per-topic API queries driven by learned affinities.
- Recurring and all-day events, drag-and-drop rescheduling, and reminders via the Notifications API.
- JSON export/import, and optional cloud sync (for example Supabase) behind the existing storage interface.
- Time decay of learned affinities and priorities, and A/B-style evaluation of weight deltas.
- Habit reminders, partial completion (quantities), and monthly heat-map history.
- Dark mode (tokens are already centralised in `styles/index.css`).
- PWA support for offline install.
