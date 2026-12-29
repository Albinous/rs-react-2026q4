import {
  addToCart,
  cartReducer,
  decrementQuantity,
  incrementQuantity,
  initialState,
  removeFromCart,
  selectCartCount,
  selectCartTotal,
  selectIsInCart,
  type CartProduct,
  type CartState,
} from './cart-slice';

const backpack: CartProduct = { id: 1, title: 'Backpack', price: 109.95, image: 'backpack.png' };
const ring: CartProduct = { id: 5, title: 'Ring', price: 9.99, image: 'ring.png' };

function cartWith(...products: CartProduct[]): CartState {
  return products.reduce((state, product) => cartReducer(state, addToCart(product)), initialState);
}

function root(cart: CartState) {
  return { cart };
}

describe('cart reducers', () => {
  it('adds a product with quantity 1 and only the cart fields', () => {
    const product = { ...backpack, description: 'Long text', category: 'bags' };

    const state = cartReducer(initialState, addToCart(product));
    expect(state.items).toEqual([{ ...backpack, quantity: 1 }]);
  });
  it('does not add a duplicate', () => {
    const state = cartReducer(cartWith(backpack), addToCart(backpack));
    expect(state.items).toHaveLength(1);
  });
  it('increments and decrements the quantity', () => {
    let state = cartReducer(cartWith(backpack), incrementQuantity(1));
    expect(state.items[0]?.quantity).toBe(2);
    state = cartReducer(state, decrementQuantity(1));
    expect(state.items[0]?.quantity).toBe(1);
  });
  it('does not decrement below 1', () => {
    const state = cartReducer(cartWith(backpack), decrementQuantity(1));
    expect(state.items[0]?.quantity).toBe(1);
  });
  it('removes a product', () => {
    const state = cartReducer(cartWith(backpack, ring), removeFromCart(1));
    expect(state.items.map((item) => item.id)).toEqual([5]);
  });

  it.each([incrementQuantity(99), decrementQuantity(99), removeFromCart(99)])(
    'ignores an unknown id: $type',
    (action) => {
      const state = cartWith(backpack);
      expect(cartReducer(state, action)).toBe(state);
    },
  );
});

describe('cart selectors', () => {
  it('counts items and sums the total', () => {
    const cart = cartReducer(cartWith(backpack, ring), incrementQuantity(5));
    expect(selectCartCount(root(cart))).toBe(3);
    expect(selectCartTotal(root(cart))).toBeCloseTo(109.95 + 9.99 * 2);
  });

  it('tells whether a product is in the cart', () => {
    const cart = cartWith(backpack);
    expect(selectIsInCart(root(cart), 1)).toBe(true);
    expect(selectIsInCart(root(cart), 5)).toBe(false);
  });
});
