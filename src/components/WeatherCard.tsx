import type { Units, Weather } from '../types';
import { formatTemperature } from '../utils';

interface WeatherCardProps {
  name: string;
  units: Units;
  weather: Weather;
  headingLevel?: 2 | 3;
}

export function WeatherCard({ name, units, weather, headingLevel }: WeatherCardProps) {
  const Heading = headingLevel === 3 ? 'h3' : 'h2';
  return (
    <article className="weather__card">
      <Heading className="weather__card-title">{name}</Heading>
      <span>{formatTemperature(weather.tempC, units)}</span>
    </article>
  );
}
