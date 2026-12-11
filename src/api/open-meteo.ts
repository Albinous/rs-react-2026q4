export interface City {
  name: string;
  latitude: number;
  longitude: number;
}

export interface Cities {
  results?: City[];
}

export async function getCity(cityName: string): Promise<City> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Could not load the weather. Try again later.');
  }
  const data: Cities = await response.json();
  const city = data.results?.[0];

  if (!city) {
    throw new Error('City not found.');
  }

  return city;
}
