import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { cartReducer, cartSlice } from '../features/cart/cart-slice';

const rootReducer = combineReducers({
  [cartSlice.reducerPath]: cartReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export const store = makeStore();

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
