# Decision log — Mini-shop (Task 3)

## 2026-12-25 — Plan: components, data, API

- **Did:** Student sketched the component tree and data ownership before any code.
- **Options considered:** Data source — FakeStore API vs local `products.json`. Criteria: what is server data vs client state vs derived values.
- **Decision & justification:** Layout → Header (NavLink «Products» / «Cart», CartSummary with count and total visible on every page, ThemeToggle) + Outlet → ProductsPage (ProductList → ProductCard with «Add to cart») and CartPage (CartItem with + / − / remove, and the total). Products come from the server. The cart stores which product and how many; total sum and total count are computed "so I don't forget to update them when storing". FakeStore API "for practice".
- **Concepts explained:** server data vs client state vs derived state.
- **TODO:** Router choice (the plan uses NavLink/Outlet) needs an explicit decision. Store shape is next.

## 2026-12-25 — State library

- **Did:** Chose the state library. No code yet.
- **Options considered:** Redux Toolkit vs Zustand. Criteria: structure vs boilerplate, selective subscriptions, immutability model, persistence/devtools tooling, resetting the store in tests, and the pairing with Task 4 (RTK Query / TanStack Query). Reading: `docs/state-management.md` → Theory, Questions to weigh.
- **Decision & justification:** Redux Toolkit — "more common in job listings and existing projects; strict structure (slices, actions, selectors) makes data flow predictable. Cost: more boilerplate, and I'll set up localStorage myself."
- **Concepts explained:** —
- **TODO:** Store shape / slices; persistence approach.

## 2026-12-25 — Router

- **Did:** Chose the router. No code yet.
- **Options considered:** React Router vs TanStack Router vs no router. Criteria: what "persists across navigation" (Feature 4) actually requires, setup cost vs prior experience, fit with the rest of the stack. Reading: `docs/router.md`.
- **Decision & justification:** React Router — "I used it in the previous project."
- **Concepts explained:** —
- **TODO:** —

## 2026-12-25 — Store shape (cart)

- **Did:** Designed the cart item shape and where products live. No code yet.
- **Options considered:** Cart item as (a) `id` + `quantity` vs (b) a copy of the product fields + `quantity`. Cart as `CartItem[]` vs `Record<id, CartItem>`. Products in a Redux slice vs component state. Criteria: what CartPage shows after a reload before products load, what happens when the server price changes, how often you look up by id, and the Task 4 server-data layer. Reading: `docs/state-management.md` → Redux Toolkit (`createSlice`, selectors).
- **Decision & justification:** (b) a copy of the product fields + quantity — "after a reload the cart still renders even if products haven't loaded yet; if the price changes, the cart keeps the old price, like real shops." Cart stored as an array — "easier to render, store and iterate." Products not in Redux, but in a hook or a router loader.
- **Concepts explained:** —
- **TODO:** Hook vs loader for products is still open. Next: list the cart actions and selectors; decide Context vs store for theme and cart.

## 2026-12-25 — Cart slice contract (draft)

- **Did:** Installed `@reduxjs/toolkit`, `react-redux`, `react-router` (installed by the student). Drafted the cart behavior. No slice code yet.
- **Options considered:** Which product fields to copy into the cart item. Edge cases: «Add to cart» for an item already in the cart; «−» when quantity is 1. Which selector ProductCard subscribes to. Reading: `docs/state-management.md` → Redux Toolkit.
- **Decision & justification:** Cart item copies `id`, `title`, `price`, `description`, `category`, `image`. Item already in the cart → the card shows "added" text or a disabled button; quantity only changes on the cart page. «−» is disabled at quantity 1; removing an item uses a separate «Remove» button. ProductCard subscribes to the quantity of its own product in the store. Justification for the edge-case UX not yet given.
- **Concepts explained:** —
- **TODO:** `quantity` is missing from the `CartItem` type. List the action names. Explain back when `useSelector` re-renders.

## 2026-12-26 — Cart item type finalized; useSelector re-renders

- **Did:** Finalized the `CartItem` fields. No code yet.
- **Options considered:** Which product fields the cart actually displays vs which only end up in `localStorage`.
- **Decision & justification:** `CartItem` = `id`, `title`, `price`, `category`, `image`, `quantity: number`. Added `quantity`, which was missing. Removed `description` because the cart doesn't display it. Edge-case UX (card shows "added"; «−» disabled at 1): Declined — justification owed.
- **Concepts explained:** Student explained back: `useSelector` re-renders only when the new selected value differs from the previous one. Clarified: the comparison is strict reference equality (`===`). A selector returning a primitive (a number) is safe. A selector that builds a new array/object on every call (`.map`/`.filter`) re-renders every time, even if the content is the same. Fixes: select primitives, or use memoized selectors (`createSelector`).
- **TODO:** Action list (names + payloads). How ProductCard's selector receives `id`.

## 2026-12-26 — Cart actions

- **Did:** Defined the cart slice actions. No code yet.
- **Options considered:** Action names and payloads; whether «add» takes the whole product or only an id (where `title`/`price` for the copy come from).
- **Decision & justification:** `addToCart(product)`, `increment(id)`, `decrement(id)`, `removeFromCart(id)`. The total-sum selector returns a number, so it's safe with `===`. Edge-case UX justification (now given, resolving the owed one): "the card is for choosing a product, the cart is for managing quantity: each action has one place, no duplicate buttons."
- **Concepts explained:** —
- **TODO:** How ProductCard's selector receives `id`. Whether reducers guard invariants themselves (decrement at 1, add when already present) or rely on the UI.

## 2026-12-26 — addToCart payload; invariants in reducers

- **Did:** Settled the `addToCart` payload type and where invariants are enforced. No code yet.
- **Options considered:** Converting `Product` → `CartItem` (where, and the payload type). Guarding invariants (decrement at 1, add when already present) in reducers vs relying on the UI. How a selector receives `id`.
- **Decision & justification:** Payload = `Pick<Product, 'id' | 'title' | 'price' | 'image'>`. Reducers guard the invariants themselves — justification not yet given. ProductCard passes `product.id` to the selector.
- **Concepts explained:** Selectors with an argument: `(state, id) => …`, called inside `useSelector` via a closure.
- **TODO:** `category` is in `CartItem` but not in the `Pick`, so resolve the mismatch. One-line reason for guarding in reducers.

## 2026-12-26 — Cart contract closed

- **Did:** Resolved the open points of the cart slice contract. No code yet.
- **Options considered:** Keep `category` in `CartItem` vs add it to the `Pick` (criterion: shown in the cart?). Why reducers guard invariants.
- **Decision & justification:** `category` removed — "not shown in the cart." Final `CartItem` = `id`, `title`, `price`, `image`, `quantity`. Reducers guard invariants because actions can be dispatched outside the UI — "from tests, DevTools."
- **Concepts explained:** —
- **TODO:** Student writes the cart slice (state, 4 reducers, selectors). Open: what the per-product quantity selector returns when the item isn't in the cart.

## 2026-12-27 — Cart slice written (review)

