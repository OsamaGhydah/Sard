---
name: "SARD Editorial Library System"
description: "A refined, literary design system combining deep charcoal-navy ink, warm ivory paper surfaces, and burnished terracotta accents for digital reading and audiobooks."
---

## Overview

SARD is a digital reading and audiobook platform designed as a quiet, curated literary sanctuary rather than a noisy media player. The visual language balances **editorial minimalism** with **tactile warmth**: generous warm ivory surfaces evoke fine book paper, deep navy-charcoal ink provides crisp typographic authority, and a burnished terracotta accent—inspired by the storytelling heritage of *Sard*—guides focus to primary reading and listening actions.

The target audience is discerning readers and audiobook listeners on iOS and Android who value calm, distraction-free immersion, effortless switching between text and audio, and a cohesive personal library.

## Colors

The palette pairs **Deep Charcoal-Navy** (`primary`, `primary-container`) for authoritative navigation, typography, and active states with **Warm Ivory** (`surface`, `surface-container-*`) for comfortable long-form reading, punctuated by **Burnished Terracotta** (`secondary`) as the signature SARD editorial accent.

- **Primary (`#050E1C` / `#1B2432`):** Used for primary CTAs, active navigation indicators, and high-emphasis ink elements.
- **Secondary / SARD Accent (`#9E421A`):** Used sparingly for progress bars, audio waveform highlights, active filter pills, and "Listen" / "Continue" accents.
- **Surfaces (`#FDF9F3` to `#E6E2DC`):** Warm ivory tonal tiers replace stark white to reduce eye strain and create subtle depth without heavy drop shadows.
- **Dark Mode (`#141310` surface, `#E6E2DC` ink):** Designed specifically for low-light reading in the E-Book Reader and atmospheric listening states, avoiding pure `#000000` to prevent text halation.

```yaml
colors:
  accent: "#9E421A"
  success: "#2E6F40"
  warning: "#A66315"
  light:
    primary: "#050E1C"
    on-primary: "#FFFFFF"
    primary-container: "#1B2432"
    on-primary-container: "#EBF1FF"
    secondary: "#9E421A"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFDBCE"
    on-secondary-container: "#370E00"
    tertiary: "#53452C"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#F6DFBD"
    on-tertiary-container: "#251A05"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#410002"
    background: "#FDF9F3"
    on-background: "#1C1C18"
    surface: "#FDF9F3"
    surface-dim: "#DDDAD4"
    surface-bright: "#FDF9F3"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F7F3ED"
    surface-container: "#F1EDE7"
    surface-container-high: "#EBE8E2"
    surface-container-highest: "#E6E2DC"
    on-surface: "#1C1C18"
    surface-variant: "#E1E2E8"
    on-surface-variant: "#45474C"
    outline: "#75777C"
    outline-variant: "#C5C6CC"
    inverse-surface: "#31302D"
    inverse-on-surface: "#F4F0EA"
    inverse-primary: "#BEC7DA"
  dark:
    primary: "#BEC7DA"
    on-primary: "#131C2A"
    primary-container: "#1B2432"
    on-primary-container: "#DAE3F6"
    secondary: "#FFB599"
    on-secondary: "#370E00"
    secondary-container: "#7E2C03"
    on-secondary-container: "#FFDBCE"
    tertiary: "#D9C4A3"
    on-tertiary: "#251A05"
    tertiary-container: "#3B2E17"
    on-tertiary-container: "#F6DFBD"
    error: "#FFB4AB"
    on-error: "#410002"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#141310"
    on-background: "#E6E2DC"
    surface: "#141310"
    surface-dim: "#141310"
    surface-bright: "#3A3935"
    surface-container-lowest: "#0F0E0B"
    surface-container-low: "#1C1C18"
    surface-container: "#20201C"
    surface-container-high: "#2B2A26"
    surface-container-highest: "#363531"
    on-surface: "#E6E2DC"
    surface-variant: "#45474C"
    on-surface-variant: "#C5C6CC"
    outline: "#8F9096"
    outline-variant: "#45474C"
    inverse-surface: "#E6E2DC"
    inverse-on-surface: "#31302D"
    inverse-primary: "#565F6F"
```

