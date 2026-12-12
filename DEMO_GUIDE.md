# Video Demo Guide & Narration Script

**Module:** IN3210 – Mobile Applications Development — Assignment 2
**Student Index:** `234197U`
**Application:** Orbit to Ground (Space & Science • Personal Notes & Photos)
**Maximum Duration:** 3 minutes (180 seconds)
**Status:** Script ready — video **not yet recorded**.

---

## 0:00–0:10 — Introduce Application, Domain & Twist
- **Display on Screen:** App launch / Login screen (`src/app/(auth)/login.tsx`).
- **Source File (if showing):** `README.md` or `src/app/(auth)/login.tsx`
- **What to Say:**
  > "Hello, I am presenting **Orbit to Ground** for IN3210 Assignment 2, student index **234197U**. My assigned domain is **Space & Science** using NASA Earth imagery, and my required twist is **Personal Notes & Photos**."

---

## 0:10–0:25 — Login, Home & NASA Observation Cards
- **Display on Screen:**
  1. Enter `emilys` / `emilyspass` on Login and tap **Sign In**.
  2. Show the **Home** screen (`src/app/(tabs)/index.tsx`) with the personalised welcome header, topic chips (`river delta`, `glacier`), and NASA observation cards (`ObservationCard`).
- **Source File:** `src/app/(tabs)/index.tsx`
- **What to Say:**
  > "I sign in using DummyJSON credentials. After authentication, the Home screen greets me by name and displays live NASA Earth observation cards with search and topic filters."

---

## 0:25–0:40 — Details & Add Favourite
- **Display on Screen:**
  1. Tap an observation card to open the Details screen (`src/app/details/[nasaId].tsx`).
  2. Show the high-resolution "From Orbit" image and metadata.
  3. Tap the **Heart** icon (`FavouriteButton`) to animate and add it to favourites.
- **Source File:** `src/app/details/[nasaId].tsx`
- **What to Say:**
  > "Tapping a card navigates to `/details/[nasaId]`, passing only the NASA ID. Details fetches the full-resolution record independently. Tapping the heart button triggers a smooth Reanimated spring animation and adds the observation to my favourites."

---

## 0:40–1:00 — Personal Note, Photo & Restart Persistence
- **Display on Screen:**
  1. Scroll to **From Ground • Personal Journal** (`GroundJournalEditor`).
  2. Attach a photo via **Take Photo** or **From Gallery**, type a note (showing the `300`-character counter), and tap **Save Note**.
  3. Force-close the app and relaunch; open the **Favourites** tab (`src/app/(tabs)/favourites.tsx`) and tap the saved item to show both note and photo persisted.
- **Source File:** `src/features/journal/components/ground-journal-editor.tsx`
- **What to Say:**
  > "In the From Ground journal, I attach a ground comparison photo and save a field note within the 300-character limit. After force-closing and relaunching the app, my favourite, note, and ground photo remain persisted in the Favourites tab and Details screen."

---

## 1:00–1:20 — Expo Router Navigation & Authentication
- **Display on Screen:** Open `src/app/_layout.tsx` and `src/app/details/[nasaId].tsx` in your editor.
- **Functions / Code Blocks to Explain:** `RootNavigationContent` (`useEffect` auth route guard, `isRestoringSession` check) and `useLocalSearchParams<{ nasaId?: string }>()` + `isValidNasaId`.
- **What to Say:**
  > "Navigation uses Expo Router. In `src/app/_layout.tsx`, `RootNavigationContent` restores the session on launch before rendering and redirects unauthenticated users to `/(auth)/login`. In `src/app/details/[nasaId].tsx`, we validate the typed `nasaId` route parameter instead of passing raw objects."

---

## 1:20–1:40 — Redux Toolkit & RTK Query API Integration
- **Display on Screen:** Open `src/store/index.ts`, `src/features/observations/services/nasa-api.ts`, and `src/features/favourites/store/favourites-slice.ts`.
- **Functions / Code Blocks to Explain:** `nasaApi` (`getEarthImagery`, `getImageDetails` with `asset/` fallback) and `favouritesSlice` (`activeUserId` guard).
- **What to Say:**
  > "In `src/store/index.ts`, Redux Toolkit combines `nasaApi`, `authApi`, `authSlice`, and `favouritesSlice`. In `nasa-api.ts`, `getImageDetails` fetches the record by `nasaId` and falls back to the NASA `asset/` manifest if search links are sparse."

---

## 1:40–2:00 — SecureStore, AsyncStorage & FileSystem
- **Display on Screen:** Open `src/features/auth/services/secure-storage.ts`, `src/features/favourites/services/favourites-storage.ts`, and `src/features/journal/services/photo-storage.ts`.
- **Functions / Code Blocks to Explain:** `saveAuthTokens`, `getFavouritesStorageKey`, and `saveGroundPhoto`.
- **What to Say:**
  > "We separate storage into three tiers: `secure-storage.ts` stores JWT tokens in hardware `SecureStore`; `favourites-storage.ts` scopes favourites JSON by `orbit_favourites_user_<userId>` in `AsyncStorage`; and `photo-storage.ts` copies picker images into `FileSystem.documentDirectory` and cleans up replaced files."

---

## 2:00–2:30 — Personal Notes & Photos Implementation
- **Display on Screen:** Open `src/features/journal/components/ground-journal-editor.tsx` and `src/features/favourites/hooks/use-favourites.ts`.
- **Functions / Code Blocks to Explain:** `handleTakePhoto` / `handleChooseFromGallery` (permission check + `Linking.openSettings()`), `saveJournalEntry`, and `removeFavourite` (`Alert.alert` confirmation when `hasJournalEntry` is true).
- **What to Say:**
  > "In `ground-journal-editor.tsx`, camera and gallery permissions are requested explicitly with an Open Settings fallback if denied. `use-favourites.ts` verifies `store.getState().auth.user?.id` before committing async edits to prevent cross-account leaks, and warns before unfavouriting an item with journal data."

---

## 2:30–2:50 — Jest Tests, Code Quality & Bonus Animation
- **Display on Screen:** Terminal showing `npm test` and `npx eslint . --max-warnings 0`, plus `src/features/favourites/components/favourite-button.tsx`.
- **Functions / Code Blocks to Explain:** `FavouriteButton` (`useReducedMotion`, `withSequence`, `withSpring`) and the 4 Jest suites in `__tests__/`.
- **What to Say:**
  > "For quality, we have 4 Jest test suites with 21 passing tests covering auth, NASA mapping, favourites, and journal persistence, alongside zero ESLint warnings and strict TypeScript. For the bonus feature, `FavouriteButton` uses Reanimated spring animations while respecting `useReducedMotion()`."

---

## 2:50–3:00 — Conclusion
- **Display on Screen:** GitHub repository (`https://github.com/Sinthuha-n/orbit-to-ground`) or Home screen.
- **What to Say:**
  > "That completes Orbit to Ground for IN3210 Assignment 2. All source code, tests, and documentation are available in the GitHub repository. Thank you!"
