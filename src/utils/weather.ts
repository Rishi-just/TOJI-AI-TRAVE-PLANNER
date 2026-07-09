// Real-Time Weather Utility using Open-Meteo Public APIs (No API key required)

export interface WeatherData {
  temperature: number;
  tempMax: number;
  tempMin: number;
  description: string;
  humidity: number;
  windSpeed: number;
  rainChance: number;
  weatherCode: number;
}

export function getWeatherDescription(code: number): string {
  if (code === 0) return "Clear Sky";
  if (code === 1) return "Mainly Clear";
  if (code === 2) return "Partly Cloudy";
  if (code === 3) return "Overcast";
  if (code === 45 || code === 48) return "Foggy";
  if (code === 51 || code === 53 || code === 55) return "Drizzle";
  if (code === 56 || code === 57) return "Freezing Drizzle";
  if (code === 61 || code === 63 || code === 65) return "Rainy";
  if (code === 66 || code === 67) return "Freezing Rain";
  if (code === 71 || code === 73 || code === 75) return "Snowy";
  if (code === 77) return "Snow Grains";
  if (code >= 80 && code <= 82) return "Rain Showers";
  if (code === 85 || code === 86) return "Snow Showers";
  if (code === 95) return "Thunderstorm";
  if (code === 96 || code === 99) return "Thunderstorm with Hail";
  return "Mild";
}

export async function fetchWeatherForDestination(destination: string): Promise<WeatherData | null> {
  if (!destination) return null;

  try {
    // 1. Geocode the destination name to latitude and longitude using Open-Meteo's public geocoding API
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destination)}&count=1&language=en&format=json`;
    const geoRes = await fetch(geoUrl);
    if (!geoRes.ok) throw new Error("Failed to geocode destination");
    
    const geoData = await geoRes.json();
    if (!geoData.results || geoData.results.length === 0) {
       // (`No geocoding results found for destination: ${destination}`);
      return null;
    }

    const { latitude, longitude } = geoData.results[0];

    // 2. Fetch the current & daily weather for these coordinates
    const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`;
    const weatherRes = await fetch(forecastUrl);
    if (!weatherRes.ok) throw new Error("Failed to fetch weather forecast");

    const weatherData = await weatherRes.json();
    
    const current = weatherData.current;
    const daily = weatherData.daily;

    const temperature = Math.round(current.temperature_2m);
    const humidity = current.relative_humidity_2m;
    const windSpeed = Math.round(current.wind_speed_10m);
    const weatherCode = current.weather_code;
    const description = getWeatherDescription(weatherCode);

    const tempMax = daily?.temperature_2m_max?.[0] !== undefined ? Math.round(daily.temperature_2m_max[0]) : temperature + 4;
    const tempMin = daily?.temperature_2m_min?.[0] !== undefined ? Math.round(daily.temperature_2m_min[0]) : temperature - 4;
    const rainChance = daily?.precipitation_probability_max?.[0] !== undefined ? daily.precipitation_probability_max[0] : 10;

    return {
      temperature,
      tempMax,
      tempMin,
      description,
      humidity,
      windSpeed,
      rainChance,
      weatherCode
    };
  } catch (error) {
     // ("Error fetching real-time weather:", error);
    return null;
  }
}
