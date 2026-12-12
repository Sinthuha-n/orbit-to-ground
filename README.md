# Orbit to Ground

**IN3210 – Mobile Applications Development — Assignment 2 (Build Your Own Discovery App)**
- **Student Index:** `234197U`
- **Domain:** Space & Science (NASA Earth Observation Imagery)
- **Required Twist:** Personal Notes & Photos ("From Orbit" vs "From Ground" Field Journal)
- **Repository:** https://github.com/Sinthuha-n/orbit-to-ground

---

## 📱 Application Screenshots

### 1. Authentication

**Login Screen**

![Login Screen](screenshots/01-login.jpeg)

**Registration Screen**

![Registration Screen](screenshots/08-registration.jpeg)

### 2. NASA Earth Observation
![Home Screen](screenshots/02-Home.jpeg)

![Observation Details](screenshots/03-details.jpeg)

### 3. Favourites
![Favourites Screen](screenshots/04-favourites.jpeg)

### 4. Personal Notes & Photos
![Ground Journal](screenshots/05-ground-journal.jpeg)

![Camera and Gallery](screenshots/06-camera-gallery.jpeg)

### 5. Permission Handling
![Permission Denied](screenshots/07-permission-denied.jpeg)

## 1. Project Overview

**Orbit to Ground** is a cross-platform mobile application built with **React Native**, **Expo (SDK 58)**, and **TypeScript** that pairs orbital Earth photography from NASA with ground-level personal field observations.

Users authenticate with DummyJSON, browse and search NASA's Earth imagery directly on the Home screen, inspect full-resolution observation records on the Details screen, save favourites per account, and attach a personal **"From Ground"** field note (up to 300 characters) and ground comparison photo (camera or gallery) to any favourited observation.

---

## 2. Feature Overview

- **Authentication & Session Management**: Login and simulated registration against DummyJSON, input validation, hardware-backed token storage (`expo-secure-store`) on iOS/Android, automatic session restoration with token refresh, and safe logout.
- **NASA Earth Discovery (Home)**: Personalised welcome header, search bar, topic filter chips (`river delta`, `glacier`, `coral reef`, `volcano`, `aurora`), pull-to-refresh, and loading/error/retry/empty states.
- **Typed Observation Details**: Navigates via `/details/[nasaId]` passing only the `nasaId` string; independently fetches high-resolution imagery and metadata via RTK Query.
- **User-Scoped Favourites**: Add/remove favourites from Home or Details, persisted per user ID in `AsyncStorage` with race-condition protection on account switching.
- **Personal Notes & Photos (Twist)**: Attach a 300-character field note and a ground comparison photo (via camera or gallery) to any favourite. Photos are copied into durable app-owned storage (`expo-file-system`), superseded/removed photos are cleaned up from disk, and unfavouriting an item with journal data prompts a confirmation alert.
- **Bonus Feature (Accessible Reanimated Interaction)**: Smooth spring/timing animation on the favourite heart button (`src/features/favourites/components/favourite-button.tsx`) that respects `useReducedMotion()`.

---

## 3. Technology Stack

| Layer | Technology |
|---|---|
| Framework | React Native `0.88.2`, Expo SDK `58` (`~58.1.3`), React `19.3.0` |
| Language | TypeScript (`~6.0.3`, strict mode) |
| Navigation | Expo Router (`~58.1.0`) with typed routes |
| State & API | Redux Toolkit (`^2.15.0`) + RTK Query + `react-redux` (`^9.3.1`) |
| Secure Token Storage | `expo-secure-store` (`~58.0.4`) |
| Local Persistence | `@react-native-async-storage/async-storage` (`2.2.0`), `expo-file-system` (`~58.0.18`) |
| Media & Permissions | `expo-image-picker` (`~58.0.10`), `expo-image` (`~58.0.19`), `expo-linking` |
| Animations & Icons | `react-native-reanimated` (`4.7.1`), `@expo/vector-icons` (Feather) |
| Testing & Quality | `jest`, `jest-expo`, `@types/jest`, ESLint `9` (`eslint-config-expo`) |

