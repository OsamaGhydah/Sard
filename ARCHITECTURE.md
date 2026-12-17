# SARD App — Project Structure

Digital books and audiobooks app, built from the Stitch design in `design/`.

## Dependency Rule

```text
app  →  features  →  shared
```

- `shared/` never imports from `features/` or `app/`. *(ESLint: error)*
- A feature imports another feature only through its `index.ts`. *(ESLint: error)*

## Folder Structure

```text
src/
├── app/
│   ├── App.tsx                 Providers + startup security check
│   ├── navigation/
│   │   ├── AppRouter.tsx       Splash → device check → Auth or Main
│   │   └── Navigators.tsx      Auth stack, 5 bottom tabs, root stack
│   └── screens/                SplashScreen, SecurityScreen
├── features/                   One folder per design screen
│   ├── auth/                   Login, Register, auth actions
│   ├── home/  explore/  library/  favorites/  profile/   (bottom tabs)
│   ├── book/                   Book details
│   ├── reader/                 E-book reader
│   └── player/                 Audiobook player (simulated playback)
├── mock/                       books.json, users.json, README.md (test accounts)
└── shared/
    ├── data/                   catalog.ts + authService.ts (the only data access), types, hooks
    ├── store/                  Redux store: session + library slices, saved per user
    ├── navigation/types.ts     Route params
    ├── sard-ui/                Design system: theme tokens, icons, components, layout
    ├── lib/security/           Frida (hooking) detection
    └── utils/logger.ts
```

## Design tokens

`src/shared/sard-ui/theme.ts` holds the colours, type scale, spacing and radii from
`design/extracted/.../sard_design_system.md`. The design fonts (Crimson Pro, Commissioner,
Source Code Pro) are not bundled yet; system fonts stand in, set in `fonts` in that file.
