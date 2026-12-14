import { celsiusToFahrenheit, fahrenheitToCelsius } from './temperature-convert';

describe('celsiusToFahrenheit', () => {
  it('converts freezing point', () => {
    expect(celsiusToFahrenheit(0)).toBe(32);
  });
  it('converts boiling point', () => {
    expect(celsiusToFahrenheit(100)).toBe(212);
  });
});

describe('fahrenheitToCelsius', () => {
  it('converts freezing point', () => {
    expect(fahrenheitToCelsius(32)).toBe(0);
  });
  it('converts boiling point', () => {
    expect(fahrenheitToCelsius(212)).toBe(100);
  });
});
