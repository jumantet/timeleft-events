This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Project structure

Every folder and file name is kebab-case: components, hooks, screens (routes in `src/app/`) and
modules alike (`use-events-feed`, `parse-events-feed.ts`, `share-event-button`). The exported
names keep their JavaScript case (`Text`, `useEventsFeed`).

Every component and every hook is a folder with an `index.ts` or `index.tsx`:
`src/components/text/index.tsx`, `src/hooks/use-events-feed/index.ts`. A platform-specific version
sits beside it as `index.web.tsx`, `index.ios.tsx` or `index.android.tsx`, only when the platform
needs different code; its test as `index.test.tsx`. Import the folder (`@/hooks/use-events-feed`),
never the index file, so Metro picks the platform file.

Where code goes:

- **A route only re-exports its screen.** Every file in `src/app/` other than a `_layout.tsx` or
  `+html.tsx` is one line: `export { default } from "@/screens/event";`. The screen lives in
  `src/screens/<name>/index.tsx`.
- **A screen only renders the screen.** Its `index.tsx` reads the route, the data and its state,
  derives what to show, and lays out components. It declares no other component: each one gets
  its own folder.
- **A component one screen alone uses** goes in that screen's `components/` folder, named for
  what it is there: `src/screens/event/components/details/index.tsx`,
  `src/screens/events/components/header/index.tsx`. It imports a sibling as `../location-title`.
- **A component that is or can be reused** goes in `src/components/`: building blocks (`button`,
  `icon-button`, `top-bar`, `screen-message`) and event pieces other screens will show
  (`event-card`, `share-event-button`, `back-button`). Never copy one into a second screen: move
  it to `src/components/`.
- **Strings live with the component that shows them**, in its own `i18n.ts`, never in the
  screen's for a child to receive. A string used in several places has one owner: event type
  names are `useEventTypeName` (`src/hooks/use-event-type-name`).
- **Logic with no UI** goes in `src/utils/` (`utils/events/*` for the feed, `utils/navigation.ts`
  for going back and opening an event), tested beside it.
- Each new component, hook and util ships with its test.

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
- Images, SVG files included, go through `expo-image` (`Image` from `expo-image`), never React Native's `Image`; files live in `assets/images`. Don't tint an SVG with `tintColor`: it rasterizes it on iOS. Icons stay `lucide-react-native`.
