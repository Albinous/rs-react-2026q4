import type { AppStore } from '../../app/store';
import type { CartItem } from './cart-slice';

export const CART_STORAGE_KEY = 'mini-shop-cart';

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null) return false;
  return (
    'id' in value &&
    typeof value.id === 'number' &&
    'title' in value &&
    typeof value.title === 'string' &&
    'price' in value &&
    typeof value.price === 'number' &&
    'image' in value &&
    typeof value.image === 'string' &&
    'quantity' in value &&
    Number.isInteger(value.quantity) &&
    Number(value.quantity) >= 1
  );
}

export function loadCartItems(): CartItem[] | undefined {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (raw === null) return undefined;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.every((cartItem) => isCartItem(cartItem))
      ? parsed
      : undefined;
  } catch {
    return undefined;
  }
}

export function saveCartItems(items: CartItem[]): void {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // storage is full or blocked: the cart still works in memory
  }
}

export function persistCart(store: AppStore): void {
  let previousItems = store.getState().cart.items;
  store.subscribe(() => {
    const { items } = store.getState().cart;
    if (items === previousItems) return;
    previousItems = items;
    saveCartItems(items);
  });
}
