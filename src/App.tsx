import { useState } from 'react';
import { type Units } from './types';
import { SearchBar } from './features/search/components/SearchBar';

export function App() {
  const [units, setUnits] = useState<Units>('metric');
  const [city, setCity] = useState('');
  return (
    <main>
      <section className="search">
        <h1>Weather Dashboard</h1>
        <SearchBar units={units} onUnitsChange={setUnits} onSearch={setCity} />
      </section>

      <section className="search__result">
        <span>{city ? city : 'Please enter the city name'}</span>
      </section>
    </main>
  );
}