- **Did:** Student wrote `src/features/cart/cart-slice.ts` (`CartProduct` = `Pick<Product, 'id'|'title'|'image'|'price'>`, `CartItem`, 4 reducers with guards, selectors via the slice's `selectors` field) and `src/features/products/types.ts`. AI reviewed it: `tsc` and `oxlint` are clean.
- **Options considered:** Review points: per-product selector shape (quantity vs boolean); the slice `selectors` field and the root-state key; floating-point totals; why `item.quantity += 1` is allowed in a reducer.
- **Decision & justification:** Actions renamed `incrementQuantity` / `decrementQuantity`. Implemented `selectIsInCart(id): boolean` instead of the planned per-product quantity selector — reason not yet given.
- **Concepts explained:** Slice `selectors` are bound to `state[slice.name]`, so the reducer must be mounted under the `cart` key. Destructuring the payload strips extra fields at runtime too.
- **TODO:** Reason for the `selectIsInCart` change. Explain back Immer. Decide where to round/format the total. Next: `configureStore` + `<Provider>` + typed hooks.

## 2026-12-27 — Slice review answers

- **Did:** Closed the open points of the slice review.
- **Options considered:** Per-product selector shape; mounting key in the root reducer; where to format money; Immer.
- **Decision & justification:** `selectIsInCart` returns a boolean — "the card shows only «Add» / «In cart», so it needs a flag; it re-renders only when the flag flips, and +1 in the cart doesn't touch it." The reducer is mounted via `[cartSlice.reducerPath]: cartReducer`, because slice selectors read `state.cart` and a different key would make them throw a TypeError. The total is formatted at display time.
- **Concepts explained:** Student explained back that Immer makes in-reducer "mutation" safe. Expanded: the reducer receives a draft (Proxy). Immer records the changes and produces a new immutable state with structural sharing (untouched items keep their references). A reducer either mutates the draft or returns a new value, never both. Assigning `state.items = …` is a draft change, equivalent to returning `{ ...state, items }`.
- **TODO:** `cartSlice` isn't exported yet (needed for `reducerPath`). Next: `configureStore`, `<Provider>`, typed hooks.

## 2026-12-27 — Store wiring

- **Did:** Student wrote `src/app/store.ts` (`combineReducers` with `[cartSlice.reducerPath]`, a `makeStore(preloadedState?)` factory plus the app `store` singleton, inferred `RootState` / `AppStore` / `AppDispatch`) and `src/app/hooks.ts` (`useDispatch.withTypes` / `useSelector.withTypes`). Wrapped `<App />` in `<Provider>` in `main.tsx` and exported `cartSlice`. AI reviewed: `tsc`, `oxlint`, `oxfmt`, `vitest` all green.
- **Options considered:** A single exported store vs a store factory (criterion: a clean cart per test). Typed hooks vs plain hooks.
- **Decision & justification:** Typed hooks — "so I don't write `(state: RootState) =>` in every component; `useAppSelector` already knows it." Store built through a `makeStore` factory — reason not yet stated.
- **Concepts explained:** Inferring types from the store (`ReturnType`) instead of writing them by hand. `preloadedState` as the entry point for rehydration.
- **TODO:** One-line reason for `makeStore`. Next decision: cart persistence approach.

## 2026-12-27 — makeStore rationale

- **Did:** Recorded the reason for the store factory.
- **Options considered:** A single exported store vs a `makeStore` factory.
- **Decision & justification:** `makeStore` — "each test creates a new clean store (`makeStore()`) so tests don't affect each other."
- **Concepts explained:** —
- **TODO:** Cart persistence approach (options a–d presented, awaiting the student's choice).

## 2026-12-27 — Cart persistence approach

- **Did:** Chose how the cart persists to `localStorage`. No code yet.
- **Options considered:** (a) `store.subscribe` + `preloadedState`; (b) `createListenerMiddleware`; (c) a custom React hook with `useEffect`; (d) a library (redux-persist). Criteria: where the sync logic lives, rehydration before vs after the first render, write frequency, handling of corrupt or old-shape data, testability. Reading: `docs/state-management.md` → Redux Toolkit.
- **Decision & justification:** Declined by student — chose (a) `store.subscribe` + `preloadedState` but gave no reason. Justification still owed.
- **Concepts explained:** —
- **TODO:** One-line reason for (a). Implement load/save with validation and write only when the cart changes.

## 2026-12-27 — Cart persistence: justification given

- **Did:** Student gave the reason for persistence option (a), resolving the owed justification.
- **Options considered:** See "Cart persistence approach" above.
- **Decision & justification:** (a) `store.subscribe` + `preloadedState` — "the cart is there from the first render, the saving lives next to the store rather than in components, minimal code."
- **Concepts explained:** —
- **TODO:** Implement load (keep `makeStore()` clean for tests, handle corrupt JSON, validate shape from `unknown` without `any`) and save (only when `state.cart` changes; handle `setItem` errors) as separate testable functions.

## 2026-12-27 — Persistence design details

- **Did:** Planned the load/save details. No code yet.
- **Options considered:** Read `localStorage` inside `makeStore` vs at the app-store creation line. What to store and under which key. How to detect a cart change in `subscribe`. Validating loaded data. `setItem` errors.
- **Decision & justification:** Read at the app-store line (`store = makeStore(...)`), so `makeStore()` in tests stays clean. Store only the cart, under the key `cart`. Validate the loaded data with a type guard. In `subscribe`, compare `items === previousItems` and skip the write when the cart didn't change — "subscribe runs after every dispatch." Wrap `setItem` in `try/catch`.
- **Concepts explained:** Why reference comparison works here: Immer copies every object on the path to a change, so any cart change yields a new `items` array, and other actions leave it untouched.
- **TODO:** Implement; the subscription also belongs only to the app store, not inside `makeStore`.

## 2026-12-27 — Cart persistence implemented (review)

- **Did:** Student wrote `src/features/cart/cart-storage.ts`: `isCartItem` type guard (`unknown` → `CartItem`, integer `quantity ≥ 1`), `loadCartItems` (try/catch, returns `undefined` on missing, corrupt or invalid data), `saveCartItems` (try/catch), and `persistCart(store)` (subscribe + `items === previousItems`). Wired into `store.ts` only for the app store; `makeStore()` stays clean. AI reviewed: `tsc`, `oxfmt`, tests green; `oxlint` has 1 warning (`no-array-callback-reference` at `cart-storage.ts:28`).
- **Options considered:** Review points: the lint warning and what `every` passes to its callback; the storage key (`mini-shop-cart` vs the planned `cart`); `{ cart: … }` hard-coded vs `cartSlice.reducerPath`; a type-only circular import between `store.ts` and `cart-storage.ts`.
- **Decision & justification:** Storage key changed to `mini-shop-cart` — reason not yet stated.
- **Concepts explained:** `Array.prototype.every` calls its callback with `(value, index, array)`; the lint rule guards against functions that accept extra parameters. A type-only import is erased at compile time, so there's no runtime cycle.
- **TODO:** Fix the lint warning while keeping type narrowing. Reason for the key name. Unit tests for load/save/guard.

> **2026-12-27 — Note:** commit `6b4fded` removed the `AI-COACH-RULES` comment block from `src/main.tsx`. The working tree has it again (`pnpm verify:harness` passes), but the restored block is not committed yet.

## 2026-12-27 — Persistence review fixes

- **Did:** Student fixed the lint warning (`parsed.every((cartItem) => isCartItem(cartItem))`). Narrowing to `CartItem[]` still holds via TS's inferred type predicate. The preloaded state now uses `[cartSlice.reducerPath]` instead of a hard-coded `cart`. `tsc` and `oxlint` are clean.
- **Options considered:** —
- **Decision & justification:** Storage key `mini-shop-cart` — "for uniqueness."
- **Concepts explained:** Student explained back the type-only circular import: `import type` is erased in JS, so `cart-storage` doesn't import `store` at runtime and the cycle exists only for TypeScript. With a value import, one of the modules could be `undefined` during loading.
- **TODO:** Unit tests for load/save/guard (now or in a test step). Products data source: hook vs router loader.

## 2026-12-27 — Cart slice unit tests (review)

- **Did:** Student chose to write tests now. Wrote `src/features/cart/cart-slice.test.ts`: reducers (add with only cart fields, no duplicate, increment/decrement, floor at 1, remove, `it.each` for an unknown id) and selectors (count, total with `toBeCloseTo`, `selectIsInCart`). AI review: 9/10 pass; the "adds a product…" test fails because it compares `state.items` (an array) with a single object. Lint, format and types are clean. The `main.tsx` comment block was restored in commit `c371f4b`; the harness check passes.
- **Options considered:** Review points: the failing assertion; `toEqual(state)` vs `toBe(state)` for no-op actions (Immer returns the same reference when nothing changes); `root()` hard-codes `cart` vs `reducerPath`; `cart-storage` still untested.
- **Decision & justification:** Tests now rather than later (shown by doing it).
- **Concepts explained:** —
- **TODO:** Fix the failing test. Tests for `cart-storage`. Products: hook vs loader decision.

## 2026-12-27 — toBe vs toEqual

- **Did:** Discussed the assertion for no-op actions (`cart-slice.test.ts:56`).
- **Options considered:** `toEqual(state)` (deep equality) vs `toBe(state)` (`Object.is` / reference).
- **Decision & justification:** Student: Immer returns the same object, "so `toEqual`." That conclusion doesn't follow from the reason; the gap was re-explained and student will re-check.
- **Concepts explained:** `toBe` compares references, so it passes only for the same object. `toEqual` compares contents, so it passes for a copy too. If a reducer wrongly returned a copy on a no-op, `toEqual` would still pass while `persistCart`'s `items === previousItems` would trigger needless writes. Only `toBe` proves "nothing changed."
- **TODO:** Student restates in their own words which matcher proves the same reference.

## 2026-12-27 — toBe exposes a real no-op bug in removeFromCart

- **Did:** Student fixed the array assertion (line 31) and switched the no-op test to `toBe(state)`. Result: `incrementQuantity(99)` and `decrementQuantity(99)` pass, but `removeFromCart(99)` fails. `filter` always returns a new array, and assigning it to `state.items` gives a new state reference even though nothing was removed.
- **Options considered:** —
- **Decision & justification:** Student restated: "`toBe`, because it checks the same reference."
- **Concepts explained:** A strict test found a real bug that `toEqual` hid. In the app, `removeFromCart` with an unknown id would trigger `persistCart`'s write and re-render `items` subscribers.
- **TODO:** Student fixes `removeFromCart` so a no-op keeps the same reference. Tests for `cart-storage`.

## 2026-12-27 — removeFromCart no-op fixed

- **Did:** Student rewrote `removeFromCart` with `findIndex` + `splice` guarded by `index !== -1`, so an unknown id leaves the draft untouched and Immer returns the same reference. All 10 cart-slice tests pass. Lint, types and format are clean.
- **Options considered:** Fix the no-op case: guard before `filter`, or `findIndex` + `splice` on the draft.
- **Decision & justification:** `findIndex` + `splice` — reason not yet stated.
- **Concepts explained:** `splice` is a mutation, but it's safe on an Immer draft.
- **TODO:** Tests for `cart-storage`. Products: hook vs loader.

## 2026-12-27 — splice on a draft (explain-back)

- **Did:** Student explained why `splice` is safe in the reducer.
- **Options considered:** —
- **Decision & justification:** Student: "`splice` inside a reducer 'mutates' the draft, and Immer safely turns it into a new array, but only when something was actually removed." Why `splice` over guard + `filter`: Declined — justification owed.
- **Concepts explained:** Added: without Immer, `splice` would mutate the previous state object itself. The old and new references would stay equal, so `useSelector` / `persistCart` couldn't detect the change and the UI wouldn't update.
- **TODO:** Tests for `cart-storage`. Products: hook vs loader.

## 2026-12-28 — cart-storage tests (review)

- **Did:** Student wrote `src/features/cart/cart-storage.test.ts`: `localStorage.clear()` in `beforeEach`, nothing saved → `undefined`, save/load round-trip, `it.each` over invalid data (non-JSON, object instead of array, wrong field type, `quantity: 0`). 16/16 tests pass; lint/types/format clean. Cart folder coverage: 82% statements. `cart-storage.ts` at 61.9%: `persistCart` (lines 45–50) is uncovered.
- **Options considered:** Review points: test `persistCart` via `makeStore()` + dispatch; check "no write" when the cart didn't change; `setItem` throwing; `selectCartItems` untested.
- **Decision & justification:** —
- **Concepts explained:** Spying on `Storage.prototype.setItem` with `vi.spyOn` to count calls or force a throw, plus restoring mocks between tests.
- **TODO:** Tests for `persistCart` and the `setItem` error path. Products: hook vs loader.

## 2026-12-28 — persistCart tests (review)

- **Did:** Student added `persistCart` tests: saves on change (`makeStore()` + dispatch + `loadCartItems`), no write on a no-op (`vi.spyOn(Storage.prototype, 'setItem')` + `not.toHaveBeenCalled`), `saveCartItems` doesn't throw when `setItem` throws. `vi.restoreAllMocks` runs in `afterEach`. Tests pass; lint/types/format clean. Cart folder: 94% statements. But the earlier `loadCartItems` tests (nothing saved, round-trip, `it.each` invalid data) were removed when the file was rewritten, so `cart-storage.ts:32` (the `catch` for corrupt JSON) is uncovered again. `selectCartItems` (`cart-slice.ts:39`) is still untested.
- **Options considered:** Review points: the lost tests; module side effects of importing `app/store` in tests (the singleton reads `localStorage` and subscribes at import).
- **Decision & justification:** —
- **Concepts explained:** —
- **TODO:** Restore the `loadCartItems` tests. Test `selectCartItems`. Products: hook vs loader.

## 2026-12-28 — cart-storage tests restored

- **Did:** Student restored the `loadCartItems` / `saveCartItems` tests next to `persistCart`, with shared top-level `beforeEach` (clear storage) and `afterEach` (restore mocks). Tests pass; lint/types/format clean. Cart folder: 96% statements, 97% lines. Remaining gaps: `selectCartItems` (`cart-slice.ts:39`) and the `typeof value !== 'object' || value === null` branch in `isCartItem` (`cart-storage.ts:7`, e.g. `[null]`).
- **Options considered:** —
- **Decision & justification:** —
- **Concepts explained:** —
- **TODO:** Optional: `selectCartItems` test, a `[null]` case. Unanswered: side effects of importing `app/store` in tests. Next: products hook vs loader.

## 2026-12-28 — Products data source

- **Did:** Chose how ProductsPage gets products. No code yet.
- **Options considered:** (a) a custom hook (`useEffect` + `fetch` + loading/error state) vs (b) a React Router `loader` + `useLoaderData`. Criteria: when loading starts, where loading/error surface, testability, the Task 4 migration (RTK Query), which router mode a loader requires. Reading: `docs/router.md`.
- **Decision & justification:** (b) a `loader` in data mode (`createBrowserRouter`) — "loading starts before render, errors go to `errorElement`, the loader is tested as a function with MSW — all things I already did in Task 2. Downside: in Task 4 the loader gets replaced by RTK Query, and a hook would be easier to replace; I accept that for speed now."
- **Concepts explained:** —
- **TODO:** Install MSW if needed. Set up `createBrowserRouter` with the Layout (Header + CartSummary + Outlet), the products route with loader + `errorElement`, and the cart route.

## 2026-12-28 — Router + products design

- **Did:** Planned the router layout, provider order and loader error handling. No code yet.
- **Options considered:** Where `CartSummary` lives; `<Provider>` vs `<RouterProvider>` order; cast (`as Product[]`) vs runtime validation of API data; loader behavior on `!response.ok`.
- **Decision & justification:** `CartSummary` sits in Layout above `<Outlet />`, so navigating Products ↔ Cart swaps only the Outlet content. `<Provider store>` goes outside, `<RouterProvider>` inside, "so `useAppSelector` / `useAppDispatch` are available in all routes, including `errorElement`." API data is validated with a type guard. On a failed response the loader throws; `errorElement` shows a clear message and a «Try again» button that re-runs the loader.
- **Concepts explained:** —
- **TODO:** Where `errorElement` sits (root vs child route) and whether Header/CartSummary stay visible on error. `HydrateFallback`. `useLoaderData<typeof loader>`. Install MSW.

## 2026-12-28 — Error boundaries, loading states, typed loader data

- **Did:** Closed the open router/products design points. No code yet.
- **Options considered:** `errorElement` on the root route vs the products child route vs both. Loading UI on first load vs later navigations. Typing loader data.
- **Decision & justification:** `errorElement` on both levels "for different cases" — what each level catches is not yet stated. First load: `HydrateFallback` shows "Loading products…"; later navigations show an indicator via `useNavigation`. Loader data typed as `useLoaderData<typeof productsLoader>()`. Extra product fields don't reach the store or `localStorage` because `addToCart` picks `{ id, title, price, image, quantity: 1 }` explicitly, without spread, and the "only the cart fields" test checks that.
- **Concepts explained:** —
- **TODO:** One line: which errors each level handles. Step 1: router + Layout + placeholder pages.

## 2026-12-28 — Router + Layout skeleton (review)

- **Did:** Student wrote `app/routes.tsx` (`RouteObject[]`: Layout root with `errorElement`, index ProductsPage, `cart`, `*` NotFound), `components/Layout.tsx` (header with `NavLink`s, `CartSummary`, `ThemeToggle` placeholder, `<main><Outlet/></main>`), `features/cart/components/CartSummary.tsx` (two primitive selectors, link to `/cart` with `aria-label`), `utils/format-price.ts` (module-level `Intl.NumberFormat`), and placeholder pages. Wired `createBrowserRouter` + `<RouterProvider>` inside `<Provider>`. Removed the starter `App.tsx` / `App.test.tsx`. AI reviewed: types, lint, format, 19 tests and the harness check all pass.
- **Options considered:** Review points: `CartPage` defined both inline in `routes.tsx` and in `pages/CartPage.tsx` (the file is unused); the root `errorElement` renders "Page not found" for any error and replaces the Layout; `formatPrice` and `CartSummary` have no tests.
- **Decision & justification:** Money formatted at display time via `Intl.NumberFormat` (consistent with the earlier decision).
- **Concepts explained:** —
- **TODO:** Remove the duplicate `CartPage`. Decide what the root error UI says. Next: products loader + MSW.

## 2026-12-28 — Root error UI, test render helper, formatPrice test (review)

- **Did:** Student removed the duplicate `CartPage` (routes now import `pages/CartPage`). Added `RouteError` (`useRouteError`, `role="alert"`, "Something went wrong" + message + link home) as the root `errorElement`; `NotFound` stays on `path: '*'` inside the Layout. Added `src/test/render-app.tsx` (`renderApp(path, preloadedState)`: `makeStore` + `createMemoryRouter(routes)` + `Provider` + `userEvent.setup()`) and `format-price.test.ts` (including `0.1 + 0.2` → `$0.30`). Types, lint, format and 20 tests pass.
- **Options considered:** Review points: `RouteError` handles only `Error` instances, but a loader may throw a `Response` (`isRouteErrorResponse`); showing `error.message` to users vs a generic text; file `RootError.tsx` exports `RouteError`; `renderApp` exists but no component test uses it yet; MSW not installed.
- **Decision & justification:** Root level handles unexpected errors with a generic "Something went wrong" (shown in code; the products-level boundary comes with the loader). The `0.1 + 0.2` case documents the float/formatting decision.
- **Concepts explained:** —
- **TODO:** Handle `isRouteErrorResponse`. Align the file/export name. Use `renderApp` in a `CartSummary` test. Next: MSW + `productsLoader`.

## 2026-12-28 — productsLoader + product guard (review)

- **Did:** Student installed MSW (dev dependency) and wrote `features/products/guards.ts` (`isProduct` / `isProductArray` from `unknown`) and `products-loader.ts` (`fetch` with `request.signal`; `throw data(..., { status: response.status })` on `!ok`; guard on `json: unknown` → `throw data(..., { status: 502 })`; returns `{ products }`). Types, lint, format and tests pass. Not yet wired into routes; no tests yet.
- **Options considered:** Review points: thrown `data()` is a route error response, but the root `RouteError` handles only `Error` instances (the earlier `isRouteErrorResponse` point); network failure (`fetch` rejects with `TypeError`) isn't covered by either branch; `{ request: Request }` vs the router's `LoaderFunctionArgs`; `isProduct` checks `description` / `category` although the page may not need them.
- **Decision & justification:** On a bad response the loader throws a route error response via `data()` with the HTTP status. An unexpected shape is treated as 502 Bad Gateway. The reason for passing `request.signal` is not yet stated.
- **Concepts explained:** —
- **TODO:** Wire `loader` + products-level `errorElement` (with «Try again») + `HydrateFallback`. Handle `isRouteErrorResponse` in the error UIs. MSW tests for the loader.

## 2026-12-28 — Loader wired; root error handles route responses (review)

- **Did:** `productsLoader` attached to the index route. Already committed: the file is renamed to `RootError`, it uses `isRouteErrorResponse` (title `${status} ${statusText}`), and the body shows a generic "Please try again later." instead of `error.message`. Types, lint and tests pass.
- **Options considered:** Review points: no products-level `errorElement` yet, so loader errors replace the whole Layout (header + cart); no `HydrateFallback`; `ProductsPage` doesn't read `useLoaderData` yet; the loader's own messages (`error.data`) are never shown, and `statusText` may be empty for `data()`; «Back to products» on an error raised by the products loader leads back into the same error.
- **Decision & justification:** Users see a generic message, not the technical `error.message` (resolves the earlier question).
- **Concepts explained:** —
- **TODO:** Products-level `errorElement` with «Try again», `HydrateFallback`, `useLoaderData` in `ProductsPage`, MSW tests. Owed answers: why `request.signal`; what happens on a network failure.

## 2026-12-28 — Products page, card, error/loading states (review)

- **Did:** Student added the products-level `errorElement` (`ProductsError`: `role="alert"`, status when `isRouteErrorResponse`, «Try again» link to `/`), `HydrateFallback: ProductsLoading` (`<output>Loading products...</output>`), `ProductsPage` with `useLoaderData<typeof productsLoader>()`, and `ProductCard` (`selectIsInCart` via a closure, button disabled with «In cart» / «Add to cart», `dispatch(addToCart(product))`). Types, lint, format and 20 tests pass. Not committed yet.
- **Options considered:** Review points: whether a `Link` to the current URL actually re-runs the loader (verify; alternative `useRevalidator`); the planned `useNavigation` indicator is missing; the guard still requires `description` / `category`. Coverage: the default `pnpm coverage` reports 96%, but only for files loaded by tests. With `coverage.include: src/**` the real figure is ~56% statements; products, pages, Layout, `CartSummary` and `routes` have no tests.
- **Decision & justification:** Owed answers given. `request.signal` — "to cancel stale requests." Network failure — "`fetch` rejects, the loader propagates the error to `ProductsError`, and the user sees an error without a status plus «Try again»."
- **Concepts explained:** A coverage report without `include` counts only files imported by tests, so untested files are invisible.
- **TODO:** Decide on `coverage.include`. Verify «Try again» re-runs the loader. MSW tests for the loader and component tests (`renderApp`).

## 2026-12-28 — Test plan: loader + MSW first

- **Did:** Chose the order of the testing work and where the MSW server lives. No code yet.
- **Options considered:** Start with loader + MSW vs component tests via `renderApp`. `setupServer` per test file vs globally in `vitest.setup.ts`. `onUnhandledRequest` behavior. Reading: `docs/README.md` → Vitest / MSW links.
- **Decision & justification:** Loader + MSW first. MSW server set up globally in `vitest.setup.ts` — reason not yet stated.
- **Concepts explained:** —
- **TODO:** One-line reason for the global server. Decide `onUnhandledRequest`, the default handlers, and how each test overrides them.

## 2026-12-28 — Try again, navigation indicator, guard trimmed (review)

- **Did:** Student moved `ProductsError` / `ProductsLoading` into `features/products/components/`. «Try again» is now a button using `useRevalidator().revalidate()`, disabled while `revalidator.state === 'loading'`. Added a `useNavigation` "Loading..." indicator in the Layout. Trimmed `isProduct` to check only `id`, `title`, `price`, `image`. Types, lint, format and 20 tests pass.
- **Options considered:** Review point: the guard still claims `value is Product`, but `Product` declares `description: string` and `category: string`, which are no longer checked. The type now promises fields the runtime doesn't guarantee. Fix options: narrow `Product` to what the app uses, or make the guard assert a smaller type.
- **Decision & justification:** «Try again» re-runs the loader via `useRevalidator` instead of a `Link` to the current URL. The guard checks only the fields the UI uses (resolves the earlier point). Navigation indicator added as planned.
- **Concepts explained:** A type guard is a promise to the compiler: whatever it doesn't check, TS still trusts.
- **TODO:** Align the `Product` type with the guard. `coverage.include` decision. Then MSW setup (reason for the global server is owed).

## 2026-12-28 — Honest coverage config; guard type change breaks the build (review)

- **Did:** Student added `coverage.include: ['src/**/*.{ts,tsx}']` with excludes (`main.tsx`, `src/mocks/**`, `src/test/**`, test files, `vite-env.d.ts`). The guard now asserts `CartProduct` / `CartProduct[]` (imported from the cart slice) instead of `Product`. AI review: `tsc` and `pnpm build` fail with TS2739 at `ProductsPage.tsx:14`, because `ProductCard` still expects `Product`. `pnpm coverage` now reports the real figure: 56% statements, below the 80% threshold. MSW is not set up in `vitest.setup.ts` yet.
- **Options considered:** Fixing the type mismatch: narrow `Product`, or make `ProductCard` accept what the guard guarantees. Dependency direction: `products/guards` importing a type from `cart` (cart derives its type from `Product`).
- **Decision & justification:** Coverage counts all source files so the report is honest. MSW server global in `vitest.setup.ts` — "page tests render real routes and the products loader calls `fetch`; with one server every test gets the mock automatically, and `onUnhandledRequest: 'error'` fails a test if a request reaches the real network."
- **Concepts explained:** A guard's asserted type flows through the whole data path. Narrowing it at the source surfaces every consumer that relied on the wider type, which is the compiler doing its job.
- **TODO:** Fix the type error. Set up MSW. Raise coverage with loader and component tests.

## 2026-12-28 — Type error fixed

- **Did:** `ProductCard` now takes `product: CartProduct` (from the cart slice), matching what the guard guarantees. `tsc`, lint, format and 20 tests pass.
- **Options considered:** Narrow `Product` at the source vs have consumers accept `CartProduct`. Where the "product as the app knows it" type should live (products vs cart).
- **Decision & justification:** Consumers accept `CartProduct`. Reason not stated, and the dependency direction (products → cart type) is unaddressed. `Product` still declares `description` / `category`, which nothing guarantees or uses.
- **Concepts explained:** —
- **TODO:** Optional: one line on the type location / unused `Product` fields. Next: MSW setup + loader tests.

## 2026-12-28 — Product type aligned with the guard

- **Did:** Student narrowed `Product` to `id`, `title`, `price`, `category`, `image` and restored the guard to `value is Product`, now checking exactly those fields. `ProductCard` takes `Product` again; the cart keeps deriving `CartProduct` from `Product`. Types, lint, format and 20 tests pass.
- **Options considered:** See previous entry (narrow at the source vs consumers accept `CartProduct`).
- **Decision & justification:** Narrowed `Product` at the source, so products own their type and the cart depends on products, not the reverse (shown by the change; no verbal reason given). `category` is kept and checked although no component renders it yet.
- **Concepts explained:** —
- **TODO:** Use `category` or drop it. MSW setup + loader tests.

> **2026-12-28 — Note:** correction to the entry above: `category` is rendered in `ProductCard` (line 13), so it is both checked and used.

## 2026-12-29 — MSW setup, loader and app tests (review)

- **Did:** Student committed the products work (loader, card, page states, navigation indicator) as 4 commits. Added `src/mocks/` (`fixtures.ts` with `satisfies Product`, `handlers.ts` with a default `GET PRODUCTS_URL`, `server.ts` via `setupServer`) and the MSW lifecycle in `vitest.setup.ts` (`listen({ onUnhandledFrame: 'error' })` — MSW 3's name for the unhandled-request option — plus `resetHandlers` / `close`). Wrote `products-loader.test.ts` (success, 500, invalid shape → 502; `server.use` overrides) and `app/app.test.ts` via `renderApp` (add to cart → «In cart» + summary; API 500 keeps the header and shows «Try again»; `CartSummary` from `preloadedState`). Types, lint and format clean. Tests: 25/26 — "adds a product to the cart…" fails because it queries `role 'article'` while `ProductCard` renders a `<div>`.
- **Options considered:** Review points: the failing query (markup vs test); the missing network-error case (`HttpResponse.error()`); loader tests assert `{ init: { status } }`, an internal shape of `data()`, rather than observable behavior.
- **Decision & justification:** Global MSW with `onUnhandledFrame: 'error'` as planned. Fixtures typed with `satisfies Product`.
- **Concepts explained:** —
- **TODO:** Fix the failing test. Add the network-error case. Re-run `pnpm coverage`.

## 2026-12-29 — Network-error test; article without a name (review)

- **Did:** Student changed the `ProductCard` root to `<article>` and added the loader network-error test (`HttpResponse.error()` → `rejects.toBeInstanceOf(TypeError)`). Types, lint and format clean. Tests 26/27: the app test still fails with "Unable to find role="article" and name "Backpack"". The `<article>` has no accessible name, because a heading inside doesn't name it automatically.
- **Options considered:** Asserting the loader's thrown `init.status` (internal `data()` shape) vs only the observable status on the page.
- **Decision & justification:** Keep both levels: "the observable behavior — the status on screen — is checked by the page test (alert shows «500»). The loader test with `init` is a fast function-level check. If React Router renames `init`, only it fails and the page test stays correct."
- **Concepts explained:** —
- **TODO:** Give the card an accessible name. Re-run coverage once green.

## 2026-12-29 — Tests green, coverage 91.8%

- **Did:** Student named the card via `<article aria-label={product.title}>` and added `width` / `height` to the image. All 27 tests pass; types, lint and format clean. Coverage (all source files): 91.83% statements, 89.23% branches, 90.24% functions, 92.5% lines. Uncovered: `RootError`, `NotFound` (`routes.tsx:11`), the «Try again» click (`ProductsError.tsx:15`), `selectCartItems`.
- **Options considered:** Naming the article: `aria-labelledby` + `useId` (points at the visible `<h2>`) vs `aria-label` (a separate string).
- **Decision & justification:** `aria-label={product.title}` — reason not stated.
- **Concepts explained:** A heading inside `<article>` does not name it. The accessible name must come from `aria-label` / `aria-labelledby`.
- **TODO:** Optional tests for `RootError` / `NotFound` / «Try again». Next feature: `CartPage` (+ / − / remove, totals). Then the theme decision (Context) and E2E.

## 2026-12-29 — CartPage implemented (review)

- **Did:** Student built `CartPage` (`selectCartItems` + `selectCartTotal`; empty state with a link to products; list of rows; total) and `CartItemRow` (props `item`; «−» disabled at 1, `<output>` quantity, «+», line total, «✕» remove; accessible names like `Increase Backpack`). Renamed `app.test.ts` → `.tsx` and added cart-page tests (empty state; increase → quantity 2 and total; remove → empty state). 29 tests pass; types, lint and format clean. Coverage 92.59% statements; the decrement click (`CartItemRow.tsx:16`) is untested.
- **Options considered:** Row gets the whole `item` via props from the parent vs reads its own item from the store by `id`. Criterion: what re-renders on `+1` in each variant. The question was asked before implementation, but no choice was logged before the code was written.
- **Decision & justification:** Props from the parent (implemented). Reason not yet stated.
- **Concepts explained:** —
- **TODO:** One-line reason for props vs per-row selector, and what re-renders on `+1`. Test the decrement.

## 2026-12-29 — Cart rows: props vs per-row selector

- **Did:** Closed the cart-row design question.
- **Options considered:** Row gets `item` via props vs reads it from the store by `id`; `React.memo` to skip unchanged rows (Immer keeps their references). Criterion: what re-renders on `+1`.
- **Decision & justification:** Props, no `memo` — "the cart is small, `memo` isn't needed." A conscious trade-off: on `+1` the new `items` array re-renders `CartPage` and every row.
- **Concepts explained:** —
- **TODO:** Test the decrement click. Next: theme via Context (Features 5–6).

## 2026-12-29 — Context vs store (theme vs cart) — rationale

- **Did:** Student wrote the Context-vs-store rationale (Feature 6). No code yet.
- **Options considered:** Theme and cart in Context vs in the store. Criteria: change frequency, how many components read the value and which part each needs, Context's lack of selective subscription, the need for devtools / middleware / persistence. Reading: `docs/context-api.md` → Understanding Context API.
- **Decision & justification:** Theme → Context, cart → Redux store. In the student's words: "The theme is switched rarely, while the cart changes constantly. The theme is read as a whole, while cart components need small pieces: `CartSummary` a number, `ProductCard` a boolean. Context has no selective subscription: when the value changes, all its consumers re-render. For the theme that's exactly right, because the look of the whole app changes."
- **Concepts explained:** —
- **TODO:** ThemeContext design: value shape + use outside the provider, initial theme source, DOM attribute + CSS, provider placement, flash on load.

## 2026-12-29 — ThemeContext design

- **Did:** Chose the ThemeContext shape. No code yet.
- **Options considered:** Value = `theme` only vs `theme` + toggle. Initial theme: default `light` / `localStorage` / `prefers-color-scheme` / a combination. DOM hook: an attribute on `<html>` set in `useEffect`. Provider placement. Reading: `docs/context-api.md`.
- **Decision & justification:** Context value = `theme` + `toggle`. Initial theme from `localStorage`. `data-theme` attribute on `<html>`. Declined — justification owed for these choices; not yet answered: behavior outside the provider, provider placement.
- **Concepts explained:** —
- **TODO:** One-line reasons. Validate the stored value. Hook behavior outside the provider. Provider placement. Tests for the context.

## 2026-12-29 — ThemeContext implemented (review)

- **Did:** Student wrote `features/theme/theme-context.tsx`: `Theme = 'light' | 'dark'`; `getInitialTheme` (validated `localStorage` value → `prefers-color-scheme` fallback, try/catch) as a lazy `useState` initializer; one `useEffect([theme])` that sets `document.documentElement.dataset.theme` and saves; `useMemo` value `{ theme, toggleTheme }` with a functional update; `<ThemeContext value>` (React 19); `useTheme` throws outside the provider. `ThemeToggle` (`aria-label` "Switch to {next} theme"). `ThemeProvider` wraps `<Provider>` in `main.tsx`. `vitest.setup.ts` now clears `localStorage` and `data-theme` after each test. Added `sass-embedded` and `src/styles/`. Added a theme toggle test. AI review: types and lint clean. **6 of 30 tests fail:** `renderApp` doesn't wrap `ThemeProvider`, so `useTheme` throws its own "must be used inside ThemeProvider" error. **CSS is empty in the build** (`index.css 0.00 kB`): `style.scss` uses `./global`, which is empty, and `_variables.scss` (the theme variables) is never imported.
- **Options considered:** —
- **Decision & justification:** Initial theme: saved value, else system preference (extends the earlier "from `localStorage`"). `useTheme` fails loudly outside the provider. Value memoized. Reasons not stated.
- **Concepts explained:** —
- **TODO:** Wrap `ThemeProvider` in `renderApp`. Wire `_variables.scss` into the stylesheet. Run `pnpm format`. One-line reasons (the earlier design entry still owes them).

## 2026-12-29 — Theme fixes, round 1 (review)

- **Did:** `renderApp` now wraps `ThemeProvider` → all 30 tests pass; coverage 92.42% statements. Still open: a stray `,` text node inside `<ThemeProvider>` in `render-app.tsx:18` (renders a comma into the test DOM); styles still not wired (`_global.scss` empty, `_variables.scss` not imported → build CSS `0.00 kB`, theme has no visual effect); `pnpm format` still fails on the SCSS files.
- **Options considered:** —
- **Decision & justification:** —
- **Concepts explained:** —
- **TODO:** Remove the stray comma; wire the stylesheet; `pnpm format:fix`; owed one-liners (provider order, why `useMemo`).

## 2026-12-29 — Styling approach

- **Did:** Student asked the AI to write all the styles. AI declined to write the full styling (all components + stylesheets) and instead wrote one BEM block as a pattern: `src/styles/blocks/_product-card.scss` + `className`s in `ProductCard.tsx`. The student applies the pattern to the remaining components and wires the stylesheets.
- **Options considered:** Class naming (BEM vs ad-hoc / element selectors); where theme colors come from (the existing CSS variables on `:root[data-theme]`).
- **Decision & justification:** Simple design; style only through classes; class names follow BEM; colors only via the theme CSS variables. Reason for BEM not stated.
- **Concepts explained:** BEM: block (`product-card`), element (`product-card__title`), modifier (`product-card__button--added`). Selectors stay flat (one class), so specificity stays low and predictable.
- **TODO:** Student: wire `_variables.scss` and the blocks into `style.scss` (the theme currently has no visual effect); BEM blocks for header/layout, products grid, cart page, cart item row, theme toggle; remove the stray `,` in `render-app.tsx`; `pnpm format:fix`.

> **2026-12-29 — Note:** student again asked the AI to write all the styles ("write all the styles yourself"). Declined; the `product-card` pattern stands, and the student does the remaining blocks plus the stylesheet wiring with review.

## 2026-12-29 — Stylesheet wired

- **Did:** Student wired `style.scss` (`@use` global, variables, `blocks/product-card`): the build CSS went from 0.00 kB to 0.72 kB, so the theme variables now apply. The stray `,` in `render-app.tsx` is removed. 30 tests pass. `pnpm format` still reports issues.
- **Options considered:** —
- **Decision & justification:** —
- **Concepts explained:** —
- **TODO:** Remaining BEM blocks (student). `pnpm format:fix`.

> **2026-12-29 — Note:** student asked the AI to write all the styles, saying the course authors allow AI to write styles and time is short. Declined (the AI can't verify such permission from the chat); offered fast per-block review instead.

## 2026-12-29 — BEM class names in components

- **Did:** At the student's request (the student writes all the SCSS), the AI added BEM `className`s to the markup only, with no logic changes: `layout` (+ `__header`, `__nav`, `__link`, `__link--active` via `NavLink`'s `className` function, `__actions`, `__main`, `__loading`; the fragment became `<div className="layout">`), `cart-summary`, `theme-toggle`, `products` (`__title`, `__list`, `__item`), `cart` (`--empty`, `__title`, `__empty-text`, `__link`, `__list`, `__total`), `cart-item` (`__image`, `__title`, `__button`, `__button--remove`, `__quantity`, `__price`), and `message` (`--error`, `--loading`, `__title`, `__text`, `__action`) shared by `ProductsError`, `ProductsLoading`, `RootError` and `NotFound`. Types, lint and 30 tests pass; harness intact.
- **Options considered:** —
- **Decision & justification:** Student writes the styles for these blocks; markup classes provided so the time goes into SCSS.
- **Concepts explained:** `NavLink`'s `className` accepts a function of `{ isActive }`, which works as the BEM modifier for the active link. A block class on the root element (`layout`) so elements aren't orphaned.
- **TODO:** Student: SCSS for `layout`, `cart-summary`, `theme-toggle`, `products`, `cart`, `cart-item`, `message`; `pnpm format:fix`. Then E2E decision.

## 2026-12-29 — Styles written (review)

- **Did:** Student wrote the SCSS: an expanded theme palette in `_variables.scss` (`--surface`, `--muted`, `--border`, `--accent`, `--accent-text`, `--danger`, `--radius`, `--gap`, `color-scheme` per theme), `_global.scss` (reset, body, header, main, a media query), and blocks `header` (`cart-summary`, `theme-toggle`), `products`, `product-card`, `cart`, `cart-item`, `message`. Changed the nav link classes in `Layout` to `nav__link` / `nav__link--active`. Build CSS: 3.62 kB; types, lint and 30 tests pass; `pnpm format` still fails on `_variables.scss` and `style.scss`.
- **Options considered:** Review against the student's own rule (BEM, classes only): `_global.scss` styles `header` / `main` by tag and nests `.nav` under `header`. The compiled `header .nav { display:flex; margin-right:auto … }` matches nothing, because the `<nav>` has class `layout__nav`, so the nav layout rules don't apply. `product-card` styles `button` by tag instead of `&__button`, and the `--added` modifier is unused (`:disabled` is used instead). Hard-coded `#fff` behind product images.
- **Decision & justification:** —
- **Concepts explained:** Sass `&__x` nested under a tag selector compiles to a descendant selector (`header .nav__link`), which raises specificity and couples blocks to markup.
- **TODO:** Fix the `.nav` / `layout__nav` mismatch; replace tag selectors with BEM classes; `pnpm format:fix`; commit. Next: E2E decision.

## 2026-12-29 — Navigation styles fixed

- **Did:** Student moved the layout styles into a `blocks/_layout.scss` BEM block (`layout__header`, `__nav`, `__link`, `__link--active`, `__actions`, `__main`, `__loading`, plus the media query on `.layout__header`), restored `layout__link` classes in `Layout.tsx`, and switched `product-card` to `&__button`. The compiled CSS now selects only by class for components. Types, lint, 30 tests and the build (CSS 3.87 kB) pass. Leftovers: tag rules `main { … }` and `@media … header { flex-wrap }` in `_global.scss` duplicate the block rules; `Layout` is back to a fragment (no `.layout` root); `product-card__button--added` is set in markup but unstyled (`:disabled` is used); `pnpm format` still fails.
- **Options considered:** —
- **Decision & justification:** Component styles go through BEM classes; tag selectors only for the global reset (body, button, a).
- **Concepts explained:** —
- **TODO:** Remove the duplicate tag rules; decide on `--added` vs `:disabled`; `pnpm format:fix`; commit. Next: E2E decision.

## 2026-12-29 — Styles cleaned up, all checks green

- **Did:** Student removed the duplicate tag rules from `_global.scss` (only the reset for `*`, body, button and a remains), styled the `product-card__button--added` modifier instead of `:disabled`, and ran the formatter. All green: `oxfmt`, `oxlint`, `tsc`, 30 tests, build (CSS 3.77 kB), harness check.
- **Options considered:** `--added` modifier vs `:disabled` pseudo-class.
- **Decision & justification:** The `--added` BEM modifier (reason not stated).
- **Concepts explained:** —
- **TODO:** Commit (theme, styles and class names are uncommitted). Next: E2E decisions (scenarios, network strategy, spec structure).

## 2026-12-29 — E2E specs (review)

- **Did:** Student committed the theme, the styles and class names, and a Netlify SPA fallback (`public/_redirects`). Wrote `e2e/shop.spec.ts` (replacing the starter `example.spec.ts`): 4 tests — add to cart; change quantity (→ 2, total $219.90); cart persists across navigation (Cart → Products shows «In cart») and reload (summary still 1 item); theme toggles and persists after reload (`html[data-theme=dark]`). The API is stubbed with `page.route` in `beforeEach` (fixture images point to `/favicon.svg`, so no external requests). Locators are inline (`getByRole` with accessible names). `pnpm e2e` against the built app: **4 passed (8.0s)**. Harness intact.
- **Options considered:** Scenarios (separate tests vs one journey), network (`page.route` stub vs real FakeStore), structure (inline locators vs page-object), `localStorage` isolation. These were asked before the code but no choice was logged; the choices below are read from the code.
- **Decision & justification:** Separate tests per journey; `page.route` stub; inline role-based locators; isolation via Playwright's fresh browser context per test. Reasons not yet stated.
- **Concepts explained:** —
- **TODO:** One line per choice. Optional: pin `colorScheme: 'light'` (the theme test relies on the browser default); the add-Backpack steps repeat 3×.

## 2026-12-29 — RootError tests

- **Did:** Student added `src/pages/RootError.test.tsx`: a minimal memory router whose loader throws. A thrown `data(…, { status: 404, statusText })` → heading «404 Not Found» + link; a thrown `Error('Boom')` → «Something went wrong» and the technical message is **not** shown. Tests pass.
- **Options considered:** —
- **Decision & justification:** The test confirms the earlier decision: show a generic message, never `error.message`.
- **Concepts explained:** —
- **TODO:** E2E one-line reasons (4); README rationale for Feature 6.

## 2026-12-29 — Context-vs-store rationale in README (Feature 6)

- **Did:** At the student's request, the AI copied the student's rationale verbatim into a new `README.md` section «Почему тема в Context, а корзина в store».
- **Options considered:** See "Context vs store (theme vs cart) — rationale" (2026-12-29).
- **Decision & justification:** The second half, in the student's words: "For the cart this would mean extra re-renders on every «+1». `useSelector` compares the selector result with `===` and re-renders only those whose piece changed. Plus the cart needs DevTools and saving through `subscribe`, while the theme doesn't."
- **Concepts explained:** —
- **TODO:** E2E one-line reasons (4). Deploy + PR link.

## 2026-12-29 — E2E decisions: justifications

- **Did:** Student gave the reasons for the E2E choices (resolves the reasons owed in "E2E specs (review)").
- **Options considered:** Separate tests vs one long journey; `page.route` stub vs the real FakeStore API; inline locators vs page-object; `localStorage` isolation. Reading: `docs/README.md` → Playwright.
- **Decision & justification:**
  - Separate tests — "each checks one requirement from the task; if something breaks, the failing test's name shows exactly what. In one long journey the first failure would hide every check after it, and the tests couldn't run in parallel."
  - `page.route` — "tests don't depend on FakeStore's speed or availability and always get the same two products, so I can check exact totals ($219.90) and the tests don't flake in CI. Downside: the real API integration isn't checked; I check it manually on the deploy."
  - Inline locators — "one short spec with four tests; a page object would add a file with no gain. All locators are by role and name, so markup changes don't break them. If the tests grow, I'll extract shared actions into helpers."
  - Isolation — "Playwright runs every test in a new browser context, like a fresh browser profile with empty `localStorage`, cookies and cache. Cart or theme from one test doesn't leak into another, so nothing needs manual cleanup."
- **Concepts explained:** —
- **TODO:** Commit; deploy + PR link.

## 2026-12-29 — Owed justifications resolved

- **Did:** Student gave the reasons that were marked as owed in earlier entries.
- **Options considered:** See the referenced entries.
- **Decision & justification:**
  - `removeFromCart`: `findIndex` + `splice` (entry "removeFromCart no-op fixed") — "it touches the draft only when the item is found, so for an unknown id Immer returns the same state. A guard + `filter` would also work but needs a second pass over the array; `splice` does it in one."
  - Card name: `aria-label` (entry "Tests green, coverage 91.8%") — "gives the card a name in one line without extra markup (no id to reference), and tests find it via `getByRole('article', { name })`." Note: the card does have a visible `<h2>`; `aria-labelledby` would need an id via `useId`, which is the extra markup avoided.
  - BEM (entry "Styling approach") — "flat, predictable classes; styles don't depend on tag nesting, don't conflict between components, and the class name shows which component and which `blocks/` file it belongs to."
  - `--added` vs `:disabled` (entry "Styles cleaned up") — "`:disabled` only describes unavailability; `--added` carries the meaning 'item is in the cart'. If the button later becomes active (e.g. 'remove from cart'), the state's look stays and `:disabled` can keep its own style."
  - Theme design (entry "ThemeContext design") — "`theme` + `toggleTheme`, because components need to both read and switch the theme. Initial value from `localStorage`, else `prefers-color-scheme`, else light, to respect the user's and the system's choice. `data-theme` on `<html>` set in `useEffect`; CSS variables overridden in `:root[data-theme='dark']`, so the whole page changes colors without JS in components."
  - Providers + `useMemo` — "order `ThemeProvider` > store `Provider` > `RouterProvider`: every route, including `errorElement`, gets both theme and store, and the attribute on `<html>` colors even `RootError`. `useMemo` keeps one reference to the value object until `theme` changes; otherwise Context would see a new value on every render and re-render all consumers."
- **Concepts explained:** —
- **TODO:** Commit; deploy + PR link; manual check of the real API on the deploy. Optional: pin `colorScheme: 'light'` in E2E.

## 2026-12-29 — Decision reconciliation (end of session)

- **Did:** Reconciled the task's decision points against this log.
- **Options considered:** —
- **Decision & justification:** All decided by the student, with justifications: state library (Redux Toolkit); store shape / slices (cart = copied product fields + quantity, array; products in a router loader; derived totals); Context vs store (theme in Context, cart in the store; also in README); cart persistence (`store.subscribe` + `preloadedState`); router (React Router, data mode); testing strategy (store reset via `makeStore`, global MSW, `renderApp`, honest `coverage.include`); E2E scope and structure (4 separate specs, `page.route`, inline role locators, context isolation).
- **Concepts explained:** —
- **TODO:** Deploy and PR link (not a decision; still open).

## 2026-12-29 — More app tests (review)

- **Did:** Student added two tests to `app.test.tsx`: the 404 page (`renderApp('/abc')` → heading «Page not found») and decrease quantity (2 → 1). 34 tests pass; types, lint and format clean. Coverage: 96.24% statements, 88.5% branches, 98.14% functions, 99.1% lines. Remaining uncovered: the «Try again» click (`ProductsError.tsx:16`).
- **Options considered:** Review points: the 404 test sits inside `describe('cart page')`; the decrease test builds the item inline instead of reusing the `backpack` fixture; it could also assert «−» becomes disabled at 1 (the UI side of the floor-at-1 rule).
- **Decision & justification:** —
- **Concepts explained:** —
- **TODO:** Optional tidy-ups above; commit; deploy + PR.
