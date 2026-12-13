import { useState, type SubmitEvent } from 'react';
import type { SearchQuery, Units } from '../../../types';

interface SearchBarProps {
  units: Units;
  onUnitsChange: (units: Units) => void;
  onSearch: (query: SearchQuery) => void;
}

export function SearchBar({ units, onUnitsChange, onSearch }: SearchBarProps) {
  const [city, setCity] = useState('');

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const cityTrim = city.trim();
    if (cityTrim !== '') {
      onSearch({ name: cityTrim, units });
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Enter the city:
        <input value={city} onChange={(event) => setCity(event.target.value)} />
      </label>
      <label>
        Select unit:
        <select
          value={units}
          onChange={(event) => {
            if (event.target.value === 'metric' || event.target.value === 'imperial') {
              onUnitsChange(event.target.value);
            }
          }}
        >
          <option value="metric">metric</option>
          <option value="imperial">imperial</option>
        </select>
      </label>
      <button type="submit">Search</button>
    </form>
  );
}