---

## 4. Prerequisites & Setup

### Prerequisites
- Node.js 18+ (verified on Node v24.14.0)
- npm
- Expo Go app on a physical Android/iOS device, or Android Emulator / iOS Simulator

### Installation
```bash
git clone https://github.com/Sinthuha-n/orbit-to-ground.git
cd orbit-to-ground
npm install
```

### Running the Application
```bash
npx expo start --clear
```
- **Android**: Press `a` in the Expo CLI (or run `npm run android`), or scan the QR code in Expo Go.
- **iOS**: Press `i` in the Expo CLI (or run `npm run ios`), or scan the QR code with the Camera app for Expo Go.
- **Web**: Press `w` in the Expo CLI (or run `npm run web`). *Note: Camera capture and hardware SecureStore/FileSystem are native-oriented; see Known Limitations.*

### Demo Login Credentials (DummyJSON)
- **Primary Demo Account**: `emilys` / `emilyspass`
- **Secondary Demo Account (for account-isolation testing)**: `michaelw` / `michaelwpass`

---

## 5. NASA API Selection & Justification

- **API**: [NASA Image and Video Library API](https://images-api.nasa.gov/)
  - Search endpoint: `GET https://images-api.nasa.gov/search?q=<query>&media_type=image`
  - Asset manifest fallback: `GET https://images-api.nasa.gov/asset/<nasa_id>`
- **Why it fits Space & Science**:
  1. Requires no API key and works reliably without quota friction during evaluation.
  2. Provides authentic astronaut and satellite Earth-science photography (river deltas, glaciers, volcanoes, coral reefs) with center attribution and creation dates.
  3. Every record has a stable `nasa_id`, making it ideal for typed `/details/[nasaId]` routing and per-user favourites storage.
  4. Two-stage asset resolution (`search` links + `asset/{nasa_id}` manifest fallback) ensures high-resolution HTTPS images even when initial search links are sparse.

---

## 6. Architecture & Feature-Based Folder Structure

```text
src/
├── app/                              # Expo Router file-based screens (thin route layer)
│   ├── _layout.tsx                   # Root provider, session restoration, route guard
│   ├── (auth)/
│   │   ├── login.tsx                 # DummyJSON sign-in screen
│   │   └── register.tsx              # Simulated registration screen
│   ├── (tabs)/
│   │   ├── index.tsx                 # Home: welcome header + search/filter + NASA cards
│   │   └── favourites.tsx            # Saved per-user observations & journal previews
│   └── details/
│       └── [nasaId].tsx              # Typed route: From Orbit details + From Ground journal
├── features/
│   ├── auth/
│   │   ├── hooks/use-auth-session.ts
│   │   ├── services/secure-storage.ts
│   │   ├── store/auth-api.ts
│   │   ├── store/auth-slice.ts
│   │   └── types/auth.ts
│   ├── observations/
│   │   ├── components/observation-card.tsx
│   │   ├── services/nasa-api.ts
│   │   └── types/nasa.ts
│   ├── favourites/
│   │   ├── components/favourite-button.tsx
│   │   ├── hooks/use-favourites.ts
│   │   ├── services/favourites-storage.ts
│   │   ├── store/favourites-slice.ts
│   │   └── types/favourites.ts
│   └── journal/
│       ├── components/ground-journal-editor.tsx
│       └── services/photo-storage.ts
├── components/                       # Shared themed UI & tab wrappers
├── constants/theme.ts                # Colors, Spacing, Fonts, MinTouchTarget tokens
├── hooks/                            # Theme & hydration-safe color scheme hooks
├── store/index.ts                    # Redux Toolkit store combining slices & RTK Query APIs
└── types/css.d.ts                    # CSS / CSS Module declarations for TypeScript
```

---

## 7. State Management, Auth & Three-Tier Persistence

1. **Redux Toolkit & RTK Query**:
   - `nasaApi` caches NASA search results and individual `getImageDetails` queries by `nasaId`.
   - `authApi` handles DummyJSON `/auth/login`, `/auth/me`, `/auth/refresh`, and `/users/add` (simulated registration).
   - `authSlice` tracks authenticated user state and session restoration; `favouritesSlice` manages active user favourites and journal entries.
2. **Authentication & SecureStore (`src/features/auth/services/secure-storage.ts`)**:
   - On iOS and Android, `accessToken` and `refreshToken` are stored exclusively in `expo-secure-store` (never in `AsyncStorage`).
   - Logout calls `clearAuthTokens()` and `clearSession()`, and redirects via `router.replace('/(auth)/login')`.
3. **Favourites Persistence (`src/features/favourites/services/favourites-storage.ts`)**:
   - Saved per user under `orbit_favourites_user_<userId>` in `AsyncStorage`.
   - Account-switching safeguards check `store.getState().auth.user?.id` before committing async restores or journal edits, and `favouritesSlice` ignores actions whose `userId` does not match `activeUserId`.
4. **Photo & Note Persistence (`src/features/journal/services/photo-storage.ts`)**:
   - Notes are trimmed and capped at 300 characters (`journal.note`).
   - Temporary `expo-image-picker` URIs are copied into `${FileSystem.documentDirectory}orbit_ground_photos/user_<userId>/<nasaId>/`.
   - Replacing a photo deletes the superseded file after confirming the new file exists; unfavouriting removes the item's photo directory.
5. **Camera & Gallery Permissions (`src/features/journal/components/ground-journal-editor.tsx`)**:
   - Requests `requestCameraPermissionsAsync()` / `requestMediaLibraryPermissionsAsync()`.
   - If denied, presents an `Alert` explaining why permission is needed with an **Open Settings** button (`Linking.openSettings()`).
   - Cancelled selections exit cleanly without overwriting existing photos.

---

## 8. Key Decisions *(Flagged for Student Review)*

> **Student Review Note:** Please review each decision below to confirm you agree with the reasoning and can explain it in your demo video.

1. **Why Expo (SDK 58) & Expo Router were selected**:
   Expo provides unified native modules (`expo-secure-store`, `expo-image-picker`, `expo-file-system`, `expo-image`) without maintaining manual `ios/` and `android/` native projects, while Expo Router enforces file-based typed routes (`/details/[nasaId]`) that prevent broken navigation parameters.
2. **Why Redux Toolkit & RTK Query were selected**:
   RTK Query eliminates boilerplate `fetch` + `useEffect` loading/error state for both NASA and DummyJSON APIs and automatically caches observation details by `nasaId`. Redux slices (`authSlice`, `favouritesSlice`) keep Home, Details, and Favourites synchronized from a single source of truth.
3. **Why feature-based architecture was selected**:
   Grouping code under `src/features/{auth,observations,favourites,journal}` keeps route files in `src/app/` thin and separates UI components, hooks, Redux state, and storage services by domain rather than mixing unrelated concerns.
4. **Why SecureStore is used for tokens while AsyncStorage + FileSystem are used for favourites & journal**:
   Auth tokens are sensitive credentials and belong in hardware-backed `SecureStore` on native devices. Favourites and 300-character notes are non-sensitive structured JSON suited to user-scoped `AsyncStorage`, while ground photos are binary files copied to `FileSystem.documentDirectory` so OS cache cleanups do not break saved image URIs.
5. **How asynchronous account-switching safeguards work**:
   Both `useFavourites` (reading `store.getState().auth.user?.id` after async storage reads/writes) and `favouritesSlice` reducers (comparing `action.payload.userId` against `state.activeUserId`) reject stale async operations if the user logs out or switches accounts mid-flight.

---

## 9. Testing & Verification Results

### Commands
```bash
npm run lint                  # ESLint (0 errors, 0 warnings)
npx eslint . --max-warnings 0 # Strict lint check
npm run typecheck             # TypeScript strict check (tsc --noEmit)
npm test                      # Jest unit tests (jest --runInBand)
npm run test:coverage         # Jest coverage report
npm run test:legacy           # Legacy Node verification scripts
npx expo-doctor               # Expo SDK dependency & config health check
npm audit --omit=dev          # Production dependency security audit
```

### Actual Results (Verified)
- **ESLint (`npm run lint` / `npx eslint . --max-warnings 0`)**: **Passed** (0 errors, 0 warnings).
- **TypeScript (`npm run typecheck`)**: **Passed** (0 errors).
- **Jest (`npm test`)**: **Passed** — 4 test suites, **21 tests passed** (`__tests__/auth.test.ts`, `__tests__/nasa.test.ts`, `__tests__/favourites.test.ts`, `__tests__/journal.test.ts`).
- **Legacy Scripts (`npm run test:legacy`)**: **Passed** — all 3 scripts (`verify-auth.mjs`, `verify-nasa-mapping.mjs`, `verify-favourites.mjs`) passed (live network checks skipped when offline).
- **Expo Doctor (`npx expo-doctor`)**: **Passed** — **20/20 checks passed**.
- **Metro Bundle (`npx expo export --platform web`)**: **Passed** — bundled client (1274 modules) and server (1319 modules) cleanly.
- **Security Audit (`npm audit --omit=dev`)**: Patched `cross-spawn` (critical). **3 moderate** advisories remain in `minimatch` (via `@expo/fingerprint` → `expo`), which require a breaking downgrade to `expo@52.0.49` (`--force`) and therefore remain intentionally unforced.

---

## 10. Bonus Feature: Accessible Reanimated Interaction

- Implemented in `src/features/favourites/components/favourite-button.tsx`.
- Uses `react-native-reanimated` (`useSharedValue`, `useAnimatedStyle`, `withSequence`, `withSpring`, `withTiming`) to animate the heart icon smoothly when toggling favourites.
- Checks `useReducedMotion()` and disables scale animations when the user's system reduced-motion accessibility setting is active.

---

## 11. Known Limitations

- **Simulated Registration**: DummyJSON's `/users/add` endpoint simulates registration and does not persist new users on the server; users must sign in with existing DummyJSON credentials (e.g., `emilys` / `emilyspass`).
- **Web Platform Storage**: On web, `expo-secure-store` and `expo-file-system` are unavailable, so `secure-storage.ts` uses an in-memory fallback and `photo-storage.ts` returns the picked URI directly. Full hardware SecureStore and FileSystem persistence apply on native iOS/Android.
- **Physical Device / Emulator Media**: Camera capture (`launchCameraAsync`) and OS settings deep-linking (`Linking.openSettings()`) require a physical device or properly configured emulator.
- **npm Audit**: 3 moderate advisories remain in transitive `minimatch` under `expo` / `@expo/fingerprint` (build/CLI tooling, not runtime user-input parsing).

---

## 12. Screenshots

> **Status: Pending Capture** — Device/emulator screenshot capture is pending. See [`screenshots/README.md`](./screenshots/README.md) for the required filenames (`01-login.png` through `08-permission-denied.png`) and capture instructions.

| Screen | Expected File | Status |
|---|---|---|
| Login | `screenshots/01-login.png` | Pending device capture |
| Registration | `screenshots/02-registration.png` | Pending device capture |
| Home (NASA Feed) | `screenshots/03-home.png` | Pending device capture |
| Details (From Orbit) | `screenshots/04-details.png` | Pending device capture |
| Favourites | `screenshots/05-favourites.png` | Pending device capture |
| Ground Journal | `screenshots/06-ground-journal.png` | Pending device capture |
| Camera / Gallery | `screenshots/07-camera-gallery.png` | Pending device capture |
| Permission Denied | `screenshots/08-permission-denied.png` | Pending device capture |

---

## 13. Demo Video

- **Status:** Pending recording (see [`DEMO_GUIDE.md`](./DEMO_GUIDE.md) for the < 3-minute voice narration script and shot list).
- **Demo Video Link:** *Pending upload — add YouTube / Google Drive link before submission.*
