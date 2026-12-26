import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Product } from '../products/types';

export type CartProduct = Pick<Product, 'id' | 'title' | 'image' | 'price'>;

export interface CartItem extends CartProduct {
  quantity: number;
}

export interface CartState {
  items: CartItem[];
}

export const initialState: CartState = { items: [] };

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<CartProduct>) {
      const { id, title, image, price } = action.payload;
      if (state.items.some((item) => item.id === id)) return;
      state.items.push({ id, title, image, price, quantity: 1 });
    },
    incrementQuantity(state, action: PayloadAction<number>) {
      const item = state.items.find((cartItem) => cartItem.id === action.payload);
      if (item) item.quantity += 1;
    },
    decrementQuantity(state, action: PayloadAction<number>) {
      const item = state.items.find((cartItem) => cartItem.id === action.payload);
      if (item && item.quantity > 1) item.quantity -= 1;
    },
    removeFromCart(state, action: PayloadAction<number>) {
      const index = state.items.findIndex((item) => item.id === action.payload);
      if (index !== -1) state.items.splice(index, 1);
    },
  },
  selectors: {
    selectCartItems: (state) => state.items,
    selectCartCount: (state) => state.items.reduce((sum, item) => sum + item.quantity, 0),
    selectCartTotal: (state) =>
      state.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    selectIsInCart: (state, id: number) => state.items.some((item) => item.id === id),
  },
});

export const { addToCart, incrementQuantity, decrementQuantity, removeFromCart } =
  cartSlice.actions;
export const { selectCartItems, selectCartCount, selectCartTotal, selectIsInCart } =
  cartSlice.selectors;
export const cartReducer = cartSlice.reducer;
