import type { Units, Weather } from '../types';
import { fahrenheitToCelsius } from '../utils/temperature-convert';

export interface City {
  name: string;
  latitude: number;
  longitude: number;
}

interface Cities {
  results?: City[];
}

interface WeatherResponse {
  temperature_2m: number;
  weather_code: number;
}

interface CurrentWeatherResponse {
  current: WeatherResponse;
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new TypeError('No internet connection. Check your network and try again.', {
        cause: error,
      });
    }

    throw error;
  }

  if (!response.ok) {
    throw new Error('Weather service is unavailable right now. Please try again later.');
  }

  const data: T = await response.json();

  return data;
}

export async function getCity(cityName: string, signal?: AbortSignal): Promise<City> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1`;

  const data = await fetchJson<Cities>(url, signal);
  const city = data.results?.[0];

  if (!city) {
    throw new Error('City not found.');
  }

  return city;
}

export async function getWeather(
  latitude: number,
  longitude: number,
  units: Units,
  signal?: AbortSignal,
): Promise<Weather> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
  });

  if (units === 'imperial') {
    params.append('temperature_unit', 'fahrenheit');
  }

  const url = `https://api.open-meteo.com/v1/forecast?${params}`;

  const data = await fetchJson<CurrentWeatherResponse>(url, signal);
  const fetchedAt = Date.now();
  const temperature = data.current.temperature_2m;
  const tempC = units === 'imperial' ? fahrenheitToCelsius(temperature) : temperature;
  const code = data.current.weather_code;

  return {
    tempC,
    code,
    fetchedAt,
  };
}
