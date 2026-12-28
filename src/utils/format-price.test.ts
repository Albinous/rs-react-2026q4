import { formatPrice } from './format-price';

it('formats a price in USD with cents', () => {
  expect(formatPrice(109.95)).toBe('$109.95');
  expect(formatPrice(0.1 + 0.2)).toBe('$0.30');
});
