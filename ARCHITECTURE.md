# CHAABI App — Project Structure

Feature-based architecture for the CHAABI React Native app.

## Dependency Rule

```
app  →  features  →  shared
```

- `shared/` never imports from `features/`. *(ESLint: error)*
- A feature never imports from inside another feature, only from its `index.ts`. *(ESLint: error)*
- A feature never imports its own `index.ts` (circular). *(ESLint: error)*
- `shared/` and `features/` never import from `app/`. They reach the store through `@/shared/store/root`
  and route names through `@/shared/navigation`. *(ESLint: error)*
- Code needed by 2+ features moves to `shared/` — or, for domain code shared by a few related
  features, to a small common feature (e.g. `motor-common`) that depends on neither of them.

## Folder Structure

```
CHAABI/
├── index.js                     # entry → '@/app/App'
├── babel.config.js              # alias: '@' → ./src
├── tsconfig.json                # paths: "@/*"
├── .eslintrc.js                 # architecture boundary rules
├── scripts/
│   ├── generate.js              # gen:feature / gen:screen / gen:component / gen:ui
│   └── move-files.js            # git mv + rewrite every import pointing at the moved files
└── src/
    ├── assets/                  # fonts, images, SVG components ('@/assets/...')
    ├── app/                     # bootstrap only
    │   ├── App.tsx
    │   ├── navigation/          # AppRouter, navigators, Routes.ts (screen registry)
    │   ├── screens/             # app-shell screens: Splash, UpdateVersion, SecurityRestriction, SecurityBlock
    │   └── store/               # StoreConfig (creates + registers the store), reducers/index.ts (combineReducers)
    │
    ├── features/
    │   ├── auth/                # login, register, forgot password, CRM lead, password policy
    │   ├── branches/
    │   ├── chat/                # chat, chatbot, SignalR hooks, friendship API
    │   ├── claims/
    │   ├── contact-us/          # contact us, feedback, customer review
    │   ├── dynamic-forms/       # DynamicForms + FormBuilder screens, CustomDynamicStepper
    │   ├── events/
    │   ├── home/
    │   ├── kyc/
    │   ├── medical/
    │   ├── medical-mednet/      # near-duplicate of medical (candidate for merge)
    │   ├── medical-network/     # medical network, search provider
    │   ├── motor-common/        # shared by kyc + motor-renewal: renewal API, types, success step
    │   ├── motor-new/           # reference feature
    │   ├── motor-renewal/
    │   ├── notifications/
    │   ├── payment/             # PayFort/PayTabs, success/failed payment, order details
    │   ├── policies/            # policies, SOA
    │   ├── profile/             # profile, personal info, change password, delete account, biometrics
    │   ├── quotes/
    │   └── travel/
    │
    └── shared/                  # no feature imports
        ├── ui/                  # design-system primitives (Button, CustomText, DropDown, StepHeader, ...)
        ├── layout/              # CustomLayout, MainLayout, SearchLayout
        ├── components/          # composite, domain-agnostic (OTPModal, PhoneNumberInput, TopTabs, animations/, ...)
        ├── forms/               # FormBuilder, DynamicFormBuilder, CustomerPortalFormBuilder, SearchForm, components/
        ├── api/                 # apiInvoker, apiInvokerController, apiMapper, shared endpoints (account, cart, lookups, ...)
        ├── hooks/               # useColors, useRTL, useLanguage, useKeyboardStatus, ...
        ├── theme/               # colors, typography, globalStyles
        ├── i18n/                # TranslatedText, LanguageConverter, userLanguage
        ├── lib/                 # crypto, biometrics, deepLinks, notifications, signalr/, security/, storageKeys
        ├── navigation/          # routes.ts (Routes, Navigators names), navigationRef
        ├── store/               # root.ts (RootState, store access), actions/, reducers/, shop/ (legacy)
        ├── config/env.ts
        ├── utils/               # logger, dimensions, direction, helpers
        ├── constants/           # enums
        └── types/common.ts
```

## Feature Template

```
features/<feature-name>/
├── screens/<Name>Screen/   # route-level components (registered in app/navigation/Routes.ts)
├── steps/<step-name>/      # journey steps (stepper features only), kebab-case folders
├── components/<Name>/      # UI used only inside this feature
├── hooks/                  # feature logic hooks
├── api/<name>.api.ts       # endpoints
├── store/                  # Redux actions + reducer owned by this feature (registered in app/store/reducers)
├── constants.ts
├── types.ts
└── index.ts                # public API — the only import entry point for other code
```

## Component Template

Every component is a folder:

```
VehicleDetailsStep3/
├── VehicleDetailsStep3.tsx          # view only (JSX)
├── useVehicleDetailsStep3.ts        # state, form, API calls (optional)
├── VehicleDetailsStep3.styles.ts    # StyleSheet using theme tokens
├── VehicleDetailsStep3.types.ts     # props + types
├── components/<Child>/              # sub-components used only here (optional)
└── index.ts                         # export { default } from './VehicleDetailsStep3'
```

## Generators

