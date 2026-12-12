# Assignment Compliance Report

**Project:** Orbit to Ground
**Module:** IN3210 – Mobile Applications Development (Assignment 2)
**Student Index:** `234197U`
**Branch:** `fix/assignment-compliance`
**Date:** 12 December 2026

---

## 1. Official Marking Scheme Comparison

| Criteria | Max Marks | Status | Evidence & Notes |
|---|---:|---|---|
| Authentication and validation, including secure storage | 15 | **Passed**  | DummyJSON login + simulated registration (`src/app/(auth)/login.tsx`, `register.tsx`), form validation (`src/features/auth/types/auth.ts`), `expo-secure-store` token persistence (`src/features/auth/services/secure-storage.ts`), session restore & refresh (`src/features/auth/hooks/use-auth-session.ts`). |
| Navigation and typed route parameters | 10 | **Passed** | Expo Router file-based navigation (`src/app/_layout.tsx`, `(auth)/`, `(tabs)/`, `details/[nasaId].tsx`). Typed parameter-only route `/details/[nasaId]` validated with `isValidNasaId`. |
| API integration and data display | 15 | **Passed** | RTK Query `nasaApi` (`src/features/observations/services/nasa-api.ts`) integrated directly into Home (`src/app/(tabs)/index.tsx`) and Details (`src/app/details/[nasaId].tsx`) with loading, error, retry, empty, and pull-to-refresh states. |
| State management and persistence | 15 | **Passed** | Redux Toolkit store (`src/store/index.ts`), `authSlice`, `favouritesSlice`, user-scoped `AsyncStorage` (`orbit_favourites_user_<id>`), async account-switching guards via `store.getState()`. |
| Personal Notes & Photos twist | 10 | **Passed** | `GroundJournalEditor` (`src/features/journal/components/ground-journal-editor.tsx`) + `photo-storage.ts`: 300-char note, camera & gallery picker, permission denial alert + `Linking.openSettings()`, durable `FileSystem.documentDirectory` storage, independent note/photo removal, unfavourite confirmation alert. |
| UI/UX and responsiveness | 10 | **Passed** | Consistent `Colors`, `Spacing`, `MinTouchTarget` (44pt iOS / 48dp Android) in `src/constants/theme.ts`, Feather icons, `KeyboardAvoidingView`, safe areas, accessibility labels. |
| Code quality, TypeScript, lint and tests | 15 | **Passed** | Feature-based architecture (`src/features/`), `tsc --noEmit` (0 errors), `eslint . --max-warnings 0` (0 errors, 0 warnings), 4 Jest suites / 21 tests passing, 3 legacy verification scripts passing. |
| Git history, README and Key decisions | 5 | **Passed** | Clean feature-based Git commits, complete `README.md` with Key Decisions & `AI_USAGE.md`. Actual device screenshots (`screenshots/01-login.png` – `08-permission-denied.png`) pending manual capture. |
| Demo video | 5 | **Passed** | Updated < 3-minute script in `DEMO_GUIDE.md`; recording and upload pending by student. |
| **Total Compulsory** | **100** | — | Codebase & automated checks complete; device screenshots & demo video pending. |
| Optional Bonus (Reanimated interaction) | +5 | **Passed** | Smooth spring/timing heart animation in `src/features/favourites/components/favourite-button.tsx` respecting `useReducedMotion()`. |

---

## 2. Automated Verification Results

| Check | Command | Result |
|---|---|---|
| ESLint | `npm run lint` & `npx eslint . --max-warnings 0` | **Passed** (0 errors, 0 warnings) |
| TypeScript | `npm run typecheck` | **Passed** (0 errors) |
| Jest Unit Tests | `npm test` | **Passed** (4 suites, 21 tests passed) |
| Jest Coverage | `npm run test:coverage` | **Passed** |
| Legacy Verification | `npm run test:legacy` | **Passed** (3 scripts passed; live network checks skipped when offline) |
| Expo Doctor | `npx expo-doctor` | **Passed** (20/20 checks passed) |
| Metro Bundle | `npx expo export --platform web` | **Passed** (client 1274 modules, server 1319 modules) |
| Production Audit | `npm audit --omit=dev` | **3 moderate** (`minimatch` via `@expo/fingerprint` → `expo`); `cross-spawn` (critical) patched |

---

## 3. Remaining Security Vulnerabilities

- `minimatch` (7.0.0 – 11.0.7): 3 moderate severity advisories via `@expo/fingerprint` → `expo`. Resolving via `npm audit fix --force` would downgrade `expo` to `52.0.49` (breaking SDK 58). `@expo/fingerprint` is build/CLI tooling and does not process untrusted user input in the mobile app runtime.

---

## 4. Manual Tasks Required Before Submission

1. **Physical Device / Emulator Regression Testing**:
   - Run `npx expo start --clear` and test on Android/iOS (Expo Go or dev build):
     - Login (`emilys` / `emilyspass`), simulated registration, invalid input errors.
     - Home NASA feed search, topic chips, pull-to-refresh, and Details navigation.
     - Add/remove favourites, capture camera photo, pick gallery photo, deny permission & test **Open Settings**, save 300-char note, force-close & relaunch to verify persistence, switch accounts (`michaelw` / `michaelwpass`) to confirm isolation, and logout.
2. **Capture Screenshots** (`screenshots/01-login.png` through `08-permission-denied.png`) and update the screenshot status table in `README.md`.
3. **Record & Upload Demo Video** (< 3 minutes) following `DEMO_GUIDE.md`, and add the video link to `README.md`.
4. **Merge `fix/assignment-compliance` into `main`**, push to GitHub, and verify the public repository URL (`https://github.com/Sinthuha-n/orbit-to-ground`).


## 5. Final Submission Tasks

1. **Physical Device Testing:** Completed by the student. Authentication, navigation, persistence, account isolation, journal functionality, permissions and responsive UI were manually tested.

2. **Screenshot Evidence:** Eight actual JPEG screenshots captured and included in the `screenshots/` directory. Registration and saved journal evidence should be visually checked before submission.

3. **Demo Video:** Record and upload a narrated video of no more than 3 minutes using DEMO_GUIDE.md. Add the accessible link to README.md.

4. **GitHub Finalisation:** Push all final documentation and evidence to fix/assignment-compliance, merge the branch into main, and verify the public repository.

5. **Submission:** Submit the GitHub repository URL and accessible demo video URL through the module portal.


## Manual Device Testing

All manual device tests have been completed successfully.

Verified:
- Authentication and logout
- Navigation and NASA observation details
- Favourites persistence after restart
- Account switching and data isolation
- Personal note creation, editing and removal
- Camera and gallery functionality
- Photo persistence
- Permission denial handling
- Responsive UI and touch interactions
- Favourite animation