## Typography

SARD uses a three-role editorial type system: **Crimson Pro** (Old Style Garalde serif) for book titles, section headers, and long-form e-book prose; **Commissioner** (humanist sans-serif) for navigation, metadata, controls, and UI copy; and **Source Code Pro** for timestamps, durations, ISBNs, and reading progress percentages with `tabular-nums`.

All mobile screens use `-mobile` variants for display and large headline levels to maintain comfortable reading proportions on `390px` viewports.

```yaml
typography:
  display-lg:
    fontFamily: "Crimson Pro"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 46px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Crimson Pro"
    fontSize: 30px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Crimson Pro"
    fontSize: 34px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Crimson Pro"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Crimson Pro"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.1px
  headline-sm:
    fontFamily: "Crimson Pro"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Commissioner"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Commissioner"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  title-sm:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: "Crimson Pro"
    fontSize: 19px
    fontWeight: 400
    lineHeight: 30px
    letterSpacing: 0px
  body-md:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0.1px
  body-sm:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.2px
  label-lg:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.3px
  label-sm:
    fontFamily: "Commissioner"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
```

## Layout & Spacing

Mobile-first **4-column fluid grid** on `390px` viewports with `20px` horizontal page margins and a strict `4px` base unit (`8px`, `12px`, `16px`, `20px`, `24px`, `32px`). Primary destination screens share a persistent bottom navigation bar (`72px` height + safe area) and a top editorial header (`56px` height). Content scrolls beneath with generous vertical breathing room (`24px`–`32px` between sections).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 20px
```

## Elevation & Depth

SARD relies on **tonal surface layering** and **subtle hairline borders** (`outline-variant` at low opacity) rather than heavy drop shadows. Cards sit on `surface-container-low` (`#F7F3ED`) or `surface-container-lowest` (`#FFFFFF`) over the `#FDF9F3` ivory ground. Book covers carry a soft, realistic editorial shadow (`0 8px 24px -6px rgba(5, 14, 28, 0.14)`) to give physical weight to each volume.

## Shapes

Smooth, approachable editorial corners: book covers use `8px` (`DEFAULT`) to mimic crisp hardcovers, cards use `16px` (`lg`), featured hero banners use `20px` (`xl`), and filter chips/pills use `full` (`9999px`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Motion is calm, tactile, and unhurried—like turning a page or placing a bookmark. Interactive state changes (taps, tab switches, bookmark toggles) settle in `120ms`, while drawers and modals enter over `240ms` with gentle deceleration. Only `transform`, `opacity`, and `color` are animated.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, literary, understated, and authoritative—like a knowledgeable independent bookseller. Avoid hype, exclamation marks, and generic tech buzzwords ("Elevate", "Seamlessly", "Reimagine").
- **Capitalisation:** Sentence case for all headings, navigation labels, buttons, and filter chips; Title Case for book titles and collection names.
- **Terminology:** Use *Read* (e-book), *Listen* (audiobook), *My Library* (owned/downloaded/history), *Favorites* (saved), and *Sample* (free preview).
- **Button labels:** Action-oriented verbs (*Start Reading*, *Listen Now*, *Save for Later*, *Download Offline*).
- **Empty & loading states:** Calm, helpful copy with a clear next step (*"Your saved shelf is quiet"* + *"Explore Curated Books"*).
- **Numbers & units:** Use `tabular-nums` for durations (`4h 28m left`), reading progress (`64%`), page counts (`312 pages`), and prices (`$14.99`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **List** → `@components/list.html` — `list-single`, `list-two-line`, `list-leading-icon`, `list-trailing-action`, `list-interactive`, `list-interactive-2`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
