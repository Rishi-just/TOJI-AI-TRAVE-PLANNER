import React, { useState, useEffect } from 'react';
import { CloudRain, Sun, Wind, Droplets, Cloud, CloudSnow, CloudLightning, CloudDrizzle, CloudFog, Loader2 } from 'lucide-react';
import { fetchWeatherForDestination, WeatherData } from '../utils/weather';

function getWeatherIcon(code: number, size = 128) {
  if (code === 0) {
    return <Sun size={size} className="text-amber-400 drop-shadow-[0_4px_20px_rgba(252,211,77,0.4)] animate-pulse" />;
  }
  if (code >= 1 && code <= 3) {
    return <Cloud size={size} className="text-slate-300 drop-shadow-[0_4px_20px_rgba(203,213,225,0.4)]" />;
  }
  if (code === 45 || code === 48) {
    return <CloudFog size={size} className="text-slate-400 drop-shadow-[0_4px_20px_rgba(148,163,184,0.4)]" />;
  }
  if (code === 51 || code === 53 || code === 55 || code === 56 || code === 57) {
    return <CloudDrizzle size={size} className="text-blue-300 drop-shadow-[0_4px_20px_rgba(147,197,253,0.4)]" />;
  }
  if (code === 61 || code === 63 || code === 65 || code === 66 || code === 67 || (code >= 80 && code <= 82)) {
    return <CloudRain size={size} className="text-blue-400 drop-shadow-[0_4px_20px_rgba(96,165,250,0.4)]" />;
  }
  if (code === 71 || code === 73 || code === 75 || code === 77 || code === 85 || code === 86) {
    return <CloudSnow size={size} className="text-sky-200 drop-shadow-[0_4px_20px_rgba(186,230,253,0.4)]" />;
  }
  if (code === 95 || code === 96 || code === 99) {
    return <CloudLightning size={size} className="text-violet-400 drop-shadow-[0_4px_20px_rgba(167,139,250,0.4)]" />;
  }
  return <Sun size={size} className="text-amber-400 animate-pulse" />;
}

export default function Weather() {
  const [plannedTrip, setPlannedTrip] = useState<any>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const tripStr = localStorage.getItem('planned_trip');
    if (tripStr) {
      try { 
        const parsed = JSON.parse(tripStr);
        setPlannedTrip(parsed); 
        if (parsed.destination) {
          setLoading(true);
          fetchWeatherForDestination(parsed.destination).then((data) => {
            setWeather(data);
            setLoading(false);
          });
        }
      } catch (e) {
        setLoading(false);
      }
    }
  }, []);

  return (
    <main className="flex-1 flex flex-col p-8 z-10 overflow-y-auto">
      <header className="mb-10">
        <h2 className="text-3xl font-bold text-white tracking-tight">Weather Tracker</h2>
        <p className="text-slate-400 text-sm mt-1">Don't let the elements catch you off guard.</p>
      </header>

      <div className="max-w-2xl">
        {!plannedTrip ? (
          <div className="bg-[#1A1625] border border-white/5 rounded-[24px] p-10 text-center shadow-lg">
            <p className="text-slate-400">Plan a trip first to see local weather data.</p>
          </div>
        ) : loading ? (
          <div className="bg-gradient-to-br from-[#1A1625] to-[#13101C] border border-white/5 rounded-[32px] p-20 shadow-2xl flex flex-col items-center justify-center gap-4">
            <Loader2 className="w-10 h-10 text-violet-400 animate-spin" />
            <p className="text-slate-400 text-sm">Fetching real-time weather details for {plannedTrip.destination}...</p>
          </div>
        ) : !weather ? (
          <div className="bg-gradient-to-br from-[#1A1625] to-[#13101C] border border-white/5 rounded-[32px] p-10 shadow-2xl">
            <h3 className="text-xl font-medium text-violet-400 mb-4">{`Current: ${plannedTrip.destination}`}</h3>
            <p className="text-slate-400">Could not load real-time weather details right now. Please try again later.</p>
          </div>
        ) : (
          <>
            <div className="bg-gradient-to-br from-[#1A1625] to-[#13101C] border border-white/5 rounded-[32px] p-10 shadow-2xl relative overflow-hidden">
              <div className="absolute right-[-10%] bottom-[-20%] w-[60%] h-[120%] bg-[url('/toji-bg.png')] bg-cover bg-center mix-blend-screen opacity-20 pointer-events-none grayscale sepia-[.2] hue-rotate-[240deg]" />
              
              <div className="relative z-10">
                <h3 className="text-xl font-medium text-violet-400 mb-8">{`Current: ${plannedTrip.destination}`}</h3>
                
                <div className="flex items-center gap-10">
                  <div className="w-32 h-32 flex items-center justify-center">
                    {getWeatherIcon(weather.weatherCode)}
                  </div>
                  
                  <div>
                    <div className="text-7xl font-black text-white tracking-tighter">{weather.temperature}°C</div>
                    <div className="text-xl text-slate-300 mt-2 font-medium">{weather.description}</div>
                    <div className="text-xs text-slate-500 mt-1">High: {weather.tempMax}°C &nbsp;|&nbsp; Low: {weather.tempMin}°C</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-12 bg-black/40 backdrop-blur-md rounded-2xl p-6 border border-white/5">
                  <div className="flex flex-col items-center">
                    <Wind size={20} className="text-violet-400 mb-2" />
                    <span className="text-sm font-bold text-white">{weather.windSpeed} km/h</span>
                    <span className="text-[10px] text-slate-500">Wind</span>
                  </div>
                  <div className="flex flex-col items-center border-l border-r border-white/5">
                    <Droplets size={20} className="text-violet-400 mb-2" />
                    <span className="text-sm font-bold text-white">{weather.humidity}%</span>
                    <span className="text-[10px] text-slate-500">Humidity</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <CloudRain size={20} className="text-violet-400 mb-2" />
                    <span className="text-sm font-bold text-white">{weather.rainChance}%</span>
                    <span className="text-[10px] text-slate-500">Rain Chance</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
