# Decision log — Character Catalog (Task 2)

## 2026-12-18 — Router choice

- **Did:** Chose the router for the app (no code yet).
- **Options considered:** React Router vs TanStack Router. Criteria: API for nested layouts / path params / search params, data-loading model, bundle & learning cost, how the choice pairs with later state/query choices. Reading: `docs/router.md` (Getting Started, API Reference), TanStack Router official docs.
- **Decision & justification:** TanStack Router — "loading is tied to the URL, cancelling stale requests is built in, each route has its own error handling, and the router calls the route's loader before showing the page and manages loading itself."
- **Concepts explained:** What a route loader is; that the router choice pairs with later state/query library choices.
- **TODO:** Confirm what is specific to TanStack vs React Router data mode (several listed features exist in both). Next: code-based vs file-based route definition.

## 2026-12-18 — Router choice revised: React Router (data mode)

- **Did:** Student switched from TanStack Router to React Router in data mode (no code yet). Supersedes the previous entry.
- **Options considered:** React Router vs TanStack Router (criteria as above); for React Router, data mode (`createBrowserRouter`, loaders/actions, `errorElement`) vs declarative mode (`<BrowserRouter>`, fetching in components). Reading: `docs/router.md` → Getting Started and the data-router links.
- **Decision & justification:** React Router, data mode.
  - _Router:_ "There is course theory for it, and it's more common in projects and job listings. TanStack is stronger at typing search params out of the box — I'll compensate with my own function that parses and validates `page` and `search` from the URL."
  - _Data mode:_ "Loading and errors live in the routes (`loader`, `useNavigation`, `errorElement`), not in every component, so components stay simpler. A loader can be tested as a plain function, without rendering. The cost is new concepts, and I've budgeted time for them."
- **Concepts explained:** Loader-based route loading, per-route error handling and request cancellation (`request.signal`) also exist in React Router data mode.
- **TODO:** Write and unit-test the `page`/`search` parse-and-validate function. Next decision: URL schema for page, selected item and search.

## 2026-12-18 — URL schema

- **Did:** Chose the URL schema for page, selected item and search (no code yet).
- **Options considered:** (1) everything in query (`/?page=2&search=rick&details=5`); (2) detail in the path, the rest in query (`/character/5?page=2&search=rick`); (3) everything in the path (`/2/5`), search in query. Criteria: detail as a nested route rendered via `Outlet`, what "close" does to `page`/`search`, shareable links and back/forward, resetting page on a new search, parent loader revalidation (`shouldRevalidate`). Reading: `docs/router.md` → Basic Routing, Hooks (`useSearchParams`, `useParams`).
- **Decision & justification:** Option 2 — "Option 1 doesn't satisfy the 'route with a param' requirement, option 3 makes resetting the page harder; option 2 covers every point, its only cost is not losing `page` and `search` when the detail is closed."
- **Concepts explained:** Path params vs search params; how each schema maps onto nested routes.
- **TODO:** Make links to the detail and the close control carry the current query string. Decide whether the list loader should re-run when only the detail changes (`shouldRevalidate`).

## 2026-12-18 — Route tree plan

