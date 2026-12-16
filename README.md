# Timeleft Events

An event discovery screen for Timeleft, built with Expo (SDK 58), Expo Router and TypeScript.
You can browse upcoming dinners, drinks and runs across every city in the feed. You can search
them with typos and missing accents, and narrow them with date and category chips. You can open
an event to see whether there's room, share it with a friend, and open a shared link straight in
the app.

---

## How to run it

You need Node 22.13+ and either an iOS Simulator / Android emulator or a phone with **Expo Go for
SDK 58**.

```bash
npm install
```

```bash
npx expo start
```

Then press `i` (iOS Simulator), `a` (Android emulator) or scan the QR code with Expo Go. `w`
opens the web version. Everything in the app runs in Expo Go: no development build needed.

Checks:

```bash
npm test            # Jest unit and component tests
npm run typecheck   # tsc --noEmit
npm run lint        # expo lint
```

### Opening a shared event

The Share button on an event creates a link that opens that event's screen. To try a link on the
iOS Simulator while `expo start` is running:

```bash
xcrun simctl openurl booted "exp://127.0.0.1:8081/--/event/evt_113"
```

In a development or store build the same link is `timeleftevents://event/evt_113`.

**Expo Go limitation (iOS): open the link with the app already running.** If Expo Go is closed
when the link arrives, the app starts on the event list instead of the event. On iOS, Expo Router
(58.1) picks the first screen from `Linking.getLinkingURL()`, which is synchronous. Expo Go, which
receives the link and then loads the project, only passes it on asynchronously (through
`Linking.getInitialURL()`), so the router falls back to `/`. While the app is running, a link
arrives as an event and opens the event screen. In a development build (`npx expo run:ios`) the app
receives the link itself, so a link opened cold goes straight to the event; I checked both cases
on the iOS Simulator. I didn't add a workaround in app code for an Expo Go-only gap.

---

## What's in it, story by story