```bash
npm run gen:feature   -- claims-v2                      # new feature skeleton
npm run gen:screen    -- claims ClaimHistory            # ClaimHistoryScreen + export + route in Routes.ts
npm run gen:component -- claims ClaimRow --hook         # feature component (with use<Name>.ts)
npm run gen:component -- shared EmptyState              # shared/components + barrel export
npm run gen:ui        -- Chip                           # shared/ui + barrel export
```

To move files later: `node scripts/move-files.js map.json` where `map.json` is
`{ "old/path.tsx": "src/new/path.tsx", "old/dir": "src/new/dir" }`. It runs `git mv` and rewrites all imports.

## Where Does It Go?

| Question | Location |
|---|---|
| Generic, no business meaning (Button, Input, Card) | `shared/ui/` |
| Wraps a whole screen (safe area, scroll, footer) | `shared/layout/` |
| Reusable composite, domain-agnostic (OTPModal, PhoneInput) | `shared/components/` |
| Form builder / form-only building block | `shared/forms/` |
| Knows about policies / motor / claims | `features/<domain>/components/` |
| Used by 2+ unrelated features | `shared/` |
| Domain code used by 2–3 related features | a common feature (`motor-common`) |
| API endpoint for one domain | `features/<domain>/api/` |
| HTTP client, ApiInvoker, shared endpoints | `shared/api/` |
| Wrapper over a native library | `shared/lib/` |
| Pure helper function | `shared/utils/` |

## Naming Conventions

| Item | Convention | Example |
|---|---|---|
| Component | `PascalCase.tsx` in a `PascalCase/` folder | `PolicyCard/PolicyCard.tsx` |
| Styles | `<Name>.styles.ts` | `PolicyCard.styles.ts` |
| Types | `<Name>.types.ts` | `PolicyCard.types.ts` |
| Hook | `use<Name>.ts` | `useMotorQuote.ts` |
| Service (non-API helpers) | `<Name>.service.ts` | `LoginForm.service.ts` |
| API module | `<domain>.api.ts` | `motor.api.ts` |
| Feature / step folder | `kebab-case` | `motor-renewal/`, `steps/vehicle-details/` |

## Import Rules

```ts
// ✅ Good
import { Button, CustomText } from '@/shared/ui';
import { CustomLayout } from '@/shared/layout';
import { NewMotorQuotation, MotorCoverageIncludesList } from '@/features/motor-new';

// ❌ Bad — deep import into another feature
import MotorCoverageIncludesList from '@/features/motor-new/components/MotorCoverageIncludesList/MotorCoverageIncludesList';

// ❌ Bad — shared importing a feature
// inside shared/components/...
import { textSize } from '@/features/profile';
```

## State Management

| State type | Tool |
|---|---|
| Server data (quotes, policies, lookups) | API modules in `features/*/api/` (TanStack/RTK Query later) |
| Global client state | Redux slices in `features/*/store` (one feature) or `shared/store` (app-wide), combined in `app/store/reducers` |
| Form state | Formik + yup, inside step hooks |
| Local UI state | `useState` in the component |

## Redux access from shared/ and features/

```ts
import { RootState, AppDispatch, storeState, storeDispatch } from '@/shared/store/root';
const lang = useSelector((state: RootState) => state.Language);
```

`RootState` is an empty interface in `shared/store/root.ts` that `app/store/reducers/index.ts` fills in with
every slice (TypeScript module augmentation). `app/store/StoreConfig.ts` calls `registerStore(store)` and
`index.js` imports it first, so the store exists before any other module uses it.
A new slice: put it in `features/<name>/store/` (or `shared/store/`), then add it to `app/store/reducers/index.ts`.

## Known debt

- **`shared/` components calling APIs** (`OTPModal`, `PhoneNumberInput` use `shared/api`).
  Should receive callbacks via props instead.
- **`medical` and `medical-mednet`** are near-identical copies — merge into one feature with a config.
- **`shared/components/OCR`** is fully commented out but still imported by the form builders' `OCRField`.
- **`shared/store/shop/`** holds the remaining legacy e-commerce slices (CategoryItems, ProductDetails).
- **SSL pinning is not active.** `shared/lib/security/sslPinning.ts` (`setupSslPinning`, pins for
  solidarity.com.jo) exists but is never called. Call it once at startup in `app/App.tsx` after testing
  against prod and UAT.
- **Fonts are not linked natively.** `typography.ts` uses `Almarai-Regular`, but there is no `.ttf` in
  `android/app/src/main/assets/fonts` and no `UIAppFonts` in iOS, so the system font is used.
  The file is in `src/assets/fonts/`; link it with a `react-native.config.js` (`assets: ['./src/assets/fonts']`)
  and `npx react-native-asset`.
- **`shared/lib/deepLinks.ts`** navigates to `OrderTrackingScreen`, which is not a registered route.
- **Google Sign-In is never configured** (`GoogleSignin.configure` was in an unused hook, removed).
- **tsc reports 50 errors** that existed before the restructure (types of 3rd-party libs, old navigation members, ...).
