import type { Units, Weather } from '../types';
import { formatTemperature } from '../utils';

interface WeatherCardProps {
  name: string;
  units: Units;
  weather: Weather;
}

export function WeatherCard({ name, units, weather }: WeatherCardProps) {
  return (
    <article className="weather__card">
      <h2 className="weather__card-title">{name}</h2>
      <span>{formatTemperature(weather.tempC, units)}</span>
    </article>
  );
}
