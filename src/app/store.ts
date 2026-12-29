import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { cartReducer, cartSlice } from '../features/cart/cart-slice';
import { loadCartItems, persistCart } from '../features/cart/cart-storage';

const rootReducer = combineReducers({
  [cartSlice.reducerPath]: cartReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

const savedItems = loadCartItems();

export const store = makeStore(
  savedItems ? { [cartSlice.reducerPath]: { items: savedItems } } : undefined,
);

persistCart(store);

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
