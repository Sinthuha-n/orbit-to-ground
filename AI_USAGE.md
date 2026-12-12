# AI Usage Documentation

**Module:** IN3210 – Mobile Applications Development — Assignment 2
**Student Index:** `234197U`
**Application:** Orbit to Ground (Space & Science • Personal Notes & Photos)
**Deadline:** 13 December 2026, 11:59 PM

---

## 1. AI Tools Used

- **Antigravity AI Coding Assistant** (assisted with code inspection, refactoring, test authoring, and documentation).
- Prior feature scaffolding was also assisted by AI coding tools as recorded in earlier commits.

---

## 2. Tasks Assisted by AI

1. **ESLint v9 & React Hooks Compliance**:
   - Diagnosed `react-hooks/set-state-in-effect` and `react-hooks/refs` errors reported by ESLint 9.39.5.
   - Refactored `ground-journal-editor.tsx`, `use-color-scheme.web.ts`, and `use-favourites.ts` without disabling lint rules.
2. **TypeScript Configuration**:
   - Added `src/types/css.d.ts` for `.module.css` and `.css` imports and configured Jest types in `tsconfig.json`.
3. **Expo SDK 58 Alignment & Security Audit**:
   - Ran `npx expo install --fix`, `npx expo-doctor`, and `npm audit fix` to align SDK 58 dependencies and patch `cross-spawn`.
4. **Jest Test Suite Implementation**:
   - Configured `jest.config.js` with `jest-expo` and wrote 4 unit test suites (21 tests) in `__tests__/`.
5. **Home Screen Integration & Feature-Based Refactoring**:
   - Consolidated NASA discovery cards into `src/app/(tabs)/index.tsx` and reorganized modules under `src/features/{auth,observations,favourites,journal}`.
6. **Documentation & Compliance**:
   - Updated `README.md`, `DEMO_GUIDE.md`, and `ASSIGNMENT_COMPLIANCE.md`.

---

## 3. How AI-Generated Code Was Reviewed

Every change was reviewed against:
- **TypeScript strict mode** (`npm run typecheck`) — ensuring no `any` bypasses or `@ts-ignore` directives were introduced.
- **ESLint strict rules** (`npx eslint . --max-warnings 0`) — ensuring zero errors and zero warnings.
- **Automated tests** (`npm test` and `npm run test:legacy`) — verifying actual reducer, storage, validation, and mapping behavior.
- **Metro bundling** (`npx expo export --platform web`) — verifying all imports and platform-specific `.web.tsx` files resolve cleanly.

---

## 4. Genuine Examples of Corrections Applied During This Session

### Example 1: Replacing `useRef` Render-Time Mutation in `use-favourites.ts`
- **Problem**: Earlier AI-generated code in `src/features/favourites/hooks/use-favourites.ts` wrote `activeUserIdRef.current = userId` directly during render to guard async `restoreForUser` and `saveJournalEntry` calls, which triggered ESLint's `react-hooks/refs` error.
- **Correction**: Removed `activeUserIdRef` and instead read `store.getState().auth.user?.id ?? null` directly inside the async callbacks, and read `store.getState().favourites.items` after dispatching updates so rapid operations do not persist stale closure state.
- **Verification**: Verified with `npx eslint . --max-warnings 0` (0 errors) and `__tests__/favourites.test.ts` + `__tests__/journal.test.ts` (all tests passing).

### Example 2: Fixing `immer` ESM Resolution in Jest (`jest.config.js`)
- **Problem**: Initial `jest` run failed on 3 of 4 suites with `Must use import to load ES Module: node_modules/immer/dist/immer.legacy-esm.js` because `jest-expo`'s default `transformIgnorePatterns` did not transform `@reduxjs/toolkit` and `immer`.
- **Correction**: Updated `transformIgnorePatterns` in `jest.config.js` to include `@reduxjs/toolkit|immer|react-redux` and added `"types": ["jest"]` to `tsconfig.json`.
- **Verification**: Re-ran `npm test` (4/4 suites, 21/21 tests passing) and `npm run typecheck` (0 errors).

### Example 3: Replacing `useEffect` State Sync in `ground-journal-editor.tsx` & `use-color-scheme.web.ts`
- **Problem**: Both files used `useEffect(() => setState(...), [...])`, triggering `react-hooks/set-state-in-effect` and potential extra render passes.
- **Correction**: Updated `use-color-scheme.web.ts` to use `useSyncExternalStore` with separate client (`true`) and server (`false`) snapshots, and updated `ground-journal-editor.tsx` to adjust state conditionally during render when `syncKey` (`userId:nasaId`) or `currentJournal` changes.
- **Verification**: Verified with `npx eslint . --max-warnings 0` and `npx expo export --platform web`.

---

## 5. Student Responsibility Statement

I understand that I am solely responsible for all code, architectural decisions, tests, and documentation submitted in this repository. I have reviewed the Key Decisions and implementation details so I can explain them accurately during evaluation and in the demo video.
