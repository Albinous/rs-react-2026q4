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
