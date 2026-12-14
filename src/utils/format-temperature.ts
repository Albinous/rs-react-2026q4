import type { Units } from '../types';
import { celsiusToFahrenheit } from './temperature-convert';

export function formatTemperature(tempC: number, units: Units): string {
  const fahrenheit = Math.round(celsiusToFahrenheit(tempC));

  if (units === 'imperial') {
    return `${fahrenheit} °F`;
  }

  return `${Math.round(tempC)} °C`;
}
