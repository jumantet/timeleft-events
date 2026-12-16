# Design system — tokens

Derived from Timeleft's iOS app as captured on Mobbin (2026-12-16): flows [Onboarding](https://mobbin.com/flows/0f87f339-0469-4dac-9f78-89c4ae42d51c),
[Creating an account](https://mobbin.com/flows/aec7e999-c284-4ffa-9c6b-2dfb90c4c5f4),
[Subscribing](https://mobbin.com/flows/f22c021c-64bd-4143-8507-51c1fa42d174),
[Starting a game](https://mobbin.com/flows/c65aa284-2b1f-45b4-a482-08ef361bf21e),
[Confirming presence](https://mobbin.com/flows/82dcfe5b-93e3-45ee-b7da-d3dbd567ef98), and the
screens [Home](https://mobbin.com/screens/a6dbe495-d359-49a1-aab5-31ff074fde83),
[Event detail](https://mobbin.com/screens/543f0f1e-4967-4339-9935-38360cf94e50),
[Booking](https://mobbin.com/screens/bdd9250f-71b4-4f3f-bac0-bc542dfebada).

**How the values were found.** Colors are sampled from the 3× JPEG screenshots (±2 per channel of
compression noise, rounded to clean values). Sizes are measured in points (393 pt wide screen).
Fonts can't be identified from screenshots: the families below are stand-ins until we decide.

## 1. Color

### Primitives

| Token        | Hex       | Seen on                              |
| ------------ | --------- | ------------------------------------ |
| `sand.50`    | `#FFFFFF` | cards, inputs, secondary buttons     |
| `sand.100`   | `#FAF9F4` | info callout                         |
| `sand.200`   | `#F8F5EE` | **app background**, tab bar, sheets  |
| `sand.300`   | `#F1E8DF` | filter chips                         |
| `sand.400`   | `#ECE5DD` | input border, card hairline          |
| `sand.500`   | `#DFD8CE` | dividers, secondary-button border    |
| `sand.600`   | `#B2ADA7` | disabled button fill                 |
| `ink.300`    | `#928B85` | disabled label                       |
| `ink.400`    | `#85807A` | tertiary text, legal links           |
| `ink.500`    | `#575556` | secondary text (times, meta)         |
| `ink.900`    | `#111111` | primary button, arrow buttons, icons |
| `ink.1000`   | `#000000` | titles, body                         |
| `orange.500` | `#FF7500` | Dinner category, brand accent        |
| `orange.100` | `#FEEAE1` | Dinner tile                          |
| `pink.400`   | `#FF80B8` | gradient end                         |
| `green.500`  | `#00BC7C` | Drinks category, success             |
| `green.100`  | `#D5F7DE` | Drinks tile, success toast           |
| `green.200`  | `#B4EEC8` | "Save 33%" badge                     |
| `green.900`  | `#002103` | badge label                          |
| `blue.500`   | `#07B5F4` | Run category, info links             |
| `blue.100`   | `#DFF0FF` | Run tile                             |
| `violet.500` | `#907FFF` | Coffee category                      |
| `violet.100` | `#EBE9FF` | Coffee tile                          |
| `red.500`    | `#E60700` | destructive text ("Cancel presence") |

### Semantic (what components use)

```
background.app        sand.200     background.card       sand.50
background.chip       sand.300     background.callout    sand.100
background.scrim      #000 @ 50%   background.disabled   sand.600
text.primary          ink.1000     text.secondary        ink.500
text.tertiary         ink.400      text.disabled         ink.300
text.onPrimary        #FFFFFF      text.destructive      red.500
border.subtle         sand.400     border.default        sand.500
border.selected       ink.900      action.primary        ink.900
feedback.success.bg   green.100    feedback.success.fg   green.500
```

### Event categories

Each category is a pair: an icon color on a pale tile (56 pt, radius 14).

| Category | Icon         | Tile         |
| -------- | ------------ | ------------ |
| Dinner   | `orange.500` | `orange.100` |
| Drinks   | `green.500`  | `green.100`  |
| Run      | `blue.500`   | `blue.100`   |
| Coffee   | `violet.500` | `violet.100` |

### Gradients

| Token                    | Stops                                                | Used for                                                                                   |
| ------------------------ | ---------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `gradient.brand`         | `#FA7820` → `#FF80B8`, left to right                 | "Our top picks" badge, highlighted card border, countdown pill border, onboarding progress |
| `gradient.primaryButton` | `#4C4B49` → `#111111` over the first 35 %, then flat | every primary CTA                                                                          |
| `gradient.eventAmbient`  | `#FBF2ED` top → `#FCE1D8` → `#F2E7E1`, soft vertical | event detail background                                                                    |
| `gradient.gameAmbient`   | radial `#FDE2F1` center → `#FBEEE6` edges            | ice-breaker game                                                                           |
| `gradient.celebration`   | `#EEE1D0` → `#F0E1CE`, grainy                        | "You're all booked!"                                                                       |

Light theme only: Timeleft has no dark mode (the splash is the one dark screen, `#111111`).

## 2. Typography

Two families: an editorial **serif** for big moments and a **sans** for everything else.

| Token         | Family | Size / line | Weight   | Seen on                                     |
| ------------- | ------ | ----------- | -------- | ------------------------------------------- |
| `display.xl`  | serif  | 40 / 44     | bold     | "You're all booked!"                        |
| `display.l`   | serif  | 34 / 40     | regular  | event title ("Dinner"), paywall title       |
| `display.m`   | serif  | 30 / 36     | regular  | city header ("Singapore"), game question    |
| `title.l`     | sans   | 26 / 32     | semibold | onboarding question, "Create your account"  |
| `title.m`     | sans   | 22 / 28     | semibold | section header ("All events", "Restaurant") |
| `title.s`     | sans   | 17 / 22     | semibold | card title ("Wednesday, July 29")           |
| `nav`         | sans   | 16 / 20     | semibold | navigation bar title                        |
| `body`        | sans   | 16 / 22     | regular  | paragraphs, card subtitle                   |
| `body.strong` | sans   | 16 / 22     | semibold | button labels                               |
| `callout`     | sans   | 15 / 20     | regular  | meta (date, place), chip in lists           |
| `caption`     | sans   | 13 / 16     | regular  | times ("7:00 PM"), "This week"              |
| `label`       | sans   | 13 / 16     | medium   | filter chips, badges                        |
| `tab`         | sans   | 11 / 13     | medium   | tab bar labels                              |

Free fonts (Julian, 2026-12-16): **Newsreader** for the serif and **Figtree** for the sans, from
`@expo-google-fonts`, loaded at runtime by the root layout so they work on iOS, Android and the web.

## 3. Spacing, size, radius, elevation

**Spacing** (4 pt grid): `0 2 4 8 12 16 20 24 32 40 48 64`.
Screen padding `12`, gap between cards `12`, card padding `16`, section gap `32`.

**Sizes**: button height `52`, input height `52`, chip height `28`, icon tile `56`, round icon
button `32` (the → arrow), header icon button `40`, tab bar `56` + safe area, toast `48`.

**Radius**: `sm 8` (inputs inside cards, badges) · `md 14` (icon tiles, toast) · `lg 20` (cards,
event image) · `xl 28` (bottom sheets, floating action dock) · `full` (buttons, chips, pills).

**Elevation**: cards sit on sand with a near-invisible shadow, never a hard border:
`card` = black 5 %, y 2, blur 12; `floating` (action dock, toast) = black 10 %, y 8, blur 24.

**Borders**: hairline `1`; selected option `1.5` in `ink.900`; gradient border `1.5`.

## 4. Components these tokens must cover

Button (primary gradient, secondary white + border, destructive text, disabled), round arrow
button, filter chip, selectable chip (hobbies, max 5), trait chip, text input, event row card,
event hero card (image + category tile overlay), countdown pill (gradient border), section card
with a locked state ("Unlocked in 2h", content at ~40 % opacity), category icon tile, toast,
bottom sheet, floating action dock (Confirmed / Calendar / Reschedule / Cancel), tab bar (Home,
Chat, Events, Profile), progress bar (brand gradient), pricing option card, "Save" badge, avatar
stack.

## 5. Open decisions

Decided (Julian, 2026-12-16): free fonts (above), and **Lucide** icons (`lucide-react-native`) on
every platform, stroke 1.75.

1. **Illustrations** (blob mascots, confetti shapes): do we have the assets, or placeholders?
