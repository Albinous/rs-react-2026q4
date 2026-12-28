import type { Product } from './types';

function isProduct(value: unknown): value is Product {
  if (typeof value !== 'object' || value === null) return false;

  return (
    'id' in value &&
    typeof value.id === 'number' &&
    'title' in value &&
    typeof value.title === 'string' &&
    'price' in value &&
    typeof value.price === 'number' &&
    'category' in value &&
    typeof value.category === 'string' &&
    'image' in value &&
    typeof value.image === 'string'
  );
}

export function isProductArray(value: unknown): value is Product[] {
  return Array.isArray(value) && value.every((item) => isProduct(item));
}
