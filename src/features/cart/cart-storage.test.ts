import { makeStore } from '../../app/store';
import { addToCart, incrementQuantity } from './cart-slice';
import { CART_STORAGE_KEY, loadCartItems, persistCart, saveCartItems } from './cart-storage';

const product = { id: 1, title: 'Backpack', price: 109.95, image: 'backpack.png' };
const item = { ...product, quantity: 2 };

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('loadCartItems and saveCartItems', () => {
  it('returns undefined when nothing is saved', () => {
    expect(loadCartItems()).toBeUndefined();
  });

  it('loads saved items', () => {
    saveCartItems([item]);
    expect(loadCartItems()).toEqual([item]);
  });

  it.each([
    'not json',
    '{"items":[]}',
    '[{"id":"1"}]',
    '[{"id":1,"title":"x","price":1,"image":"x","quantity":0}]',
  ])('ignores invalid data: %s', (raw) => {
    localStorage.setItem(CART_STORAGE_KEY, raw);
    expect(loadCartItems()).toBeUndefined();
  });

  it('does not throw when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(() => saveCartItems([item])).not.toThrow();
  });
});

describe('persistCart', () => {
  it('saves the cart when it changes', () => {
    const store = makeStore();
    persistCart(store);
    store.dispatch(addToCart(product));
    expect(loadCartItems()).toEqual([{ ...product, quantity: 1 }]);
  });

  it('does not write when the cart did not change', () => {
    const store = makeStore();
    persistCart(store);
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    store.dispatch(incrementQuantity(99));
    expect(setItem).not.toHaveBeenCalled();
  });
});
