import type { Product } from '../features/products/types';

export const backpack = {
  id: 1,
  title: 'Backpack',
  price: 109.95,
  category: "men's clothing",
  image: 'backpack.png',
} satisfies Product;
export const shirt = {
  id: 2,
  title: 'T-shirt',
  price: 22.3,
  category: "men's clothing",
  image: 'shirt.png',
} satisfies Product;
export const products = [backpack, shirt];
