# Decision log — Weather Dashboard (Task 1)

## 2026-12-10 — Session start: environment check

- **Did:** Student installed dependencies and ran `pnpm dev`, `pnpm test`, `pnpm lint`, `pnpm format` — all working. Read `docs/TASK.md`.
- **Options considered:** n/a — tooling check, no design choice involved.
- **Decision & justification:** Unresolved (not student's call) — no decision point reached yet; next step is planning the component tree and state.
- **Concepts explained:** Role of each script (Vitest, Oxlint, Oxfmt) and Husky pre-commit hook.
- **TODO:** Sketch the plan: components, where state lives, the Open-Meteo request flow, how errors surface.

## 2026-12-10 — Plan: component tree

- **Did:** Planned the component tree (no code yet): `App` → `SearchBar` (city input + units selector + Search button), a shared loading/error status component, `WeatherCard`, `SavedLocations` → `SavedLocationMessage` (one saved item).
- **Options considered:** Units selector inside `SearchBar` vs separate; loading/error as one component vs two, and whether it's reused per saved item; naming the item component so it doesn't clash with the `SavedLocation` type.
- **Decision & justification:** List item is its own component — "because the list item is a repeated element". Units selector lives inside `SearchBar`. Loading/error is one component, reused for both the search result and each saved item (each item has its own `status`/`error`).
- **Concepts explained:** Splitting UI into components by visible parts and repetition; Error Boundary is the only class component because hooks can't catch render errors.
- **TODO:** Name the loading/error component. Error Boundary placement — Deferred by student until Feature 7 (reading: React docs on Error Boundary).

## 2026-12-10 — Rename: list item component

- **Did:** Renamed the planned list-item component `SavedLocationMessage` → `SavedLocationItem`.
- **Options considered:** Whether "Message" reads as a status notification rather than a saved-city card.
- **Decision & justification:** Student changed their mind and chose `SavedLocationItem` (reason not stated beyond reconsidering the name).
- **Concepts explained:** Naming components by what they represent.
- **TODO:** Name the loading/error component; decide where each piece of state lives.

## 2026-12-10 — Plan: status components & where state lives

- **Did:** Split the planned status component into two: `Loader` and `ErrorMessage` (both reused by the search result and by each `SavedLocationItem`). Decided state placement: search text in `SearchBar`; units, current search result (+ its loading/error) and the saved-locations list in `App`. (Also noted `CrashButton` as the Feature 7 test trigger — a separate component.)
- **Options considered:** One status component vs two (criteria: markup differences, props each needs, who decides what to show, testability). Search text in `SearchBar` vs all state in `App` (criteria: who needs the text on every keystroke, re-renders of `App`, size of `App`, testing `SearchBar` in isolation). Reading: React docs — Sharing State Between Components.
- **Decision & justification:** Two components — "loading only needs text, error needs a Retry button besides text, so better separately". Search text in `SearchBar` — "the text is needed by SearchBar; it's passed to App only after pressing Search". Result + list in `App` — "App sees both at once" (needed for Save).
- **Concepts explained:** Lifting state up to the closest common parent; container vs presentational components; Error Boundary test trigger vs normal loading/error UI.
- **TODO:** Finish the `SearchBar` props list (how it reports unit changes and Search to `App`).

## 2026-12-10 — Plan: `SearchBar` props

- **Did:** Defined the `SearchBar` interface: `units` (data), `onUnitsChange(units)` (function), `onSearch(city)` (function). City text is not a prop — it stays local to `SearchBar`.
- **Options considered:** Passing city down as a prop vs keeping it local; how a child reports changes to the parent. Reading: React docs — Sharing State Between Components, Passing event handlers as props.
- **Decision & justification:** Student's own props list, consistent with their state placement: data flows down (`units`), events go up via callbacks (`onUnitsChange`, `onSearch`).
- **Concepts explained:** "Data down, events up" — props carry values and callback functions.
- **TODO:** Implement `SearchBar` (Feature 2) — student writes it, AI reviews.

## 2026-12-10 — Implement `SearchBar`

- **Did:** Student wrote `src/features/search/components/SearchBar.tsx`: typed props (`units`, `onUnitsChange(units)`, `onSearch(city)`), controlled city input via `useState`, controlled units `<select>` driven by props, `<form onSubmit>` with `preventDefault`, trims input and ignores empty/whitespace-only searches, labels for input and select. Consolidated shared types into `src/types/` (`units.ts`, `status.ts`, `saved-location.ts`, `index.ts`) after removing a duplicate `src/types.ts`. AI ran `pnpm format:fix` at the student's request (quotes → single). `tsc`, lint, format, tests all green.
- **Options considered:** Where shared types live (single file vs folder — student chose a folder); empty-input behaviour (student chose to ignore the search); `onSubmit` on the form vs `onClick` on the button.
- **Decision & justification:** Empty/whitespace input is ignored — student implemented trim-then-check. Submit handled on `<form>` so Enter and the button both work.
- **Concepts explained:** Typing props with an interface; controlled inputs (`value` + `onChange`; without `onChange` the field is read-only because value always comes from state); passing a function vs calling it in event props; TypeScript narrowing `string` → `Units` with `===` instead of `any`/`as`; event type vs handler type (`SubmitEvent` vs `SubmitEventHandler`) and React's `SubmitEvent` vs the global DOM one; `preventDefault` on form submit; labels for accessibility and tests; duplicate type definitions and module resolution (file wins over folder).
- **TODO:** Wire `SearchBar` into `App` (units state + temporary `onSearch`).

## 2026-12-11 — Wire `SearchBar` into `App` (Feature 2 layout)

- **Did:** `App` now holds `units` (`useState<Units>('metric')`) and the last searched `city` (`''` = not searched yet); renders a search section (`<h1>` + `SearchBar`) and a results section that shows the city or a prompt via conditional rendering. Callbacks passed directly (`onUnitsChange={setUnits}`, `onSearch={setCity}`). Set up the Oxc VS Code extension so format-on-save matches Oxfmt.
- **Options considered:** Naming the units value `unit` vs `units` (criteria: what the word means, consistency with the fixed `Units` type and `SavedLocation.units`). Initial value for the search result: placeholder text in state vs empty value + conditional rendering in JSX. Reading: React docs — Conditional Rendering.
- **Decision & justification:** `units` — "it's not one unit of measurement but a system of units, and it matches the type". Empty string as "not searched yet", UI text lives in JSX.
- **Concepts explained:** Shadowing (`no-shadow`) and passing a setter directly when signatures match; tests querying by role/accessible name (why removing the `<h1>` broke the starter test); state holds data, JSX decides presentation; why VS Code's default formatter conflicts with Oxfmt; commit early on green checks — the branch starts from the template's `Initialize functional-components` commit.
- **TODO:** Commit Feature 2. Next: Feature 3 — fetching weather (Open-Meteo geocoding + forecast), loading and error states.

## 2026-12-11 — Plan: fetching weather (Feature 3)

- **Did:** Student researched Open-Meteo (geocoding API for name → coordinates, `temperature_unit=fahrenheit` for imperial) and planned the request layer. Feature 2 committed. No fetch code yet.
- **Options considered:** Requests inside the component vs separate functions in their own file (criteria: testing with a mocked network, reuse for refetching saved locations). What goes into `tempC` when the request is made in Fahrenheit.
- **Decision & justification:** Separate functions in their own file — reason not given yet, asked again. City not found = the response has no `results`. `tempC` for imperial — still open, the student's answer covered only the request parameter.
- **Concepts explained:** Two dependent requests; `fetch` does not throw on 404/500 (`response.ok`), but does reject when there is no connection.
- **TODO:** One-line reason for separate functions; decide what is stored in `tempC`; write the geocoding function.

## 2026-12-11 — Request layer & temperature storage

- **Did:** Student settled both open questions from the Feature 3 plan. Failure cases listed: no connection, server error (`response.ok === false`), city not found (no `results`), aborted request (the table of failures was pasted by the student from another source).
- **Options considered:** `tempC`: (A) request in °F, convert to °C for storage and back for display; (B) always request °C, convert only for display; (C) store the number as received and interpret it by `units`. Requests: inside the component vs separate functions.
- **Decision & justification:** (B) — "`tempC` points to Celsius; it's more convenient to always store Celsius and convert to Fahrenheit when needed than to look at `units` every time". Separate functions in an `api` folder — "so that requests don't mix with the component's logic".
- **Concepts explained:** Request functions throw, components display the error; an aborted request is cleanup, not an error to show.
- **TODO:** Confirm (B) against the Feature 3 wording "fetch … in the selected units"; write the geocoding function.

## 2026-12-11 — Change of decision: request in the selected units

- **Did:** Student replaced option (B) with a request in the selected units (option A: request in °C/°F by `units`, convert to °C before storing, convert back for display).
- **Options considered:** Keep (B) and defend it; check the interpretation with the mentor; switch to (A).
- **Decision & justification:** "Do it as stated in the requirements, in the selected units." Storage stays in Celsius for the student's earlier reason: `tempC` points to Celsius.
- **Concepts explained:** Request units, stored units and displayed units are three separate things.
- **TODO:** Pure conversion functions °F → °C and °C → °F; geocoding function.

## 2026-12-11 — Rounding & API file

- **Did:** Student decided where temperatures are rounded and how the request layer is organised.
- **Options considered:** Rounding at conversion, at storage or at display (worked example: 43.7 °F → 6.5 → 7 °C → 44.6 °F). One file for both requests vs one file per request (criteria: readability, testing, separate use).
- **Decision & justification:** Round only at display. One file `openMeteo.ts` — "both requests go to one service, the fetch / ok / json steps are shared, so a common helper sits next to them and the file stays small".
- **Concepts explained:** Rounding before storage loses precision that a later conversion cannot restore.
- **TODO:** Response interfaces, then the geocoding function.

## 2026-12-11 — Geocoding function

- **Did:** Student wrote `getCity(cityName)` in `src/api/open-meteo.ts` with the `City` / `Cities` response types: encodes the name, throws on `!response.ok`, throws "City not found." when there is no first result. AI ran it against the live API: London and New York return coordinates, an invented name throws.
- **Options considered:** n/a — implementation of the already logged decision (separate request functions in one file).
- **Decision & justification:** Follows the request-layer decision above.
- **Concepts explained:** Response types are a promise TypeScript does not verify (a misspelled field compiles); optional field + `?.` + narrowing with `throw`; `response.json()` returns `any`, so the result needs an explicit type.
- **TODO:** Put the `Cities` type back on the parsed response; weather function and °F → °C conversion.

## 2026-12-11 — What the weather function returns & temperature conversion

- **Did:** Student added the response type for current weather to `src/api/open-meteo.ts` and two pure conversion functions (°F → °C, °C → °F, no rounding) in `src/utils/temperature-convert.ts`.
- **Options considered:** Weather function returns the raw API response vs an object shaped like `SavedLocation.weather` (criteria: who converts °F → °C, how many places know API field names). Where the conversion functions live.
- **Decision & justification:** Return `{ tempC, code, fetchedAt }` right away — "to match the template when saving to the list". Conversion functions in `utils`.
- **Concepts explained:** `interface` vs `type`; API response types stay next to the requests, app types live in `src/types`; pure functions.
- **TODO:** Rename the conversion functions, remove the unused interface, write the weather function.

## 2026-12-12 — Weather function

- **Did:** Student wrote `getWeather(latitude, longitude, units, signal?)`: builds the URL with `URLSearchParams`, adds `temperature_unit=fahrenheit` for imperial, checks `response.ok`, converts °F → °C, returns `{ tempC, code, fetchedAt }`. Extracted the `Weather` interface to `src/types/weather.ts` and reused it in `SavedLocation` (same shape). Renamed the conversion functions to `fahrenheitToCelsius` / `celsiusToFahrenheit`. AI ran it against the live API: metric and imperial both return Celsius (3.4 vs 3.39 for London); an aborted signal rejects with `AbortError`.
- **Options considered:** Repeat the weather shape inline vs a named shared interface.
- **Decision & justification:** Named `Weather` interface in `src/types`, used by both the function and `SavedLocation` (student's choice; reason not stated, prompted by the earlier duplicate-`Units` problem).
- **Concepts explained:** Lowercase names for plain functions; one response interface per level of nesting.
- **TODO:** Remove the unused import; student to explain `URLSearchParams`, the ternary and `signal` in their own words; decide whether `getCity` also takes a `signal`.

## 2026-12-12 — Explain-back: weather function

- **Did:** Student explained the new constructs in their own words: `URLSearchParams` "joins the parameters and inserts the right symbols itself, more compact and readable"; the ternary is "a short if/else"; `signal` "cancels an outdated request".
- **Options considered:** Cancel only the weather request vs both requests of a search.
- **Decision & justification:** Cancel both — "because the whole search is outdated". `getCity` gets a `signal` too.
- **Concepts explained:** `URLSearchParams` also encodes values (like `encodeURIComponent`) and its object form takes only strings, hence `String(latitude)`; the `AbortController` that creates the signal will live in the effect (Feature 6); `AbortError` is not shown to the user.
- **TODO:** Remove the unused import; `signal` in `getCity`; distinct error text for a failed geocoding request; commit.

## 2026-12-13 — Plan: search state & what triggers the fetch effect

- **Did:** Planned how `App` wires search to the request layer (no code yet).
- **Options considered:** Several `useState` (result / loading flag / error) vs one state object with `status` (criteria: impossible combinations such as loading + error at once, number of setter calls per transition, reuse of `Status`). Effect dependencies: city, units, or both; whether changing units without Search refetches; whether repeating the same search refetches. Reading: `docs/hooks.md` → `useEffect`, React docs — Fetching data with Effects.
- **Decision & justification:** One state object — "so loading and error can't happen at the same time, and I change one object instead of calling many setters". The effect depends on a search query `{ city, units }` written on Search — "the task says _on submit_ and _units apply to this search_, so the selector alone doesn't start a request". Repeating the same search refetches — "if the query is stored as an object, the search restarts" (a new object each submit).
- **Concepts explained:** Effect dependencies are compared with `Object.is`, so a new object counts as a change.
- **TODO:** Type for the search state; search-query state; the fetch effect with cleanup.

## 2026-12-13 — `SearchBar` reports the whole query

- **Did:** Student added the `SearchState` union (`idle` / `loading` / `success` with name, coordinates, units, weather / `error` with message) and `SearchQuery` in `src/types/search.ts`, plus `search` and `query` state in `App` (`query` starts as `null`). Decided to change the `onSearch` contract.
- **Options considered:** (A) `onSearch(city)` and `App` adds the `units` it already holds; (B) `SearchBar` reports city and units together (criteria: who owns `units`, what "Search pressed" means, testing `SearchBar` in isolation, how much changes if `units` move).
- **Decision & justification:** (B) — "because Search sends the whole query at once".
- **Concepts explained:** Discriminated unions make impossible states unrepresentable and narrow by `status`; one source of truth (drop the old `city` state).
- **TODO:** Change `onSearch` type, remove `city` from `App`, render results by `search.status`.

## 2026-12-13 — Results area by status & units after search

- **Did:** `onSearch={setQuery}` (the `onSearch` signature now takes a `SearchQuery`, matching the setter); removed the old `city` state; results area renders through `getStatusResult()`, one branch per `search.status`.
- **Options considered:** `&&` conditions in JSX vs a helper with `if`/`switch` (criteria: readability once components replace the text). What happens when units change after a search: refetch or not; display by the selector's `units` or by `search.units`.
- **Decision & justification:** Helper function with `if` branches. Changing the selector without Search does nothing — "`query` doesn't change". The result is displayed by `search.units`. (First answer was "it should update"; corrected after tracing `setUnits` → `units` → `query`.)
- **Concepts explained:** Narrowing after early `return`s; shorthand properties; `ReactNode` as the return type once components are rendered.
- **TODO:** The fetch effect: `query` → `getCity` → `getWeather` → `setSearch`, with abort cleanup.

## 2026-12-13 — Custom hook for the search fetch

- **Did:** Student wrote `useWeatherSearch(query)` in `src/hooks/weather-search.ts`: owns the `SearchState`, effect runs on `query`, `AbortController` + abort in cleanup, `getCity` → `getWeather` with the signal, ignores errors after abort, narrows `unknown` with `instanceof Error`. Called from `App`.
- **Options considered:** (A) effect inline in `App`; (B) custom hook in its own file; (C) inline first, extract later (criteria: reuse for saved-item refetch, testing via `App` vs `renderHook`, what the hook takes/returns, readability of `App`). Reading: `docs/hooks.md` → Custom Hooks.
- **Decision & justification:** (B) — "so App isn't cluttered and it can be tested separately". The hook takes `query` and returns the search state.
- **Concepts explained:** Hooks can only be called at the top level of a component or another hook, in the same order every render; an effect can't be moved out alone, only inside a custom hook; `abort()` actually cancels the request, an `ignore` flag only drops the response.
- **TODO:** Use the hook's return value in `App` (remove the duplicate state); resolve the `set-state-in-effect` lint error; student to explain `void (async () => { … })()`.

## 2026-12-13 — Loading state without setState in the effect

- **Did:** Chose how to fix the `react(set-state-in-effect)` lint error in `useWeatherSearch`.
- **Options considered:** (A) derive `loading` during render — the hook remembers which `query` the stored result belongs to; (B) set `loading` in the Search event handler; (C) other approaches from the reading (criteria: single source of truth for the status, keeping the "takes `query`, returns `search`" boundary, testability). Disabling the rule was not an option. Reading: React docs — You Might Not Need an Effect (Adjusting state when a prop changes, Calculating values during rendering).
- **Decision & justification:** (A) — "so the status stays inside the hook".
- **Concepts explained:** Why synchronous `setState` in an effect causes an extra render; async `setState` after a response is synchronisation with the network.
- **TODO:** Implement (A); use the hook's return value in `App`; explain `void (async () => { … })()`.

## 2026-12-13 — Implement derived loading in `useWeatherSearch`

- **Did:** The hook now stores `{ query, state }` for the last response and derives the status during render: no query → `idle`; stored result belongs to another query → `loading`; otherwise the stored `success` / `error`. `setState` is called only after the network answers. `App` uses the hook's return value; its own `search` state was removed. `tsc`, lint, format, tests green.
- **Options considered:** n/a — implementation of option (A) logged above.
- **Decision & justification:** Follows the previous entry.
- **Concepts explained:** Deriving state during render instead of syncing it in an effect; comparing query objects by reference.
- **TODO:** Narrow the stored type to `success | error`; manual check in the browser (several cities, unknown city, offline); explain `void (async () => { … })()`; commit.

## 2026-12-13 — Explain-back: `void (async () => { ... })()` in the effect

- **Did:** Student explained the async IIFE inside `useEffect` in their own words.
- **Options considered:** n/a — explain-back check, not a design decision.
- **Decision & justification:** Student: "`()()` is an IIFE so the function runs immediately, `async` to send the request, `void` is considered good practice for an IIFE." Correct on IIFE; `async`/`void` reasons refined below.
- **Concepts explained:** `async` is needed to use `await` inside, not to send a request (`fetch` works without it). The effect callback itself can't be `async`, because React expects it to return a cleanup function or nothing, and an `async` function always returns a Promise. `void` explicitly discards the returned Promise: "we don't await it on purpose, errors are handled by the try/catch inside".
- **TODO:** Narrow the stored state type to success|error; manual browser check (offline message, canceled requests); commit.

## 2026-12-13 — Explain-back: why the effect callback isn't `async`

- **Did:** Student answered the follow-up question.
- **Options considered:** n/a — explain-back check, not a design decision.
- **Decision & justification:** Student: "because `async` always returns a Promise, not a cleanup function." Correct.
- **Concepts explained:** React would receive a Promise in place of the cleanup, so `controller.abort()` would never run on query change or unmount.
- **TODO:** Narrow the stored state type to success|error; manual browser check (offline message, canceled requests); commit.

## 2026-12-13 — Narrow stored search result type; friendly offline message

- **Did:** Student added `SearchResult = Extract<SearchState, { status: 'success' | 'error' }>` and used it for the hook's stored state. Added a shared `fetchJson<T>` helper in `src/api/open-meteo.ts` that turns a network `TypeError` into "No internet connection. Check your network and try again." (with `cause`), rethrows other errors (including AbortError), and keeps the `!response.ok` message. Student reports a manual browser check: several cities, unknown city, offline, and two quick searches all work. Checks green: tsc, lint, format, tests (1/1).
- **Options considered:** Where to map the technical "Failed to fetch" to a friendly message: in the API layer, or in the hook/UI.
- **Decision & justification:** Student chose the API layer (`fetchJson`): "it is better to catch it in the request layer, where `fetch` is called."
- **Concepts explained:** `fetch` rejects with `TypeError` when offline, but with `AbortError` (a `DOMException`, not a `TypeError`) when cancelled, so the abort still reaches `controller.signal.aborted` in the hook.
- **TODO:** Done: empty `if` removed, `query` shorthand. `fetchedAt` moved after the request, so it now means "when the data arrived", matching the student. Next: commit.

## 2026-12-13 — Plan the result UI (Loader, ErrorMessage with Retry, WeatherCard)

- **Did:** Feature 3 committed (`b638922`). Planned how the search result is displayed (no code yet).
- **Options considered:** (1) WeatherCard props: the whole result object vs separate fields. Criteria: reuse in `SavedLocationItem` (`SavedLocation` shape), how much the card knows about where data comes from. (2) Temperature formatting (`tempC` + `units` → `"3 °C"`): inside WeatherCard vs a `utils` function. Criteria: reuse, separate testability. (3) Show a description for the weather code or not. (4) How `onRetry` in App makes `useWeatherSearch` refetch. Reading: `docs/hooks.md` (useEffect dependencies), `docs/README.md` (props).
- **Decision & justification:** (1) Separate fields: "so it is easier to pass into a saved location." (2) `utils`: "to reuse it and test it separately." (3) Deferred by student: temperature only for now, revisit when the UI is done. (4) `onRetry` calls `setQuery({ ...query })`: a new object, so the effect sees a changed dependency and refetches.
- **Concepts explained:** `setQuery` with the same object is skipped by React (`Object.is`), and the effect dependency does not change either; a spread copy is a new reference with the same data.
- **TODO:** Implement the formatting util, Loader, ErrorMessage, WeatherCard (in that order).

## 2026-12-13 — `formatTemperature` util

- **Did:** Student wrote `formatTemperature(tempC, units)` in `src/utils/format-temperature.ts`: converts to °F for imperial first, then rounds, and returns `"N °C"` / `"N °F"`. Checked: `3.4 metric → "3 °C"`, `3.4 imperial → "38 °F"`, `-0.3 metric → "0 °C"`. tsc, lint and format pass.
- **Options considered:** Same file as the converters vs a separate file; order of rounding and conversion.
- **Decision & justification:** Separate file `format-temperature.ts`, convert then round, following the earlier decision to round only at display.
- **Concepts explained:** `Math.round(-0.3)` is `-0`, but a template literal turns `-0` into `"0"`, so no `-0 °C` is shown.
- **TODO:** Optional: compute only the value that is needed. Tests for this util come with Feature 8. Next: Loader.

## 2026-12-13 — Loader component

- **Did:** Student created `src/components/Loader.tsx` (`<p role="status">Loading...</p>`), shared by search and saved locations, with no props. Lint fails: `jsx-a11y(prefer-tag-over-role)` asks for the semantic `<output>` tag instead of `role="status"`. Not wired into App yet.
- **Options considered:** Folder (`features/search` vs shared `components`), props or fixed text, `role="status"` for screen readers and `getByRole` in tests.
- **Decision & justification:** Shared `src/components/`, fixed text, status role. Justification inferred from the earlier plan that saved items also have a loading state; to be confirmed by the student.
- **Concepts explained:** `<output>` has an implicit `status` role, so `getByRole('status')` still finds it.
- **TODO:** Fix the lint error, render `<Loader />` in App for the loading state.

## 2026-12-13 — Wire Loader into App; barrel files

- **Did:** `Loader` now renders `<output>Loading...</output>`, which fixes the lint error. App dropped `getStatusResult()` and now renders each status with `status === ... && <JSX />`, showing the idle hint and `<Loader />`. Student added barrel `index.ts` files for `components`, `features`, `features/search`, `features/search/components`, `hooks` and `utils`, and App imports through them. Checks pass: tsc, lint, format, tests. **Regression:** the error and success states are no longer rendered, so a failed search or a found city shows an empty results area.
- **Options considered:** Shared `components/` vs `features/search/` for Loader.
- **Decision & justification:** Shared `src/components/`: "because it is also used for saved cities."
- **Concepts explained:** `<output>` has an implicit `status` role.
- **TODO:** Restore error and success rendering (ErrorMessage with Retry, WeatherCard come next). `formatTemperature` still computes °F before the branch (optional).

## 2026-12-13 — ErrorMessage with Retry; barrel files simplified

- **Did:** Student created `src/components/ErrorMessage.tsx` (props `message: string`, `onRetry: () => void`; `<p role="alert">` plus a Retry button) and rendered it in App for `status === 'error'`. `handleRetry` narrows with `if (!query) return;` and then calls `setQuery({ ...query })`. Barrels flattened: `features/index.ts` re-exports `SearchBar` directly, and the nested `features/search/**/index.ts` files were removed. Checks pass: tsc, lint, format, tests.
- **Options considered:** Barrel files: shorter imports vs extra hops when navigating. Error accessibility: `role="alert"`.
- **Decision & justification:** Barrels kept: "they give short imports and are easier to read; I removed the deep re-exports." `role="alert"` so the error is announced immediately.
- **Concepts explained:** Narrowing `SearchQuery | null` with an early return, the same pattern as in the hook.
- **TODO:** `ErrorMessage` is not exported from `components/index.ts` (App imports it by path). Success state is still not rendered; WeatherCard is next.

## 2026-12-13 — Show `fetchedAt` in WeatherCard?

- **Did:** Checked the spec: `fetchedAt` must be stored (fixed `SavedLocation` shape, already returned by `getWeather`), but showing it is not required.
- **Options considered:** Show "updated at …" now vs later. Criteria: whether users can tell cached data is stale after a reload; locale/timezone-dependent formatting makes tests harder; storing it already makes adding it later easy.
- **Decision & justification:** Deferred by student: "the data is already stored, I'll add it later." Revisit with saved locations (cached data).
- **Concepts explained:** Difference between what the spec requires to store and what it requires to display.
- **TODO:** Implement WeatherCard (folder, which `units` to pass, `<article>` semantics).

## 2026-12-13 — WeatherCard

- **Did:** Student committed `985a7bf` (Loader, ErrorMessage, formatTemperature). In that commit the success state was still not rendered; it is fixed now. Student then created `src/components/WeatherCard.tsx` (props `name`, `units`, `weather: Weather`; `<article>` with an `<h2>` city name, formatted temperature and the raw `weather.code`) and rendered it in App for `success`, passing `search.units`. Also: `ErrorMessage` and `WeatherCard` are exported from `components/index.ts`, and the Retry button has `type="button"`. Checks pass: tsc, lint, format, tests.
- **Options considered:** Units for the card (current selector vs `search.units`), `<article>` + heading level.
- **Decision & justification:** `search.units`, following the earlier decision that a result is shown in the units it was searched with. `<article>` with `<h2>` under the page `<h1>`.
- **Concepts explained:** `weather` is optional in `SavedLocation`, so the list will need a fallback when there is no weather yet.
- **TODO:** Done: raw `weather.code` removed until a description is added (student: "removed the code until the description is done"). Student did a manual browser check (units after search, Retry). Next: commit.

## 2026-12-14 — Saved locations: `useState` vs `useReducer`

- **Did:** WeatherCard committed (`088dece`). Student listed the actions on the collection: add, remove, refetch start (`loading`), refetch success (`success` + new weather), refetch failure (`error` + message). No code yet.
- **Options considered:** `useState` vs `useReducer` for the `SavedLocation[]` collection with a per-item lifecycle. Criteria: how many distinct updates exist and where their logic lives; unit-testing the update logic without rendering; concurrent refetches resolving out of order. Reading: `docs/hooks.md` → Basic Hooks (`useState`), Advanced Hooks (`useReducer`); React docs "Extracting State Logic into a Reducer".
- **Decision & justification:** `useReducer`: "all the logic is in one pure function, easier to test." Earlier explanation by the student: `reducer(state, action) → newState`, so a test like "an error for id=2 doesn't touch the others" is a few lines without rendering.
- **Concepts explained:** A counter-argument to prepare for review: with `useState`, the updates can also be extracted into pure functions. The difference is one function plus `dispatch(action)` vs several functions and setters across handlers.
- **TODO:** Student owes an answer on concurrent refetches (why actions carry `id` and update from the current state). Next: design the action types and the reducer file.

## 2026-12-14 — Saved locations: action design (part 1)

- **Did:** Planned the reducer contract (no code yet).
- **Options considered:** Who creates `id` (reducer vs dispatcher), how duplicates are handled, file placement.
- **Decision & justification:** (1) The caller of `dispatch` creates `id`: "the reducer only performs actions." (2) Duplicates are not added: the reducer returns the state unchanged, and the Save button can be disabled. (3) Types go in `saved-location` types; the reducer lives inside the feature folder.
- **Concepts explained:** A pure reducer can't call `crypto.randomUUID()`, because the same input must give the same output (deterministic tests).
- **TODO:** Duplicate rule chosen: same `latitude` + `longitude` means the same city, `units` ignored. Reason to be given in one line. Write the `Action` union. Answer the concurrent refetch question.

## 2026-12-14 — Explain-back: concurrent refetches

- **Did:** Student answered the concurrent refetch question.
- **Options considered:** n/a — explain-back check, not a design decision.
- **Decision & justification:** Student: the reducer receives the **current** state. Correct; full reasoning below.
- **Concepts explained:** React queues dispatched actions and calls the reducer with the latest state each time. With `id` in the action, "success for Paris" changes only the Paris item of the current list, so a later "success for London" doesn't overwrite it.
- **TODO:** The `Action` union is not in the code yet (`src/types/saved-location.ts` is unchanged, maybe not saved). Reason for the coordinates duplicate rule still owed.

## 2026-12-14 — `SavedLocationsAction` union

- **Did:** Student added `SavedLocationsAction` to `src/types/saved-location.ts`: `add { location: SavedLocation }`, `remove { id }`, `refetchStart { id }`, `refetchSuccess { id; weather: Weather }`, `refetchError { id; error: string }`. tsc, lint and format pass.
- **Options considered:** What data each action carries. `add` takes a fully built `SavedLocation`, so `id` comes from the caller (earlier decision).
- **Decision & justification:** As above. Every per-item action carries `id`, so only the matching item changes.
- **Concepts explained:** Discriminated union on `type`, the same pattern as `SearchState` on `status`.
- **TODO:** Decide the initial `status`/`weather` of an added item. Reason for the coordinates duplicate rule still owed. Next: write the reducer.

## 2026-12-14 — `savedLocationsReducer`

- **Did:** Student wrote `src/features/saved-locations/saved-locations-reducer.ts`. `add` skips a duplicate (same `latitude` + `longitude`) and returns the same `state`, otherwise appends. `remove` uses `filter`. `refetchStart`, `refetchSuccess` and `refetchError` use `map` and change only the item with the matching `id`. `refetchStart` clears `error`; `refetchError` keeps the previous `weather`. Everything is immutable (spread/`map`/`filter`). tsc, lint and format pass.
- **Options considered:** Initial `status`/`weather` of an added item; clearing `error`; keeping `weather` on failure; exhaustive check.
- **Decision & justification:** Added item: `status: 'success'` with the weather from the search result, because "otherwise London appears without a temperature and the user has to refetch data that was on screen a second ago."
- **Concepts explained:** Returning the same `state` reference lets React skip a re-render; `map`/`filter`/spread produce new arrays and objects.
- **TODO:** Optional `default` exhaustive check with `never`. Duplicate rule reason given: "coordinates are more reliable than the name." Save button placement chosen: in App next to WeatherCard (the card is reused by saved locations, which don't need Save). Next: commit types + reducer, then `useReducer` in App.

## 2026-12-14 — Start wiring saved locations into App

- **Did:** Types and reducer committed (`cfe4899`). Work in progress: App calls `useReducer(savedLocationsReducer, [])`; the success branch wraps WeatherCard and a Save button (no handler yet) in a `<div>`; the reducer is exported from `features/index.ts`; an empty `create-saved-location.ts` helper file exists.
- **Options considered:** Where to build the `SavedLocation` object (inline in the handler vs a separate helper); how App knows the current result is already saved.
- **Decision & justification:** In progress: the student started a separate `createSavedLocation` helper.
- **Concepts explained:** —
- **TODO:** Helper signature and who creates `id`; "already saved" check; Save handler with `dispatch`.

## 2026-12-14 — Save to the list: `createSavedLocation`, `isSameLocation`, `SearchResult`

- **Did:** Student wrote a pure `createSavedLocation(result, id)` (`status: 'success'`, weather from the search) and an `isSameLocation(a, b)` util (coordinates), now used in both the reducer and App. App derives `isSaved` during render and `handleSave` dispatches `add` with `crypto.randomUUID()`. The status rendering moved into a new `features/search/components/SearchResult.tsx` (props `search`, `isSaved`, `onSave`, `onRetry`); its Save button is `disabled={isSaved}`. tsc, lint, format and tests pass.
- **Options considered:** `id` generated inside the helper vs passed in; where the "already saved" check lives.
- **Decision & justification:** `id` is a parameter, so the helper stays pure and testable. The check is a separate function shared by the reducer and App, so it isn't duplicated.
- **Concepts explained:** `isSaved` is derived from state, not stored, the same pattern as `loading` in `useWeatherSearch`.
- **TODO:** Done: `SearchResult` moved after the search section, so it is a sibling results area again. Reason for extracting it: "so App is not cluttered." The saved list is not rendered yet (next: SavedLocations / SavedLocationItem).

## 2026-12-14 — Plan the saved list (SavedLocations / SavedLocationItem)

- **Did:** Planned the list components (no code yet).
- **Options considered:** (1) Pass `dispatch` down vs callbacks `onRemove(id)` / `onRefetch(id)`. Criteria: what the list component knows, testing without the reducer, changing the storage later. (2) What an item shows per status. (3) `key`: `id` vs array index. (4) Empty state.
- **Decision & justification:** (1) Callbacks: "all the logic is in App, it controls the project, and testing is easier." (2) While loading, show the old temperature and an "updating" indicator next to it; on error, show a Retry button. (3) `key={location.id}`: "it's easier for React not to get confused if the list changes." (4) Empty list shows "No saved locations yet".
- **Concepts explained:** —
- **TODO:** Done: without `weather` the item shows the name and "No data yet", and the same Refetch button updates it. Per-item refetch must run through `useEffect` (Feature 6), which is a separate decision before wiring `onRefetch`. Implement SavedLocations and SavedLocationItem.

## 2026-12-14 — SavedLocationItem

- **Did:** Student wrote `src/features/saved-locations/components/SavedLocationItem.tsx`: an `<li>` showing WeatherCard when `weather` exists, otherwise "<name> - No data yet"; Loader while `loading`; ErrorMessage with Retry → `onRefetch(id)` on `error`; an Update button (disabled while loading) and a Remove button. tsc, lint and format pass.
- **Options considered:** —
- **Decision & justification:** Implements the plan from the previous entry.
- **Concepts explained:** —
- **TODO:** Done: `Remove <name>` label moved to the Remove button. Still open: the Update button has no per-city label. Decisions: make `onRetry` optional in ErrorMessage (no Retry in list items, where Update does the same); headings are `<h2>` for the SavedLocations title and `<h3>` for items. Neither is implemented yet; the student must also choose how WeatherCard gets a different heading level. Next: SavedLocations list + wiring in App.

## 2026-12-14 — Item labels, optional Retry, heading level

- **Did:** Update button now has `aria-label="Update <name>"`. `onRetry` is optional in ErrorMessage, and SavedLocationItem no longer passes it. tsc, lint and format pass.
- **Options considered:** Heading level in WeatherCard: a `headingLevel` prop vs heading rendered outside vs keep `<h2>` everywhere. Criteria: readability, screen-reader outline, extra props and code.
- **Decision & justification:** `headingLevel` prop: "so the card can be reused."
- **Concepts explained:** —
- **TODO:** Done: ErrorMessage renders Retry only when `onRetry` is passed (`onRetry && ...`). WeatherCard has `headingLevel?: 2 | 3` and picks `h3`/`h2` into a capitalised `Heading` variable. Still open: SavedLocationItem does not pass `headingLevel={3}` yet. Next: SavedLocations list + wiring in App.

## 2026-12-14 — Explain-back: capitalised JSX tag variable

- **Did:** Student explained why `Heading` is capitalised.
- **Options considered:** n/a — explain-back check, not a design decision.
- **Decision & justification:** Student: "React can render a tag from a variable if it starts with a capital letter." Correct; mechanism refined below.
- **Concepts explained:** JSX treats a lowercase name (`<heading>`) as a literal HTML tag string and a capitalised one (`<Heading>`) as a JS variable reference, so the variable's value (`'h2'`/`'h3'` or a component) is rendered.
- **TODO:** Commit the current state, then SavedLocations + App wiring.

## 2026-12-14 — SavedLocations list wired into App

- **Did:** SavedLocationItem committed (`431fae8`, with `headingLevel={3}`). Student wrote `SavedLocations.tsx`: a `<section>` with `<h2>Saved Locations</h2>`, "No saved locations" when empty, otherwise `<ul>` + `map` with `key={location.id}`. App renders it as the third area; `handleRemove` dispatches `remove`; `onRefetch` is a no-op placeholder. tsc, lint, format and tests pass.
- **Options considered:** —
- **Decision & justification:** Implements the earlier plan (callbacks, `id` as key, empty state).
- **Concepts explained:** —
- **TODO:** `id: id` can be shorthand. Manual browser check (Save → listed → Remove → Save enabled again). Next decision: how per-item refetch runs through `useEffect` (Feature 6).

## 2026-12-14 — Per-item refetch: where the `useEffect` lives

- **Did:** Decision only, no code yet.
- **Options considered:** A: an effect per `SavedLocationItem` (or a hook it calls) that fetches when its `status` becomes `'loading'`. B: one effect in App (or an App-level hook) that watches the whole list. Criteria: abort when an item is removed mid-load; duplicate requests when the list changes; components staying presentational; testing with a mocked `fetch`. Reading: `docs/hooks.md` → Basic Hooks (`useEffect` deps and cleanup), React docs `useEffect` → "Fetching data".
- **Decision & justification:** A, an effect per item: "so that abort is called on removal" (the item's cleanup runs on unmount).
- **Concepts explained:** —
- **TODO:** Student answers: callbacks `onRefetchSuccess` / `onRefetchError`; effect deps `latitude, longitude, units, status`; logic goes into a custom hook so the item stays presentational. Open: function props in effect deps change identity on every App render.

## 2026-12-14 — Stable callbacks inside the refetch effect

- **Did:** Decision only, no code yet.
- **Options considered:** `useCallback` in App vs `useEffectEvent` inside the hook vs leaving callbacks out of deps and silencing `react/exhaustive-deps`. Criteria: where the fix lives (App vs hook); what happens if a future caller forgets `useCallback`; whether silencing the linter can be defended at review. Reading: `docs/hooks.md` → Advanced Hooks (`useCallback`), React docs "Separating Events from Effects".
- **Decision & justification:** `useEffectEvent`: "the solution lives in the hook, so App doesn't have to remember `useCallback`."
- **Concepts explained:** Student traced it: a function declared in App is new on every render, so as an effect dep it changes every time. The loading item's effect would clean up (`abort`) and refetch on every App render.
- **TODO:** Implement the refetch hook, item callbacks, and App handlers (`refetchStart` / `refetchSuccess` / `refetchError`).

## 2026-12-14 — `useLocationRefetch` hook

- **Did:** Student wrote `src/hooks/location-refetch.ts`. The hook takes `latitude`, `longitude`, `units`, `status` and two callbacks. Callbacks are wrapped in `useEffectEvent`. The effect returns early unless `status === 'loading'`, calls `getWeather` with an `AbortController`, ignores aborted errors, and aborts in cleanup. Deps are `[status, latitude, longitude, units]`. tsc, lint (no `exhaustive-deps` warning) and format pass.
- **Options considered:** —
- **Decision & justification:** Implements the earlier decisions: per-item effect, primitive deps, `useEffectEvent`.
- **Concepts explained:** —
- **TODO:** Done: the hook now takes one object `{ location, onRefetchSuccess, onRefetchError }`, destructures primitives for deps (`id, status, latitude, longitude, units`), passes `id` to the callbacks, uses lowercase names, and is exported from `hooks/index.ts`. Nit: the interface is named `...Props` (hooks take params/options). Next: use it in SavedLocationItem, pass callbacks through SavedLocations, App handlers.

## 2026-12-15 — Per-item refetch wired; `useSavedLocations` hook

- **Did:** `SavedLocationItem` calls `useLocationRefetch`; `SavedLocations` passes `onRefetchSuccess` / `onRefetchError` through. Student also added `src/features/saved-locations/use-saved-locations.ts`: it wraps `useReducer(savedLocationsReducer, [])` and returns `savedLocations` plus named functions `add`, `remove`, `refetchStart`, `refetchSuccess`, `refetchError`, so App no longer calls `dispatch`. App passes these straight to the components. tsc, lint, format and tests pass.
- **Options considered:** Extracting the reducer wiring into a feature hook was not discussed beforehand.
- **Decision & justification:** `useSavedLocations`: "a hook so localStorage is connected in one place."
- **Concepts explained:** Prop drilling (passing props through a component that does not use them).
- **TODO:** Student reports the browser check passed ("everything works"). Explain-back on prop drilling: it becomes a problem "when there are many levels". Next: commit, then `useLocalStorage` (Feature 5).

## 2026-12-15 — `useLocalStorage` design (Feature 5)

- **Did:** Decision only, no code yet.
- **Options considered:** A: a `useState`-like `[value, setValue] = useLocalStorage(key, initial)`. B: read the initial value for the reducer's init function plus a hook that saves on every change. Criteria: reuse beyond saved locations; fitting with `useReducer` (its third argument, the init function); corrupted storage; what is persisted (a `loading` item after reload); typing without `any`. Reading: `docs/hooks.md` → Custom Hooks; React docs `useReducer` → initializer function.
- **Decision & justification:** B: the reducer's init function plus a saving hook. Corrupted data → `try/catch` and a fallback. An item saved as `loading` resumes its refetch after reload: kept on purpose. `JSON.parse` result typed as `unknown` with a minimal shape check.
- **Concepts explained:** —
- **TODO:** Why B: "because the state is in the reducer" (a `useState`-like hook would own a second copy of the state). Shape check: the generic hook takes a validator function as a parameter (type guard). Implement.

## 2026-12-15 — `useLocalStorage` implemented

- **Did:** Student wrote `src/hooks/use-local-storage.ts`. `readLocalStorage<T>(key, fallback, isValid)` does `getItem` → `JSON.parse` as `unknown` → type guard → value or fallback, all inside `try/catch`. `useLocalStorage<T>(key, value)` writes `JSON.stringify(value)` in an effect on `[key, value]`. `isSavedLocationArray` (type guard) lives in the saved-locations feature. `useSavedLocations` uses `readLocalStorage` as the `useReducer` init function and calls `useLocalStorage` with key `weather:saved-locations`. tsc, lint, format and tests pass.
- **Options considered:** How the hook hands the initial value to the reducer (separate read function vs returning it from the hook).
- **Decision & justification:** A separate generic `readLocalStorage` function used as the reducer initializer, plus a write-only hook.
- **Concepts explained:** `Array.isArray(unknown)` narrows to `any[]`, so `item.id` compiles without a real check.
- **TODO:** Student: guard depth is enough, "only the app writes this data", so `status`/`weather` stay unchecked. Review defense: "the reducer needs the initial value before the first render, via its init function, and a hook can only save after it. So reading is a function I pass to `useReducer`, and the hook syncs. Both live in the `useLocalStorage` module and both are reusable, e.g. for units." Browser check passed. Committing. Earlier: the guard annotates `item: unknown` (no `any` leak) and checks `id`, `name`, `latitude`, `longitude`, `units` with `in` + `typeof`; `setItem` is wrapped in `try/catch`; import goes through `hooks/index.ts`. Still open: `status` and `weather` are not checked; the student should be ready to defend the read-function + write-hook split at review; browser check; commit.

## 2026-12-15 — Error Boundary design (Feature 7)

- **Did:** Decision only, no code yet (resolves the placement deferred on the first day).
- **Options considered:** Placement: A, around the whole `<App />`; B, around each area inside App; C, around each `SavedLocationItem`. Criteria: what stays on screen after a crash, whether the user can continue, extra code and tests. Also: fallback content and recovery, where to log, how the test button throws during render. Reading: `docs/README.md` → Error Boundary link; React docs `Component` → "Catching rendering errors with an Error Boundary".
- **Decision & justification:** Placement A: "so the app doesn't crash entirely." Fallback: "Something went wrong" plus "Try again", which resets `hasError` so the children remount with clean state; if the cause is in saved data, the fallback shows again but the app doesn't hang. Logging: `console.error` in `componentDidCatch`, because Feature 7 requires logging and "console stays clean" is about request errors. CrashButton: `onClick` sets `shouldCrash = true`, and the error is thrown during render (`if (shouldCrash) throw ...`).
- **Concepts explained:** Error boundaries don't catch errors from event handlers, only from rendering and lifecycle.
- **TODO:** Justification clarified by the student: "not a white screen, but a clear message with a way out." CrashButton goes inside App (in the header next to the title), so it is inside the boundary. Student traced "Try again": App remounts, so the search result, input text, units and query (plain state) are lost, and saved locations stay because the reducer reads them from localStorage on start. Implement ErrorBoundary + CrashButton.

## 2026-12-15 — ErrorBoundary and CrashButton

- **Did:** Student wrote `src/components/ErrorBoundary.tsx`, a class `Component<{ children: ReactNode }, { hasError: boolean }>`. `getDerivedStateFromError` sets `hasError`, `componentDidCatch` does `console.error(error, info)`, and the fallback is `<div role="alert">` with "Something went wrong." plus a "Try again" button (arrow function → `setState({ hasError: false })`). `CrashButton.tsx` stores `shouldCrash` in state and throws during render. `main.tsx` wraps `<App />` in `<ErrorBoundary>` inside `StrictMode`. tsc, lint, format, tests and harness check pass.
- **Options considered:** —
- **Decision & justification:** Implements the design from the previous entry.
- **Concepts explained:** —
- **TODO:** Done: `<CrashButton />` rendered in the search section next to the `<h1>`. `main.tsx` imports ErrorBoundary by path with a `.tsx` extension (matches the existing App import). Browser check done by the student (crash → fallback → Try again → saved city still listed; 2 error records in the console). Explain-back: after "Try again" the app doesn't crash again "because `shouldCrash` lives in CrashButton's own state, which is lost when the component unmounts." Next: commit.

## 2026-12-15 — Testing strategy (Feature 8)

- **Did:** Decision only, no tests yet.
- **Options considered:** What to test first (pure functions, hooks, components) and what counts as an implementation detail. Network mocking: A, `vi.mock` of the `open-meteo` module; B, stub the global `fetch`; C, MSW (not installed). Criteria: which of the student's own code actually runs (e.g. `fetchJson` error messages), coupling to internals, setup cost. Behaviour vs implementation: what the user sees vs which setter was called. Reading: `docs/README.md` → Vitest / Testing Library links (RTL "Guiding Principles", query priority).
- **Decision & justification:** (1) Start with the pure functions. (2) B, stub `fetch`: "one test checks both the hook and the API layer." (3) Test behaviour, not implementation: "the test checks what the user sees."
- **Concepts explained:** —
- **TODO:** Feature 7 committed (`1d1c4ca`). List the reducer test cases, then write them.

## 2026-12-15 — Reducer tests

- **Did:** Student wrote `saved-locations-reducer.test.ts`: 7 tests with `london`/`paris` fixtures covering add, duplicate add (`toBe` same reference), remove, refetchStart (status + cleared error), refetchSuccess, refetchError, and "other locations unchanged" (`toBe(paris)`). 8/8 tests pass. Reducer coverage: 100% statements, 84.6% branches (lines 23–29: the non-matching branch of `refetchSuccess`/`refetchError`). Overall statements 29.5%, below the 80% threshold.
- **Options considered:** Shared fixtures vs a factory function.
- **Decision & justification:** Student used two constant fixtures plus spread overrides.
- **Concepts explained:** `toBe` (same reference) vs `toEqual` (same content).
- **TODO:** Done: refetchSuccess/refetchError tests now use two-item lists, and refetchError asserts the old `weather` is kept. Immutability (`Object.freeze`) is optional and not added. Next: other pure functions, then hooks and components.

## 2026-12-15 — Tests for pure utils

- **Did:** Student added `format-temperature.test.ts` (metric, imperial, rounding, `-0.3 → "0 °C"`), `temperature-convert.test.ts` (0/32 and 100/212 both directions) and `is-same-location.test.ts` (equal, longitude differs). 18/18 tests pass; tsc, lint and format pass. Overall statements 33.6%.
- **Options considered:** —
- **Decision & justification:** Follows the strategy "pure functions first".
- **Concepts explained:** —
- **TODO:** Done: `create-saved-location.test.ts` (whole object via `toEqual`) and `is-saved-location.test.ts` (non-array, missing fields, valid). 22 tests pass. Still: the guard's `null`/non-object item branch is untested; optional latitude-differs case. An empty `SearchBar.test.ts` fails lint (`unicorn(no-empty-file)`) and Vitest, and needs `.tsx` for JSX. Tests not committed yet. Most remaining coverage is in components and hooks (App, open-meteo, hooks), so next come RTL tests with a stubbed `fetch`. Commit the tests.

## 2026-12-15 — App integration tests (stubbed `fetch`)

- **Did:** Student chose to test App next "to raise coverage quickly" and removed the empty `SearchBar.test.ts`. `App.test.tsx` stubs `fetch` with `vi.stubGlobal` (routing geocoding vs forecast by URL), clears `localStorage` in `beforeEach` and calls `vi.unstubAllGlobals()` in `afterEach`. Tests: search → heading "London"; save → refetch (waits for "Update London" to be enabled again) → remove → empty text; "City not found" via `{}` geocoding; offline via a rejected `TypeError` → "No internet connection…" in the alert. 25/25 tests pass. Coverage: statements 82.6%, branches 71.7%, functions 87.7%, lines 84.1%, all above the thresholds.
- **Options considered:** Order of tests: component units (SearchBar) vs App integration first.
- **Decision & justification:** App first, "to raise coverage quickly" (one test runs App, SearchBar, hooks, API layer and components).
- **Concepts explained:** —
- **TODO:** ErrorBoundary 0% and CrashButton 60% (Feature 7 untested). Retry (App 26–28), units select (SearchBar 32–33) and `useLocalStorage` read fallbacks untested. The refetch test doesn't prove that new data arrived (same mock temperature both times). The task lists tests for "the custom hook" (`renderHook` could test one directly). Commit the tests.

## 2026-12-15 — ErrorBoundary test

- **Did:** Committed in `ce03051` together with the other tests. The test renders `<ErrorBoundary><App /></ErrorBoundary>` with `console.error` silenced by `vi.spyOn(...).mockImplementation`, clicks the crash button, expects the alert "Something went wrong", clicks "Try again" and expects the search textbox back. 26/26 tests pass. Coverage: statements 89.9%, branches 76.8%, functions 94.7%, lines 92.0%; ErrorBoundary and CrashButton are fully covered.
- **Options considered:** Trigger via the real CrashButton inside App vs a tiny throwing child component.
- **Decision & justification:** Real CrashButton inside App, which tests the actual Feature 7 demo flow.
- **Concepts explained:** Silencing expected console errors with a spy.
- **TODO:** The spy is never restored (`mockRestore` / `vi.restoreAllMocks`). The test doesn't assert that the error was logged, which Feature 7 requires (the spy could check it). Still open: Retry (App 26–28), units select, refetch test with identical temperatures, a direct hook test. Then deploy.

## 2026-12-15 — Plan: refetch test with new data; direct hook test

- **Did:** Decisions only.
- **Options considered:** Whether the refetch test proves new data (both mocked responses are 10). Whether hooks covered only through App satisfy "tests for the custom hook" (`renderHook` alternative).
- **Decision & justification:** Student: "No, the test doesn't prove it: both responses are the same. I'll mock the second weather request to return 20 instead of 10 and check that 20 appears on screen." Add a separate `useLocalStorage` test with `renderHook`: "the task explicitly requires a hook test."
- **Concepts explained:** —
- **TODO:** Deferred by student: "maybe let's finish and deploy". The refetch-with-20 test, the direct `renderHook` test (which the student said the task requires), asserting the logged error and restoring the spy are all postponed. Revisit before submitting the PR. Coverage thresholds are already met.
