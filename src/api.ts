export type Unit = "celsius" | "fahrenheit";

export interface Place {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}

export interface Forecast {
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
    is_day: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: (number | null)[];
  };
}

async function getJSON<T>(url: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`The weather service returned error ${res.status}. Try again shortly.`);
  return (await res.json()) as T;
}

export async function findPlace(query: string, signal: AbortSignal): Promise<Place> {
  const params = new URLSearchParams({ name: query, count: "1", language: "en" });
  const data = await getJSON<{ results?: Place[] }>(
    `https://geocoding-api.open-meteo.com/v1/search?${params}`, signal);
  const place = data.results?.[0];
  if (!place) throw new Error(`No city found for “${query}”. Check the spelling.`);
  return place;
}

export function getForecast(place: Place, unit: Unit, signal: AbortSignal): Promise<Forecast> {
  const params = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    temperature_unit: unit,
    wind_speed_unit: unit === "celsius" ? "kmh" : "mph",
    timezone: "auto",
    forecast_days: "6", // today + next 5
  });
  return getJSON<Forecast>(`https://api.open-meteo.com/v1/forecast?${params}`, signal);
}