| User story                                                         | What I built                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Browse events in different cities                                  | Events from every city in the feed (by default the ones you can still join), grouped under a week title ("This week", "Next week", "Week of December 28"…), closest first. The header shows the user's current city (via `expo-location`) or the logo.                                                                                                                                        |
| Filter and sort                                                    | **Date chips**: Today, This week, This month, Past (one at a time). **Category chips**: Dinner, Drinks, Run (several at once; a chip only appears for a category the feed has, so Coffee is ready but hidden). Order is always by date: soonest upcoming first, and on the Past chip, most recent first. No separate sort control (see [Questions](#questions-and-ambiguities-in-the-brief)). |
| Search by type, zone or city, forgiving spelling, case and accents | A magnifier grows into a search field. Matching ignores case, accents and punctuation ("zurich" → Zürich, "saint germain" → Saint-Germain), allows typos (one for 4–6 letters, two beyond, swapped letters count as one) and matches words still being typed. Types are also found by their French name ("dîner"). Every word typed must match: "brookln dinr" finds dinners in Brooklyn.     |
| See at a glance how popular an event is and whether there's space  | Every card has a fill bar and "12 spots left" / "1 spot left" / "Full". The text turns accent-colored at 80% booked. Past and cancelled events show "32/40 booked" instead.                                                                                                                                                                                                                   |
| Tap into an event                                                  | An event screen with what, when, where and how full, plus a booking bar: **Book** (says booking is coming: there's no booking API), **Join the waitlist** once full (local state only, with haptics), disabled once the event is over.                                                                                                                                                        |
| See when an event takes place                                      | Full date and time in the device's language, time zone, 12/24-hour setting and first day of the week. The year appears only when it isn't the current one.                                                                                                                                                                                                                                    |
| Share a single event                                               | Native share sheet with a short message and a deep link. On the web, where there's no share sheet, the link is copied.                                                                                                                                                                                                                                                                        |
| Open an event a friend shared                                      | `event/[id]` is an Expo Router route, so the link opens it directly. Opened cold, it loads the feed first (in a build; Expo Go on iOS starts on the list, see [Opening a shared event](#opening-a-shared-event)). An unknown id says so and offers a way back to the list. Back from a link opened directly goes to the list.                                                                 |
| Refresh to see the latest availability                             | Pull to refresh (with a light haptic). The feed also refetches when the app comes back to the foreground, if it's older than a minute. A failed refresh keeps the list on screen.                                                                                                                                                                                                             |
| Lightweight summary of event statuses                              | **Not built** (see [Questions](#questions-and-ambiguities-in-the-brief)).                                                                                                                                                                                                                                                                                                                     |

Loading shows card skeletons. A failed first load offers to retry. When filters match nothing, the
app says so and offers to clear them. The app is in English and French, following the device.

---

## Decisions and trade-offs

### Data: validate per item, never fail the whole list

The feed is messy, on purpose I assume. On the day I checked it had 1,200 items, including:

- 7 with no status and 4 `cancelled`;
- types written `DRINK`, `" drink "`, `"run "`, `Dinner`, one empty and one missing, plus a
  `brunch` type the design has no category for;
- a duplicated id (`evt_219`), 3 events without a date, 6 with a broken zone/city;
- 4 overbooked events (`booked > capacity`) and 3 with `capacity: 0`.

Each item is checked with Zod ([`types/event.ts`](src/types/event.ts),
[`parse-events-feed.ts`](src/utils/events/parse-events-feed.ts)). A bad item is dropped and
recorded in an `issues` list (ready to send to monitoring), and the rest of the list still shows.
The rules I chose:

- types are trimmed and lowercased; `drink` and `drinks` are the same category; unknown types
  (`brunch`) are kept, with no category icon;
- for a duplicated id, the first event wins: an id must point to one event in a shared link;
- overbooked and zero-capacity events read as **Full**, never "-4 spots left";
- `cancelled` and missing/unknown statuses are left out of the list: there's nothing to book.

### API status vs. the clock

The feed calls some events `upcoming` even though their date has passed. The default list shows
events that are `upcoming` **and** still ahead. The Past chip shows everything whose time has
passed, whatever its status. An event opened from an old link that's over by the clock can't be
booked.

### Large lists (1,000+ events)

- **FlashList** virtualizes the list: only visible cards render.
- The list renders **50 events at a time** and adds 50 more near the end. A new search or filter
  starts over at 50; a refresh keeps the user's place.
- Everything shown is _derived_ (feed → search → date → category → sort → page) in one memoized
  chain. The search index is normalized once per feed, not on every keystroke. Date formatters
  are cached.
- All filtering is client-side. That's fine for one 1,200-item JSON file. With a real API I'd
  move search, filters and pagination to the server.

### Fetching and caching

TanStack Query holds the feed in one shared cache: 60 s stale time, 2 retries, refetch when the
app returns to the foreground. The event screen reads the same cache, so opening an event costs
no request and going back doesn't make the list jump. Trade-off: there's no
`GET /events/:id`, so a link opened cold downloads the whole feed to show one event.

### Time zones

The feed gives UTC times and no city time zone, so times show in the **device's** time zone. A
Paris dinner viewed from New York shows New York time. This is wrong for planning a trip, but it
was the only option with this data (see Questions).

### Location

The header shows the user's city, but I **don't** filter the list by it. A reviewer outside the
feed's cities would otherwise see an empty app. The code comments say where that filter would go. But the ideas should be to show user events which are near them

### UI

There was no design spec, so I derived tokens (colors, type scale, radii, spacing) from
Timeleft's own iOS app screens (on Mobbin) to make it feel like a real Timeleft screen; see
[`docs/design-system.md`](docs/design-system.md). The fonts (Newsreader, Figtree) are stand-ins.
Light mode only, like the app. The project started from the tabs template, but with a single
screen the tab bar is hidden; the navigator stays for the next tab.

Accessibility: every card reads as one sentence to VoiceOver/TalkBack. Date chips are radio buttons, category chips checkboxes, and wrap at large text sizes. Reduce Motion keeps fades and drops movement.

### Code structure

Routes in `src/app/` are one-line re-exports. Screens live in `src/screens/`. Components only one
screen uses live in that screen's `components/` folder; reusable ones live in `src/components/`.
Logic without UI lives in `src/utils/`. Every component and hook is a folder with its test and
its own `i18n.ts`. The rules are written down in [`AGENTS.md`](AGENTS.md) so the AI tools followed
them too.

---

## Testing

**Jest + jest-expo + React Native Testing Library: 42 suites, 227 tests.** Tests run in UTC with
fixed "now" dates, so date logic is deterministic.

What I tested first, and why:

1. **Pure logic, where the bugs hide.** Feed parsing against the messy cases the real feed has
   (casing, duplicates, missing fields, overbooking). Search: accents, typos, partial words,
   French names. Date chips at the edges of a day, week or month, and with weeks that start on
   Sunday. Availability edge cases. Week grouping. Date formatting across locales and time
   zones. Pagination. These are cheap, fast and cover most of the rules above.
2. **The two screens, as a user drives them.** The list: skeletons, error and retry, filters,
   search, the empty state and clearing it, 50-at-a-time pagination, keeping the list when a
   refresh fails, opening an event. The event screen: opened directly from a link, feed failure,
   unknown id, waitlist, share, back.
3. **Each component**, mainly for what it renders and announces to screen readers.

With more time I'd add:

- **End-to-end tests with Maestro** on a simulator: cold-open a deep link, share, pull to refresh.
  These are the flows unit tests can't prove.
- A **performance check** with a 10,000-event fixture (render time, scroll, typing in search).
- A **contract test** against the live feed, to know when its shape changes.
- Visual regression on the cards.

> Known issue: two pagination tests in `src/screens/events/index.test.tsx` render 100+ cards and
> can go over Jest's default 5 s timeout on a busy machine. They pass when given more time.

---

## What I'd do next

1. **Agree on the status summary and sort with product**, then build them. Both are small once
   their purpose is clear (see below).
2. **A city picker**, defaulting to the user's location, instead of mixing every city in one list.
3. **Server-side search, filters and pagination**, and a `GET /events/:id` endpoint for deep links.
4. **Universal links** (`https://timeleft.com/event/…`) with a web fallback, so a shared link works
   for a friend who doesn't have the app. Today the link uses the app's scheme.
5. **Booking and a real waitlist** through the API.
6. **Offline**: keep the last feed on disk (TanStack Query persister) for a fast cold start.
7. **Monitoring**: send the parser's `issues` and fetch errors to Sentry, to catch feed problems
   before users do.
8. Maestro E2E tests in CI, and EAS builds/updates per PR.
9. Add some way to add an event to a calendar, allow users to see the events they booked for, some other features to figure out with product team.
10. Regarding the ci deployment, I would have setup a development build on the eas project I init in order to get a dev build to test on real device (both iOS/android) + use eas hosting to get an url to share with testers

---

## Questions and ambiguities in the brief

- **The status summary**: what decision does it help the user make? The feed has `upcoming`,
  `past` and `cancelled`; the brief mentions "live", which the feed doesn't have. Should the counts
  cover the whole feed or the filtered list? Should tapping a count filter the list? Showing users
  how many events are past or cancelled didn't feel useful, so I left it out until it's defined.
  (If it's for the team rather than users, it's closer to an admin dashboard.)
- **Sort**: by what, besides date? For someone planning a meal, "soonest first" is the natural
  order, and the week sections depend on it. Candidates: most popular, most spots left, almost full.
  I didn't want to guess at a control nobody needs.
- **Cities**: should users browse every city at once, or their own city with a way to switch? The
  data (most events in Paris, some cities with a handful) suggests a city picker.
- **Status vs. date**: when the API says `upcoming` but the date has passed, which wins? I used
  the clock.
- **Cancelled events**: should someone who booked still see them? I hid them.
- **Bad data**: what do overbooking, `capacity: 0`, duplicate ids and unknown types (`brunch`)
  mean on the back end? I made them safe on screen (Full, first id wins, no category), but they
  look like bugs to raise.
- **"Popularity"**: share of seats taken (what I show) or absolute bookings?
- **Booking**: out of scope? I added placeholders (Book, waitlist) so the screen ends in an action.

---

## How I worked with AI

I used **Claude Code** for the whole project; the full raw conversation history is included with
the submission. I set the conventions first (`AGENTS.md`: folder structure, where strings live,
tests next to code, check the Expo SDK 58 docs rather than memory) and added Expo / React Native
agent skills (`skills-lock.json`). Then I worked in small commits: design tokens, the API layer,
the components, filters, search and the event screen. I reviewed each step and steered the
decisions above. I also used it to sample Timeleft's real screens on Mobbin for the design tokens.