- **Did:** Student sketched the route tree (no code yet): root `/` Layout (header + nav, `Outlet` #1, `errorElement: RootError`) → pathless `CharactersPage` (list + pagination + search, `Outlet` #2, loader reads `page` (default 1) and `search` from `request.url`, `errorElement: ListError`) → `index` (nothing selected) and `character/:id` → `CharacterDetail` (loader reads `id` from `params`, `errorElement: DetailError` for load errors / not found, list stays); siblings `about` → `AboutPage`, `*` → `NotFound` inside Layout.
- **Options considered:** n/a — planning step that implements the URL schema decision above.
- **Decision & justification:** Student's own plan — errors are scoped per route so navigation stays visible on a list error, and the list stays visible on a detail error; 404 renders inside Layout so navigation is visible.
- **Concepts explained:** Pathless layout routes, index routes, nested `errorElement` scoping.
- **Review answers (student):** (1) a shared `Loader` UI component, shown by `CharactersPage` (stays on screen while the detail loads), which learns about loading via `useNavigation()`; (2) opening a detail doesn't re-run the list loader (query unchanged); changing page re-runs both list and detail loaders — the detail one can be skipped with `shouldRevalidate`; (3) `?page=abc` → page 1, `?page=999` → 404 from the API, `/character/abc` → 404 "not found" without a request; (4) no `index` route needed — `Outlet` #2 renders nothing when no child matches.
- **TODO:** Keep the URL matching the visible page for invalid `page` (redirect vs silently show page 1). Distinguish list vs detail loading in `useNavigation()`. Handle an empty search result (the API answers 404 for "no matches"). Next: install `react-router`, implement router + Layout + `Outlet` + stub pages.

## 2026-12-18 — Edge cases: invalid page, detail loading, empty search

- **Did:** Decided how three edge cases behave (no code yet).
- **Options considered:** Invalid `page`: silently show page 1 vs `redirect` to `?page=1` from the loader (criterion: the URL must always match the visible page). Detail vs list loading: what in `useNavigation()` tells them apart (`navigation.location`). Empty search (API answers 404): show `ListError` vs a "nothing found" state.
- **Decision & justification:**
  - _Missing / invalid `page` (`/`, `/?page=abc`):_ list loader `redirect`s to `?page=1` — "by the requirement, `page` is always in the URL and matches the visible page."
  - _Out of range (`/?page=999`) or no matches:_ list loader turns the API 404 into one message "No such page / nothing found" — student chose not to tell the two cases apart.
  - _`/character/abc`:_ detail loader sees a non-numeric `id` and throws 404 without calling the API → `DetailError` "Character not found", the list stays.
  - _Detail vs list loading:_ first idea `pathname.startsWith('/character/')` (wrong when changing page with a detail open); revised to comparing `navigation.location.pathname` with the current `location.pathname`.
- **Concepts explained:** `redirect` from a loader; `navigation.location` as the pending destination vs the current `location`.
- **TODO:** Check the detail-loading condition when closing a detail (`/character/5` → `/`).

## 2026-12-19 — Router + Layout (Feature 2, first slice)

- **Did:** Student installed `react-router` and wrote the first slice: route config in `src/routes.tsx` (separate module so tests can reuse it), `createBrowserRouter` + `RouterProvider` in `main.tsx`, `Layout` with `NavLink`s and `Outlet`, stub pages (`CharactersPage` with its own `Outlet`, `CharacterDetail`, `AboutPage`, `NotFound`, `RootError`). `pnpm lint`, `pnpm format` and `tsc --noEmit` are clean; `pnpm test` did not run — the Vitest worker timed out before any test file ran.
- **Options considered:** n/a — implements the route tree plan above.
- **Decision & justification:** Route config kept in its own module (planned reuse with `createMemoryRouter` in tests).
- **Concepts explained:** Correction to the route tree review: a pathless layout route only matches through a child, so without `{ index: true }` the path `/` would not render `CharactersPage` at all. The earlier answer (4) "no `index` route needed" was wrong, and the coach missed it at the time. The student's code keeps the index route.
- **TODO:** Investigate the Vitest worker timeout. Replace or remove the starter `App.tsx` / `App.test.tsx` (no longer rendered). `RootError`: use `useRouteError` and add a way back. Check `NavLink` active state on `/character/:id`.

## 2026-12-19 — Router slice review follow-ups

- **Did:** Student answered the review questions on the first router slice (no code changes yet).
- **Options considered:** `RootError`: how to tell what failed (`useRouteError`). `NavLink` active state on `/character/:id` (`end` prop, how `NavLink` matches). Starter `App.tsx` / `App.test.tsx`: remove vs repurpose.
- **Decision & justification:**
  - _Index route:_ student verified it — without it the pathless `CharactersPage` has no child that matches `/`, so it doesn't render.
  - _`RootError`:_ tell errors apart by status (404) or with `instanceof`.
  - _`NavLink` "Characters":_ should be active on `/character/:id` — "it's the same section."
  - _Starter `App.tsx` / `App.test.tsx`:_ delete — "no longer needed."
- **Concepts explained:** `isRouteErrorResponse` (thrown `Response`, has `status`) vs `instanceof Error` (JS error); `NavLink` matching for `to="/"`.
- **TODO:** Choose how `RootError` lets the user leave the page. Implement the `NavLink` active state. Unit testing strategy decision before writing the replacement test. `pnpm test` result still to report (worker timeout).

## 2026-12-19 — Unit testing strategy

- **Did:** Chose the unit testing approach (no test code yet). Also settled two review follow-ups.
- **Options considered:** What to test with RTL vs as plain functions (loaders, `page`/`search` parsing); rendering routes in tests (real `routes` + `createMemoryRouter` with `initialEntries` vs rendering components one by one); network mocking (`vi.spyOn`/`vi.stubGlobal` on `fetch`, `vi.mock` of an API module, MSW). Reading: Vitest Mocking guide, RTL intro, React Router testing with `createMemoryRouter`.
- **Decision & justification:**
  - _Scope:_ RTL for everything the user sees — paging, the list, opening and closing a detail.
  - _Rendering:_ real `routes` + `createMemoryRouter`. Declined by student — chose it but gave no reason. Justification still owed.
  - _Network:_ MSW — "it intercepts requests by URL."
  - _`RootError`:_ navigation is not visible there, so `RootError` gets its own way back.
  - _`NavLink` active state:_ via the `className` callback.
- **Concepts explained:** An `errorElement` on the root route replaces the whole `Layout`.
- **TODO:** Install MSW (`msw/node` server in the Vitest setup). Decide whether loaders and the `page`/`search` parser also get plain-function tests. Check what `isActive` is on `/character/1`. `pnpm test` result still to report.

## 2026-12-19 — First routing tests

- **Did:** Student removed the starter `App.tsx` / `App.test.tsx`. Added `SelectCharacterHint` as the index route element ("Select a character to see details"). Wrote `src/routes.test.tsx`: a `renderAt(path)` helper (real `routes` + `createMemoryRouter` + `initialEntries`) and 4 tests — hint on `/`, About on `/about`, 404 on `/abc` with the back link to `/`, the About nav link. `pnpm test`: 4/4 pass (~6 s, the earlier worker timeout is gone). `format` and `tsc` clean; `lint` has 2 `jsx-no-useless-fragment` warnings (`SelectCharacterHint`, `CharacterDetail`).
- **Options considered:** n/a — implements the unit testing strategy above.
- **Decision & justification:** The index route now shows a hint instead of nothing (student's change to the earlier plan; no reason recorded).
- **Concepts explained:** —
- **TODO:** Fix the 2 lint warnings. `RootError` (`useRouteError` + way back) and the `NavLink` active state are still to do. The `/` tests will need updating once the list loader redirects to `?page=1`. Justification for `createMemoryRouter` with the real `routes` is still owed.

## 2026-12-20 — RootError and the Characters NavLink

- **Did:** Student implemented `RootError` with `useRouteError`: `isRouteErrorResponse` → status, `statusText` and string `data`; `instanceof Error` → `message`; otherwise "Unknown Error"; each branch has a link back to `/`. `Layout`: the "Characters" `NavLink` gets `active` when `isActive` or `useMatch('/character/:id')` matches. Tests: `renderAt` now creates `userEvent.setup()` and returns `{ router, user }`; new test "marks Characters as active on /character/1". Removed the useless fragments (lint warnings fixed). Current state: 1 of 5 tests fails ("opens the About page via the nav link" now starts at `/abc`), and `lint` + `tsc` fail on an unused `getByRole` import.
- **Options considered:** n/a — implements the `RootError` and `NavLink` decisions above.
- **Decision & justification:** `useMatch` added next to the `className` callback because `isActive` is false on `/character/:id` (student's implementation).
- **Concepts explained:** `userEvent.setup()` vs calling `userEvent` directly.
- **TODO:** Fix the failing test and the unused import. Decide how to test `RootError` (no route in `routes` throws yet). Justification for `createMemoryRouter` with the real `routes` is still owed.

## 2026-12-20 — Tests and lint green again

- **Did:** Student restored the About nav test to start at `/` and removed the unused `getByRole` import. `pnpm test` 5/5 pass, `lint`, `format` and `tsc` clean.
- **Options considered:** n/a — fix.
- **Decision & justification:** n/a — no decision in this step.
- **Concepts explained:** —
- **TODO:** `RootError` review questions still open (link vs heading order, mixed `<>`/`<div>`, `BackToLayout` naming, how to test it). Duplicated `'/character/:id'` pattern in `routes.tsx` and `Layout.tsx`. Next: API layer + list loader.

## 2026-12-20 — RootError tests and a shared character path

- **Did:** Student reworked `RootError`: heading first, link last, `<section>` everywhere, link renamed to `BackHomeLink`, `role="alert"` on two of the three branches. Added `src/pages/RootError.test.tsx`: a test-only `createMemoryRouter` with `errorElement: <RootError />` and 3 tests — an `Error` thrown in render, `data('Not found', { status: 404 })` thrown from a loader, a non-`Error` value thrown from a loader (with an explained `oxlint-disable-next-line no-throw-literal`); `console.error` is silenced with `vi.spyOn` + `restoreAllMocks`. Moved the detail path into `src/features/characters/paths.ts` (`CHARACTER_PATH`), used by both `routes.tsx` and `Layout.tsx`. `pnpm test` 8/8 pass, `lint`, `format` and `tsc` clean.
- **Options considered:** n/a — answers the open `RootError` review questions.
- **Decision & justification:** Test `RootError` through its own small route array, not the app `routes` (student's approach). One constant for the detail path so `routes` and `Layout` can't drift apart.
- **Concepts explained:** —
- **TODO:** `role="alert"` is missing on the `instanceof Error` branch. Explain why the tests silence `console.error`. Justification for `createMemoryRouter` with the real `routes` is still owed. Next: API layer + list loader plan.

## 2026-12-20 — API layer and list loader plan

- **Did:** Student planned the API layer and the list loader (no code yet).
- **Options considered:** Where `fetch` lives (separate API module vs inside the loader); what the loader returns in each case; where `signal` comes from. Reading: Rick & Morty API docs, React Router loader docs.
- **Decision & justification:**
  - _Types:_ `info` (`count`, `pages`, `next`, `prev`) and `results`. List needs `id`, `name`, `image`; detail adds `status`, `species`, `gender`, `origin.name`, `location.name`.
  - _API module:_ `getCharacters(page, search, signal)` and `getCharacter(id, signal)` — "the loader stays thin, API functions are reusable and tested separately. For MSW it makes no difference."
  - _Loader results:_ normal → list data; missing/invalid `page` → `redirect` to `page=1` keeping `search`; API 404 (empty search or page past the last) → empty list + "No characters found" — "not an error for the user"; 500 or no network → the list `errorElement`.
  - _`signal`:_ from the loader's `request.signal`, passed through the API function to `fetch`; React Router aborts stale requests itself.
  - _Silencing `console.error` in tests:_ "React logs the errors to the console, so I silenced them with this function."
- **Concepts explained:** —
- **TODO:** Decide how to get a typed value from `response.json()` without `any`. Decide how the API function reports "404" vs "other error" to the loader.

## 2026-12-20 — Typing API responses and reporting API errors

- **Did:** Chose how the API module types responses and reports errors (no code yet).
- **Options considered:** Typing `response.json()`: `as` cast vs a hand-written type guard (`value is ...` on `unknown`) vs a schema library (Zod/Valibot). Criteria: when a wrong API shape is noticed, amount of code, a new dependency for two endpoints, testability. Reading: TypeScript Handbook → Narrowing (type predicates). Reporting errors: return `null`/empty on 404 + throw otherwise vs always throw with a status (own error class or `Response`) vs a result object `{ ok, data } | { ok, status }`. Criteria: where "404 means empty" lives (API vs loader), how it fits `getCharacter(id)` where 404 means "not found", testability.
- **Decision & justification:**
  - _Typing:_ type guard — "`as` checks nothing, it only tells TypeScript 'trust me'. If the API returns a different shape, the error surfaces somewhere in the UI. A type guard checks the response on arrival, so the error is clear right away." (Justification added by the student after the choice.)
  - _Errors:_ always throw an error with a status; the loader decides what a 404 means — "404 means different things for the list (empty) and the detail (character not found), so whoever knows the context — the loader — should decide. The API stays the same for both functions." (Justification added by the student after the choice.)
  - _Error form:_ own `ApiError` class with `status` (vs `Response` / `data()` from React Router) — "the API layer doesn't depend on the router, and the loader decides whether a 404 becomes an empty list or 'character not found'."
- **Concepts explained:** `response.json()` returns `Promise<any>`.
- **TODO:** Next: types + type guards, API module, MSW setup in the Vitest setup file, API function tests (success, 404, 500, wrong shape).

## 2026-12-20 — Character types and type guards

- **Did:** Student wrote `src/features/characters/types.ts` (`CHARACTER_STATUSES` `as const` → `CharacterStatus` union; `Character` with `id`, `name`, `status`, `species`, `gender`, `image`; `CharacterListItem = Pick<Character, 'id' | 'name' | 'image'>`; `CharactersResponse` with `info.count`, `info.pages` and `results`) and `src/features/characters/guards.ts` (`isObject`, `isCharacterListItem`, `isCharacter` building on it, `isCharacterInfo`, `isCharactersResponse` with `results.every(isCharacterListItem)`), all taking `unknown` with no `as`. `lint`, `tsc`, `format` clean. No tests for the guards yet.
- **Options considered:** n/a — implements the type guard decision above.
- **Decision & justification:** Status checked against a const tuple so the type and the runtime check share one source.
- **Concepts explained:** —
- **TODO:** `origin.name` / `location.name` (planned for the detail) are not in `Character` yet. `info.next` / `prev` dropped — confirm pagination only needs `pages`. `gender` is a plain `string` while `status` is a union — decide. Unit tests for the guards.

## 2026-12-20 — Types review follow-ups

- **Did:** Student answered the types/guards review (code changes pending).
- **Options considered:** Whether to add `origin.name` / `location.name`; whether `info.next` / `prev` are needed; `status` union vs `gender` as `string`; naming the `info` type.
- **Decision & justification:**
  - _Detail fields:_ drop `origin` and `location`; the detail shows `status`, `species`, `gender` — "fewer nested checks, and that's enough for the detail to differ from the card."
  - _Pagination:_ only `pages` — "the current page comes from the URL, so 'next' shows if `page < pages`, 'previous' if `page > 1`; `next`/`prev` aren't needed."
  - _`status` vs `gender`:_ keep the union for `status` "if status affects display, e.g. a badge colour — then the list of values really matters"; `gender` stays `string`.
  - _`info`:_ extract `export interface CharactersInfo { count; pages }`; the guard becomes `value is CharactersInfo` — "more readable."
- **Concepts explained:** —
- **TODO:** Apply the `CharactersInfo` change. Where `isObject` should live (not answered yet). Unit tests for the guards. Then `ApiError` + API functions.

## 2026-12-20 — Guard tests

- **Did:** Student extracted `CharactersInfo` (guard is now `value is CharactersInfo`), moved `isObject` to `src/utils/is-object.ts` (answers "where should it live"), and wrote `src/features/characters/guards.test.ts`: `isCharacter` — valid, `null`, missing field, wrong type, unknown status; `isCharactersResponse` — valid, one invalid result, `info` without `pages`. `pnpm coverage`: 16/16 pass, `guards.ts` 91.3% statements (uncovered lines 32 and 41 — the non-object early returns of `isCharacterInfo` and `isCharactersResponse`). `lint`, `tsc`, `format` clean.
- **Options considered:** n/a — implements the review follow-ups above.
- **Decision & justification:** `isObject` lives in `src/utils` because nothing in it is character-specific.
- **Concepts explained:** Reading the coverage report (uncovered line numbers).
- **TODO:** Cover the two non-object early returns; `results` that is not an array. Next: `ApiError` + API functions + MSW.

## 2026-12-20 — Guard tests: full coverage

- **Did:** Student added `isCharactersResponse(null)` and `info: null` tests, covering both non-object early returns (the second one reached through `isCharactersResponse`, not by calling `isCharacterInfo` directly). `pnpm coverage`: 18/18 pass, 100% statements/branches/functions/lines. `lint`, `tsc`, `format` clean.
- **Options considered:** n/a — closes the coverage gaps from the previous review.
- **Decision & justification:** n/a — no decision in this step.
- **Concepts explained:** 100% coverage doesn't mean every case is tested (`results` not being an array is still unchecked).
- **TODO:** Optional: `results: {}` test; the `isObject([])` question. Next: `ApiError` + API functions + MSW.

## 2026-12-20 — ApiError

- **Did:** Student wrote `src/features/characters/api/ApiError.ts` (`extends Error`, `readonly status`, default message, `name = 'ApiError'`, fields assigned in the constructor body) and added `BASE_URL = 'https://rickandmortyapi.com/api/character'` to `paths.ts`. `lint`, `tsc` clean.
- **Options considered:** File name for the API functions: one file for both (e.g. `characters-api.ts`, `charactersApi.ts`, `api/index.ts`) vs one file per function (`getCharacters.ts`, `getCharacter.ts`). Criteria: consistency with existing file names (`ApiError.ts`, `is-object.ts`, `guards.ts`), finding a function by its file, imports from the loaders.
- **Decision & justification:** Pending — student asked "what's the best name"; options and criteria given, choice is theirs.
- **Concepts explained:** `erasableSyntaxOnly` forbids constructor parameter properties, hence the explicit field.
- **TODO:** Choose the API file name and a file naming convention. Is `ApiError` character-specific (where should it live)? Does `BASE_URL` belong in `paths.ts` next to route paths?

## 2026-12-20 — File naming convention

- **Did:** Student created `src/features/characters/api/characters-api.ts` for both API functions: `BASE_URL` moved here from `paths.ts`, `ApiError` moved to `src/utils/ApiError.ts`, a private `fetchJson(url, signal)` (network `TypeError` re-thrown with a friendly message and `cause`, other errors re-thrown, `!response.ok` → `ApiError(status)`, returns `unknown`), and `getCharacters(page, search, signal)` (`URLSearchParams`, `name` only when `search` is set, guard failure → `Error`). `getCharacter` not written yet.
- **Options considered:** See the previous entry (one file vs file per function; naming styles).
- **Decision & justification:** `characters-api.ts`, one file for both functions; convention: kebab-case for everything except components and classes (PascalCase). Declined by student — chose it but gave no reason. Justification still owed.
- **Concepts explained:** —
- **TODO:** `guards.ts` already fits; `ApiError.ts` fits (class). Next: write `getCharacters` / `getCharacter`, MSW setup, tests.

## 2026-12-20 — API layer without user-facing text

- **Did:** Student removed the try/catch that re-wrapped the network `TypeError` with a user message; `fetchJson` now lets `fetch` errors (network, abort) propagate as-is. Added `getCharacter(id, signal)` (`${BASE_URL}/${id}`, `isCharacter` guard). A shape mismatch in either function throws `Error(INVALID_RESPONSE_MESSAGE)` (exported constant). `tsc`, `lint` clean. No API tests / MSW yet.
- **Options considered:** Where user-facing error text lives: API layer vs the `errorElement` that shows it.
- **Decision & justification:** API layer carries no user text — "`fetch` passes its own error through, the `errorElement` shows it as a general failure" (consistent with "the caller with context decides").
- **Concepts explained:** —
- **TODO:** MSW setup in `vitest.setup.ts`; API tests: success for both functions, 404 (`instanceof ApiError` + `status`), 500, wrong shape, query string (`page`, `name` only when `search` is set).

## 2026-12-21 — MSW setup and API tests

- **Did:** Student installed `msw` (3.0.12) and added `src/mocks/` (`fixtures.ts` with `rick` and `charactersPage`, `handlers.ts` with default handlers for the list and `/:id`, `server.ts` with `setupServer`), wired `listen` / `resetHandlers` / `close` in `vitest.setup.ts`, and wrote `characters-api.test.ts`: `getCharacters` — success, `page` sent and `name` omitted for an empty search, `name` sent otherwise (request URL captured in the handler), 404 and 500 → `ApiError` with the right `status`, wrong shape → `INVALID_RESPONSE_MESSAGE`; `getCharacter` — success, 404, wrong shape. Per-test overrides via `server.use()`. `pnpm coverage`: 28/28 pass, 98.59% statements (`src/mocks/handlers.ts` line 6 unused). `lint`, `format` clean. **`tsc` fails:** `onUnhandledRequest` is not a known option in MSW 3's `listen()` types, so the option is ignored and MSW falls back to its default (`warn`).
- **Options considered:** Where handlers live (next to tests vs shared `src/mocks/`); what `listen` should do with unhandled requests. Reading: MSW Node.js integration, `server.use()`.
- **Decision & justification:** Shared `src/mocks/` with default handlers, overridden per test; unhandled requests should be an error. No reason given for either. Justification still owed.
- **Concepts explained:** MSW 3 renamed the unhandled-request option, so the intended `'error'` behaviour is not active.
- **TODO:** Fix the `tsc` error with the MSW 3 option name. Decide whether `src/mocks/` counts toward coverage. Type the fixtures (`satisfies`). Optional: network error test.

## 2026-12-21 — MSW 3 option fixed; single-call error test in progress

- **Did:** Student renamed the option to `server.listen({ onUnhandledFrame: 'error' })` (MSW 3) — `tsc` is clean and unhandled requests now fail tests. Excluded `src/mocks/**` from coverage in `vite.config.ts`. Started rewriting the 404 test to call `getCharacters` once (`.catch((error: unknown) => error)`); currently fails: `.rejects` is used on the caught value, which is not a Promise (27/28 pass). `lint` warns `no-shadow` for the inner `error` in the same line.
- **Options considered:** Count `src/mocks/` toward coverage or not.
- **Decision & justification:** Exclude `src/mocks/**` from coverage. No reason given. Justification still owed.
- **Concepts explained:** `.rejects` applies only to a Promise; once the rejection is caught, the error is a plain value.
- **TODO:** Fix the single-call 404 test and the `no-shadow` warning. Type the fixtures (`satisfies`). Reasons for shared `src/mocks/` and `onUnhandledFrame: 'error'` still owed.

## 2026-12-21 — Single-call error tests still failing

- **Did:** Student renamed the inner variable (`apiError`, fixing `no-shadow`) and copied the `.catch(...)` + `expect(error).rejects...` pattern into the 500 and wrong-shape tests; a stray `getCharacters(2, 'qwerty')` call was added to the `getCharacter` 404 test. State: 3/28 failing (`.rejects` on a non-Promise); `lint` and `tsc` fail on the unused `error` in the `getCharacter` 404 test.
- **Options considered:** n/a — fix in progress.
- **Decision & justification:** n/a — no decision in this step.
- **Concepts explained:** `.rejects` unwraps a Promise; a caught error is a plain value and is asserted directly. `toThrow` expects a function (or a Promise via `.rejects`), not an error value. Get one test green before copying its pattern.
- **TODO:** Fix the three tests and the stray line. Fixtures with `satisfies`. Then the list loader.

## 2026-12-21 — API error tests: 404/500 green

- **Did:** Student dropped `.rejects` in the single-call tests — 404 and 500 for `getCharacters`, 404 for `getCharacter` now assert the caught value directly (`toBeInstanceOf(ApiError)` + `toMatchObject({ status })`); removed the stray `getCharacters` call; typed fixtures with `satisfies Character` / `satisfies CharactersResponse`. State: 26/28 — both wrong-shape tests still fail (`toThrow` on an error value). `lint`, `tsc`, `format` clean.
- **Options considered:** n/a — fix in progress.
- **Decision & justification:** n/a — no decision in this step.
- **Concepts explained:** `satisfies` checks a literal against a type without widening it.
- **TODO:** Fix the two wrong-shape tests. Explain `expect(promise).rejects.X` vs `expect(value).X` in own words. Then the list loader.

## 2026-12-21 — API tests green

- **Did:** Student fixed both wrong-shape tests (`toMatchObject({ message: INVALID_RESPONSE_MESSAGE })` on the caught value), removed the pointless `await`, and the 500 test now uses an empty search. `pnpm coverage`: 28/28 pass, 100% statements/branches/functions/lines. `lint`, `tsc`, `format` clean.
- **Options considered:** n/a — fix.
- **Decision & justification:** n/a — no decision in this step.
- **Concepts explained:** —
- **TODO:** Explain `expect(promise).rejects.X` vs `expect(value).X` in own words. Next: `page`/`search` parser + list loader.

## 2026-12-22 — List loader and URL params parser

- **Did:** Student wrote `parseListParams(searchParams)` (`page` is a positive integer or `null`, `search` trimmed) and `charactersLoader` (redirect to `page=1` keeping the path and `search`, `request.signal` passed to `getCharacters`, `ApiError` 404 → empty list with `pages: 0`, other errors re-thrown), connected it in `routes.tsx`, and rendered names in `CharactersPage` via `useLoaderData<typeof charactersLoader>()`. 28/28 existing tests pass; `lint`, `tsc`, `format` clean. Neither new function has its own tests; the loader's `catch` branch (lines 19-22) is not covered. The detail loader is not written yet.
- **Options considered:** n/a — implements the loader plan and edge-case decisions above.
- **Decision & justification:** `0`, `-1`, `1.5`, `02` and non-numbers all count as an invalid `page` (student's implementation; no reason recorded).
- **Concepts explained:** An error without a nearer `errorElement` bubbles up to the root one.
- **TODO:** Tests for the parser and the loader. Planned `ListError` is missing, so a 500 replaces the whole `Layout`. Show "No characters found" for an empty list. File names `charactersLoader.ts` / `parseListParams.ts` don't follow the agreed kebab-case. Then the detail loader.

## 2026-12-22 — List loader review follow-ups

- **Did:** Student added `ListError` (`useRouteError`, message, "Try again" link) and the "No characters found" state in `CharactersPage`, renamed the loader files towards kebab-case, and narrowed the loader argument to `{ request: Request }`. 28/28 tests pass; `lint`, `tsc`, `format` clean. `ListError` is not connected in `routes.tsx` yet, and the renamed files have a double extension (`characters-loader.ts.ts`, `parse-list-params.ts.ts`).
- **Options considered:** n/a — implements the review follow-ups above.
- **Decision & justification:** How to test the redirect: "`redirect` returns a `Response` object; I catch it with `.catch`, check `instanceof Response` and the address in the `Location` header."
- **Concepts explained:** —
- **TODO:** Connect `ListError` as the list route's `errorElement`. Fix the double extensions. `<p>` directly inside `<ul>` is invalid HTML. "Try again" links to `/` and drops `page` and `search`. Tests for the parser and the loader.

## 2026-12-22 — List loader follow-ups fixed

- **Did:** Student connected `ListError` as the list route's `errorElement`, made "Try again" link to the current `pathname` + `search`, fixed the double file extensions, and replaced `<p>` in `<ul>` with `<li>`. List items are now links to `/character/:id` that keep the current query string (closes the first half of the URL schema TODO; the close control is still to do). 28/28 tests pass; `lint`, `tsc`, `format` clean. Coverage 92.04% statements: `ListError`, the loader's `catch` branch and the empty list have no tests yet.
- **Options considered:** n/a — fixes from the previous review.
- **Decision & justification:** n/a — no decision in this step.
- **Concepts explained:** `generatePath` builds a URL from a route pattern.
- **TODO:** Tests for the parser, loader, `ListError` and the empty list. `/character/${id}` in `CharactersPage` repeats the `CHARACTER_PATH` pattern. Then the detail loader.

## 2026-12-22 — Import style and generatePath

- **Did:** Student switched the list links to `generatePath(CHARACTER_PATH, { id })`. At the student's request the assistant removed `.ts` / `.tsx` from the 4 remaining relative imports (`routes.tsx`, `characters-loader.ts`). The character name was lost from the `Link` in `CharactersPage` during the edit, so the list renders empty links.
- **Options considered:** Relative imports with or without file extensions.
- **Decision & justification:** Without extensions (student's choice; no reason recorded).
- **Concepts explained:** —
- **TODO:** Put the name back into the `Link`. Tests for the parser, loader, `ListError`, the empty list, and the visible character names. Then the detail loader.

## 2026-12-22 — List links restored

- **Did:** Student put the character name back into the `Link` in `CharactersPage`. 28/28 tests pass; `lint`, `tsc`, `format` clean. No new tests yet, so nothing would catch the same regression again.
- **Options considered:** n/a — fix.
- **Decision & justification:** n/a — no decision in this step.
- **Concepts explained:** —
- **TODO:** Tests for the visible character link, parser, loader, `ListError` and the empty list. Then the detail loader.

## 2026-12-22 — Parser and list loader tests

- **Did:** Student wrote `parse-list-params.test.ts` (`it.each` over missing, `abc`, `0`, `1.5`, `02`; a valid page; trimmed search) and `characters-loader.test.ts` (success, redirect to `page=1` keeping `search` via the `Location` header, 404 → empty list, 500 re-thrown), calling both as plain functions. 39/39 tests pass, loader and parser at 100%, 95.45% statements overall; `lint`, `tsc`, `format` clean.
- **Options considered:** n/a — implements the unit testing strategy above.
- **Decision & justification:** Loaders and the parser are tested as plain functions, the UI through RTL (settles the open question in the testing strategy entry; matches the student's data mode reasoning).
- **Concepts explained:** —
- **TODO:** RTL tests are still missing: the character link by name and `href`, `ListError` with navigation visible on 500, "Try again", "No characters found". Then the detail loader.

## 2026-12-22 — List UI tests

- **Did:** Student added four RTL tests to `routes.test.tsx`: the character link by name with `href` `/character/1?page=1`, "No characters found" on 404, `ListError` with the navigation still visible on 500, and "Try again" reloading the list (MSW `{ once: true }` for the first failing response). 43/43 tests pass, 100% statements/functions/lines, 98.68% branches; `lint`, `tsc`, `format` clean. The list route is complete except for pagination and search controls.
- **Options considered:** n/a — implements the unit testing strategy above.
- **Decision & justification:** n/a — no decision in this step.
- **Concepts explained:** A link to the current URL re-runs the loaders (confirmed by the "Try again" test).
- **TODO:** Detail loader, `DetailError`, loading indicator, close control. Decide whether the detail loader re-runs when only `page` or `search` changes (`shouldRevalidate`).

## 2026-12-22 — Detail loader revalidation

- **Did:** Chose whether the detail loader re-runs when only the query changes (no code yet).
- **Options considered:** Default revalidation vs a `shouldRevalidate` on the detail route. Criteria: what the user sees and how many requests go out, extra code and tests, not breaking a "Try again" to the same URL in `DetailError`. Reading: React Router → Route Object → `shouldRevalidate`.
- **Decision & justification:** Default behaviour — "pagination and search lead to `/` and close the detail, so changing the query with a detail open only happens when the URL is edited by hand. One extra request is cheaper than `shouldRevalidate` with its tests and the risk of breaking the retry in `DetailError`."
- **Concepts explained:** —
- **TODO:** The justification also sets a new UI rule: pagination and search controls navigate to `/` (closing the detail). Next: detail loader + tests, `DetailError`, `CharacterDetail` with a close control, loading indicator.

## 2026-12-22 — Detail loader, DetailError, detail view, loading indicator

- **Did:** Student wrote `characterLoader` (`id` must be a positive integer, otherwise `throw data('Character not found', { status: 404 })` without a request; `ApiError` 404 → the same 404; other errors re-thrown; `request.signal` passed to `getCharacter`), `DetailError` (`isRouteErrorResponse` + 404 → "Character not found", otherwise "Could not load character" with "Try again"; "Close" keeps the query), `CharacterDetail` (image, name, `dl` with status/species/gender, "Close" link to `/` keeping the query), and a loading indicator in `CharactersPage`: `navigation.state === 'loading'` and `matchPath(CHARACTER_PATH, navigation.location.pathname)` → `<output>Loading character…</output>` instead of the `Outlet`. Wired loader + `errorElement` in `routes.tsx`. 43/43 existing tests pass; `lint`, `tsc`, `format` clean. No tests for the new code: 92.45% statements, `DetailError` 0%, `character-loader.ts` 60%.
- **Options considered:** n/a — implements the route tree plan, edge-case and revalidation decisions above.
- **Decision & justification:** Detail loading is detected by matching the pending path against `CHARACTER_PATH` (simpler than the earlier pathname comparison, since paging and search now close the detail). No reason recorded.
- **Concepts explained:** —
- **TODO:** Tests: loader as a plain function (valid id, `abc`, `0`, API 404, 500; prove no request for an invalid id), `DetailError` both branches, detail view, close keeps the query, loading indicator. `ID_PATTERN` duplicates `PAGE_PATTERN`. Heading levels (detail `h2` inside the list's `section` with `h2`).

## 2026-12-22 — Detail review nits

- **Did:** Student moved the shared regex to `src/utils/positive-integer.ts` (`POSITIVE_INTEGER_PATTERN`, used by `parseListParams` and `characterLoader`) and changed the detail and `DetailError` headings to `h3` under the list's `h2`. The duplicated "Close" link was left as is. 43/43 tests pass; `lint`, `tsc`, `format` clean; coverage unchanged (92.38% statements; `DetailError` 0%, `character-loader.ts` 55.55%).
- **Options considered:** n/a — review nits.
- **Decision & justification:** Keep the two "Close" links separate (no reason recorded).
- **Concepts explained:** —
- **TODO:** Tests for the detail loader, `DetailError`, the detail view, close and the loading indicator.

## 2026-12-22 — Detail loader tests

- **Did:** Student wrote `character-loader.test.ts` with a `load(id)` helper: success → `rick`, `abc` → 404, API 404 → 404, API 500 re-thrown as `ApiError` with `status: 500`. The 404s are asserted with `toMatchObject({ init: { status: 404 } })`. 47/47 tests pass, `character-loader.ts` 100% statements, 96.19% overall; `lint`, `tsc`, `format` clean.
- **Options considered:** n/a — implements the unit testing strategy above.
- **Decision & justification:** n/a — no decision in this step.
- **Concepts explained:** Correction: called as a plain function, the loader throws the raw `data()` result (`{ data, init }`). The router turns it into an error response only when it runs the loader, so `isRouteErrorResponse` does not apply in a plain-function test. The coach's earlier hint was wrong.
- **TODO:** `id = '0'` case; prove no request is made for an invalid id; missing `params.id` branch (line 9). Then RTL tests for the detail view, `DetailError`, close and the loading indicator.

## 2026-12-22 — Detail tests: Feature 4 covered

- **Did:** Student extended `character-loader.test.ts`: `it.each(['abc', '0'])` with a handler that records whether the API was called (`requested === false` proves no request) and a missing-`id` test. Added RTL tests to `routes.test.tsx`: detail shows name and status next to the list, `/character/abc` shows "Character not found", "Close" goes to `/` keeping `?page=1`, and the loading indicator (`role="status"` from `<output>`) appears before the detail when the handler is slowed with MSW `delay(100)`. 53/53 tests pass; 100% statements/functions/lines, 96.8% branches; `lint`, `tsc`, `format` clean.
- **Options considered:** n/a — implements the unit testing strategy above.
- **Decision & justification:** n/a — no decision in this step.
- **Concepts explained:** `<output>` has the implicit ARIA role `status`.
- **TODO:** Assert the list stays visible on "Character not found". `DetailError` non-404 branch ("Could not load character" + "Try again") untested. Next: pagination controls (Feature 3) and search (Feature 5).

## 2026-12-22 — Pagination and search controls

- **Did:** Chose how pagination and search change the URL (no code yet).
- **Options considered:** Pagination: `<Link>` to `?page=N&search=...` vs `<button>` + `useNavigate()` / `setSearchParams`. Search: `<Form method="get">` vs own state + `onSubmit` + `navigate` / `setSearchParams` vs search-as-you-type. Criteria: resetting `page` to 1 and closing the detail, the input's value after a reload with `?search=rick`, history entries and the back button, where programmatic navigation happens (required by the task), RTL testability. Reading: `docs/router.md` → Hooks (`useSearchParams`, `useNavigate`), React Router `Form` with `method="get"`.
- **Decision & justification:** `<Link>` for pagination, `<Form method="get">` for search. Declined by student — chose them but gave no reason. Justification still owed.
- **Concepts explained:** —
- **TODO:** Where the task's "navigate programmatically" requirement is met. Form details: `action` (close the detail), resetting `page`, the input's initial value and keeping it in sync on back/forward.

## 2026-12-22 — Pagination, search form, programmatic close

- **Did:** Student added `Pagination` (`<nav aria-label="Pagination">`, "Prev" if `page > 1`, "Next" if `page < pages`, links to `/` keeping the other query params, hidden when `pages < 1`) and `SearchForm` (`<search>` + `<Form action="/">`, `name="search"`, `defaultValue` from loader data with `key={search}` so back/forward refreshes the input). Page reset relies on the list loader's redirect (the form only submits `search`). The detail "Close" is now a `<button>` with `useNavigate()` — the programmatic navigation required by the task. `CharactersPage` takes `page`, `pages`, `search` from the loader. State: 52/53 — the character link test fails (`href="/character/1"` instead of `/character/1?page=1`): `useLocation()` was removed but `location.search` is still used, so it now reads the global `window.location`, which TypeScript accepts. `lint`, `tsc`, `format` clean. No tests for pagination or search yet.
- **Options considered:** n/a — implements the pagination/search decision above.
- **Decision & justification:** Programmatic navigation goes in the detail's close control (answers the open TODO; no reason recorded).
- **Concepts explained:** A global `location` exists in the DOM typings, so a removed `useLocation()` doesn't cause a type error. Reading `window.location` bypasses the router.
- **TODO:** Fix the `location` regression. Tests for pagination (next/prev, no "Prev" on page 1, `search` kept) and search (sets `search` + `page=1`, closes the detail, input prefilled from `?search=rick`). Justification for `<Link>` / `<Form>` still owed.

## 2026-12-22 — Pagination and search tests (4 failing)

- **Did:** Student replaced `location.search` in the list links with `search` from loader data and wrote tests: pagination (next keeps `search`, last page has "Prev" but no "Next", hidden for a single page; `manyPages` fixture with `pages: 3` via `server.use`) and search (input prefilled from `?search=rick`; typing + submit from `?page=2` gives `?search=rick&page=1`). State: 54/58. Failing: (1) link `href` is `/character/1` — the loader's `search` is the search term, not the query string; (2, 3) tests expect "Page N of 3" but the component renders "Page N of 3 pages"; (4) `Pagination` hides only when `pages < 1`, the test expects it hidden for 1 page. `lint`, `tsc`, `format` clean.
- **Options considered:** n/a — tests for the pagination/search decision above.
- **Decision & justification:** n/a — no decision in this step.
- **Concepts explained:** —
- **TODO:** Fix the four failures (decide for each whether the test or the component is right). The test named "hides Prev on the first page…" checks page 3 only. Search test doesn't check that the detail closes.

## 2026-12-22 — Pagination fixed; list link still broken

- **Did:** Student changed `Pagination` to hide when `pages <= 1` and to render "Page N of M" (tests 2–4 now pass). The list link went back to `search: location.search` without `useLocation()`, i.e. the global `window.location`, so the link test still fails. State: 57/58; `lint`, `tsc`, `format` clean.
- **Options considered:** n/a — fixes.
- **Decision & justification:** Pagination is hidden when there is only one page (student's choice; no reason recorded).
- **Concepts explained:** —
- **TODO:** Fix the list link's query string through the router, not `window.location`. Rename the "first page" pagination test or add the `page=1` check. Search test should start on an open detail and check it closes.

## 2026-12-22 — Pagination and search done (Features 3 and 5)

- **Did:** Student restored `useLocation()` in `CharactersPage`, so the list links take the query string from the router. Renamed the pagination test to "shows Prev and hides Next on the last page". The search test now starts on `/character/1?page=2` and checks that the search gives `?search=rick&page=1` on `/` (detail closed). 58/58 tests pass; 100% statements/functions/lines, 97% branches; `lint`, `tsc`, `format` clean.
- **Options considered:** n/a — fixes.
- **Decision & justification:** n/a — no decision in this step.
- **Concepts explained:** Reading `window.location` in a component bypasses the router; `useLocation()` reads the router's location.
- **TODO:** Optional: "Prev" hidden on page 1, `DetailError` non-404 branch. Justification for `<Link>` / `<Form>` still owed. Next: About page (Feature 6), then E2E scope decision (Feature 9) and deploy.

## 2026-12-22 — About page (Feature 6)

- **Did:** Student filled `AboutPage`: author with a GitHub link, a note that the data comes from the Rick and Morty API, and a link to the RS School React course; added a test that the course link has the right `href`. The nav link to About was already covered. 59/59 tests pass; 100% statements/functions/lines; `lint`, `tsc`, `format` clean.
- **Options considered:** n/a — content page.
- **Decision & justification:** n/a — no decision in this step.
- **Concepts explained:** —
- **TODO:** Optional: whether external links open in a new tab. Next: E2E scope and structure decision (Feature 9), then deploy.

## 2026-12-22 — E2E scope and structure

- **Did:** Chose the E2E scope, spec structure and network strategy (no spec code yet). `playwright.config.ts` already builds and previews the app on port 4173; `e2e/example.spec.ts` is the starter smoke test.
- **Options considered:** Scope: only the required journeys vs extras (About, direct deep link). Structure: page-object helper vs inline selectors. Network: real Rick & Morty API vs `page.route()` mocks. Criteria: what only a browser can verify vs what unit tests already cover; number of specs and repeated actions; stability when the API is slow or down, realism, testing a 500. Reading: Playwright Writing tests, Page Object Models, Mock APIs.
- **Decision & justification:**
  - _Scope:_ all journeys from the requirements — "pagination, opening and closing the detail, search with an empty result, 404 — that's everything the requirements name." (Justification added by the student after the choice.)
  - _Structure:_ inline selectors — "there is one short spec, a page object won't pay off."
  - _Network:_ mock with `page.route()` — "the tests don't depend on the speed and availability of the Rick & Morty API and always get the same data." (Justification added by the student after the choice.)
- **Concepts explained:** —
- **TODO:** Replace the starter smoke test (it looks for the removed "Character catalog" heading). Write the spec.

## 2026-12-22 — E2E spec (Feature 9)

- **Did:** Student removed the starter `e2e/example.spec.ts` and wrote `e2e/characters.spec.ts`: one `page.route()` handler (regex on the API host) that tells the detail request from the list by the path, returns 404 for an unknown id and for `name=zzzz`, and serves two pages (`rick` / `morty`); tests for pagination (`?page=1` after redirect → Next → `page=2`, Morty visible), open/close detail (URL with and without `/character/1`, heading shown/hidden), search with the empty state, and the 404 page for an unknown route. All selectors are role-based, assertions use `toHaveURL` / `toBeVisible`. Built app + preview, headless Chromium: 4/4 pass in ~8 s. `lint`, `format`, `tsc` clean.
- **Options considered:** n/a — implements the E2E decision above.
- **Decision & justification:** n/a — no decision in this step.
- **Concepts explained:** —
- **TODO:** `e2e/` is not in `tsconfig.json` `include`, so `tsc` doesn't type-check the spec. 404 test doesn't check the link back to the app (a stated requirement). Justifications for E2E scope and `page.route()` still owed. Next: deploy with SPA fallback.

## 2026-12-22 — Deploy target and SPA fallback

- **Did:** Student chose Netlify and added `public/_redirects` with `/*  /index.html  200`; Vite copies it to `dist/` on build (checked). Also added `e2e` to `tsconfig.json` `include` — `tsc` now type-checks the spec and stays clean. `lint`, `format`, build clean. Not deployed yet.
- **Options considered:** GitHub Pages vs Netlify vs Vercel. Criteria: how SPA fallback to `index.html` is configured (config file vs workaround), base path (`/<repo>/` on GitHub Pages → Vite `base` + router `basename`), auto-deploy after push. Reading: each platform's SPA / redirects docs.
- **Decision & justification:** Netlify. Declined by student — chose it but gave no reason. Justification still owed.
- **Concepts explained:** A `200` rewrite serves `index.html` for any path while keeping the URL, so the client router handles deep links and reloads.
- **TODO:** Connect the repo on Netlify (build command, publish directory, Node version — `package.json` requires Node ≥ 24 and pnpm). Check a deep link and a reload on the live site. Add the live link to the PR description. E2E 404 back-link check still open.
