import { formatTemperature } from './format-temperature';

describe('formatTemperature', () => {
  it('formats celsius for metric units', () => {
    const tempC = 3.4;
    const units = 'metric';

    expect(formatTemperature(tempC, units)).toBe('3 °C');
  });
  it('converts to fahrenheit for imperial units', () => {
    const tempC = 3.4;
    const units = 'imperial';

    expect(formatTemperature(tempC, units)).toBe('38 °F');
  });
  it('rounds to the nearest integer', () => {
    const tempC = 3.6;
    const units = 'metric';

    expect(formatTemperature(tempC, units)).toBe('4 °C');
  });
  it('shows zero without a minus sign for small negative values', () => {
    const tempC = -0.3;
    const units = 'metric';

    expect(formatTemperature(tempC, units)).toBe('0 °C');
  });
});
