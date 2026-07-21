import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, MapPin, AlertCircle, Sparkles, Wind, CloudRain, 
  Sun, RefreshCw, ChevronDown, Check, Compass, Eye
} from "lucide-react";
import { GeocodingResult, ForecastResponse, CurrentWeather, DailyForecast } from "./types";
import { getWeatherCondition } from "./utils/weatherUtils";
import CurrentWeatherCard from "./components/CurrentWeatherCard";
import ForecastGrid from "./components/ForecastGrid";
import WeatherChart from "./components/WeatherChart";
import InsightsCard from "./components/InsightsCard";

const PRESET_CITIES: GeocodingResult[] = [
  { id: 1, name: "Tokyo", latitude: 35.6895, longitude: 139.6917, country: "Japan", timezone: "Asia/Tokyo", country_code: "JP", admin1: "Tokyo" },
  { id: 2, name: "New York", latitude: 40.7128, longitude: -74.0060, country: "United States", timezone: "America/New_York", country_code: "US", admin1: "New York" },
  { id: 3, name: "London", latitude: 51.5074, longitude: -0.1278, country: "United Kingdom", timezone: "Europe/London", country_code: "GB", admin1: "England" },
  { id: 4, name: "Sydney", latitude: -33.8688, longitude: 151.2093, country: "Australia", timezone: "Australia/Sydney", country_code: "AU", admin1: "New South Wales" },
  { id: 5, name: "Paris", latitude: 48.8566, longitude: 2.3522, country: "France", timezone: "Europe/Paris", country_code: "FR", admin1: "Île-de-France" },
  { id: 6, name: "Cairo", latitude: 30.0444, longitude: 31.2357, country: "Egypt", timezone: "Africa/Cairo", country_code: "EG", admin1: "Cairo" }
];

export default function App() {
  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [geocodingSuggestions, setGeocodingSuggestions] = useState<GeocodingResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Core weather state
  const [selectedLocation, setSelectedLocation] = useState<GeocodingResult>(PRESET_CITIES[0]);
  const [forecastResponse, setForecastResponse] = useState<ForecastResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Active indices for navigation / detail inspection
  const [activeDayIndex, setActiveDayIndex] = useState(0);

  // Interactive UI helpers
  const [isRefreshing, setIsRefreshing] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch forecast data whenever the selected location changes
  const fetchWeather = async (location: GeocodingResult) => {
    setIsLoading(true);
    setErrorMessage(null);
    setActiveDayIndex(0); // Reset to today on city shift

    try {
      const { latitude, longitude, timezone } = location;
      const tzParam = timezone ? encodeURIComponent(timezone) : "auto";
      
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode,apparent_temperature_max,apparent_temperature_min,precipitation_probability_max,uv_index_max,wind_speed_10m_max&timezone=${tzParam}`
      );

      if (!response.ok) {
        throw new Error("Meteorological service failed. Please try again.");
      }

      const data = await response.json();
      if (!data || !data.daily || !data.current_weather) {
        throw new Error("Invalid forecast response structure.");
      }

      setForecastResponse(data);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Could not retrieve weather forecast.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // Perform city geocoding lookups
  const handleGeocodingSearch = async (queryText: string) => {
    if (!queryText.trim() || queryText.length < 2) {
      setGeocodingSuggestions([]);
      return;
    }

    setIsSearching(true);
    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(queryText)}&count=5&language=en&format=json`
      );

      if (!response.ok) {
        throw new Error("Geocoding service unavailable.");
      }

      const data = await response.json();
      if (data && data.results && data.results.length > 0) {
        setGeocodingSuggestions(data.results);
        setShowSuggestions(true);
        setErrorMessage(null);
      } else {
        setGeocodingSuggestions([]);
        setErrorMessage(`No results found for "${queryText}"`);
        setShowSuggestions(false);
      }
    } catch (err) {
      console.error(err);
      setGeocodingSuggestions([]);
    } finally {
      setIsSearching(false);
    }
  };

  // Initial trigger
  useEffect(() => {
    fetchWeather(selectedLocation);
  }, [selectedLocation]);

  // Click-away listener to close search dropdown suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchWeather(selectedLocation);
  };

  // Extract active weather code for app container atmospheric background
  const getAtmosphericBg = () => {
    if (!forecastResponse) return "from-slate-950 via-slate-900 to-zinc-950";
    const currentCode = activeDayIndex === 0 
      ? forecastResponse.current_weather.weathercode 
      : forecastResponse.daily.weathercode[activeDayIndex];
    
    const isDayVal = activeDayIndex === 0 ? forecastResponse.current_weather.is_day : 1;
    const cond = getWeatherCondition(currentCode, isDayVal);
    
    // Convert text description background to a deep ambient overlay
    switch (cond.accentColor) {
      case "amber":
        return "from-amber-950/20 via-slate-950 to-slate-950";
      case "sky":
        return "from-sky-950/25 via-slate-950 to-slate-950";
      case "blue":
        return "from-blue-950/30 via-slate-950 to-slate-950";
      case "indigo":
        return "from-indigo-950/30 via-slate-950 to-slate-950";
      case "cyan":
        return "from-cyan-950/20 via-zinc-950 to-zinc-950";
      case "violet":
      case "purple":
        return "from-purple-950/25 via-slate-950 to-zinc-950";
      default:
        return "from-slate-950 via-slate-900 to-zinc-950";
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-b ${getAtmosphericBg()} text-slate-100 font-sans selection:bg-indigo-500/30 transition-all duration-1000 flex flex-col`} id="main-view-wrapper">
      
      {/* Header section */}
      <header className="border-b border-white/5 bg-slate-950/50 backdrop-blur-md sticky top-0 z-50 py-3.5" id="app-header">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-wrap items-center justify-between gap-4">
          
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-cyan-400 to-violet-500 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Sparkles size={18} className="text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white leading-tight">
                Weather Intelligence
              </h1>
              <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase font-semibold">
                Realtime Planetary Analytics
              </span>
            </div>
          </div>

          {/* Interactive Geocoding Search Input */}
          <div className="relative flex-1 max-w-md" ref={dropdownRef}>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                placeholder="Search planetary cities (e.g. Sydney, Tokyo...)"
                onFocus={() => {
                  if (geocodingSuggestions.length > 0) setShowSuggestions(true);
                }}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  handleGeocodingSearch(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchQuery.trim()) {
                    handleGeocodingSearch(searchQuery);
                  }
                }}
                className="w-full pl-10 pr-10 py-2.5 bg-slate-900/60 border border-white/10 rounded-2xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/25 transition-all shadow-inner"
              />
              <div className="absolute left-3.5 top-3 text-slate-500">
                <Search size={16} />
              </div>
              {isSearching && (
                <div className="absolute right-3 top-3">
                  <RefreshCw size={15} className="text-cyan-400 animate-spin" />
                </div>
              )}
            </div>

            {/* Suggestions drop-down */}
            <AnimatePresence>
              {showSuggestions && geocodingSuggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  className="absolute left-0 right-0 mt-2 bg-slate-950 border border-white/15 rounded-2xl shadow-2xl overflow-hidden z-50 divide-y divide-white/5 backdrop-blur-lg"
                  id="search-dropdown-menu"
                >
                  {geocodingSuggestions.map((city) => (
                    <button
                      key={city.id}
                      onClick={() => {
                        setSelectedLocation(city);
                        setSearchQuery("");
                        setGeocodingSuggestions([]);
                        setShowSuggestions(false);
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-white/5 transition-colors flex items-center justify-between gap-3 group"
                    >
                      <div className="truncate">
                        <p className="text-sm font-semibold text-white group-hover:text-cyan-400 transition-colors">
                          {city.name}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5 truncate">
                          {[city.admin1, city.country].filter(Boolean).join(", ")}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {city.country_code && (
                          <span className="text-[10px] bg-slate-900 border border-white/10 text-slate-300 font-mono font-bold px-1.5 py-0.5 rounded uppercase">
                            {city.country_code}
                          </span>
                        )}
                        <MapPin size={13} className="text-slate-500 group-hover:text-cyan-400" />
                      </div>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Quick Actions (Refresh Button) */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              disabled={isLoading || isRefreshing}
              className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-slate-300 hover:text-white hover:bg-white/10 active:scale-95 disabled:opacity-50 transition-all flex items-center gap-1.5 text-xs font-semibold focus:outline-none"
              title="Refresh meteorological metrics"
              id="refresh-button"
            >
              <RefreshCw size={14} className={isRefreshing ? "animate-spin text-cyan-400" : ""} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-6 space-y-6">
        
        {/* Preset cities quickbar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-none" id="preset-city-tags">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-1 shrink-0">
            Presets:
          </span>
          {PRESET_CITIES.map((city) => {
            const isSelected = selectedLocation.name === city.name;
            return (
              <button
                key={city.id}
                onClick={() => setSelectedLocation(city)}
                className={`text-xs font-medium px-3.5 py-2.5 rounded-xl transition-all duration-300 shrink-0 border ${
                  isSelected
                    ? "bg-gradient-to-r from-cyan-500/10 to-violet-500/10 border-cyan-500/30 text-cyan-300 font-semibold"
                    : "bg-slate-900/30 border-white/5 text-slate-400 hover:text-white hover:bg-slate-900/60 hover:border-white/10"
                }`}
              >
                {city.name}
              </button>
            );
          })}
        </div>

        {/* Error notification */}
        <AnimatePresence>
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 flex items-start gap-3"
              id="alert-banner"
            >
              <AlertCircle size={18} className="shrink-0 text-rose-400 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">System Advisory</p>
                <p className="text-xs text-rose-200 mt-1">{errorMessage}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dashboard grid */}
        {isLoading ? (
          /* High-fidelity Skeleton States */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse" id="loading-skeletons">
            
            {/* Billboard skeleton */}
            <div className="lg:col-span-2 h-[340px] bg-slate-900/40 rounded-3xl border border-white/10 p-8 flex flex-col justify-between">
              <div className="flex justify-between items-center">
                <div className="h-6 w-32 bg-white/10 rounded-lg"></div>
                <div className="h-6 w-20 bg-white/10 rounded-lg"></div>
              </div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="h-16 w-36 bg-white/10 rounded-xl mb-3"></div>
                  <div className="h-5 w-24 bg-white/10 rounded-lg"></div>
                </div>
                <div className="h-20 w-20 bg-white/10 rounded-full"></div>
              </div>
              <div className="h-4 w-40 bg-white/10 rounded-lg"></div>
            </div>

            {/* Forecast track skeleton */}
            <div className="h-[340px] bg-slate-900/40 rounded-3xl border border-white/10 p-6 space-y-4">
              <div className="h-4 w-24 bg-white/10 rounded-lg"></div>
              <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-12 w-full bg-white/5 rounded-xl"></div>
                ))}
              </div>
            </div>

            {/* Bottom block skeleton */}
            <div className="lg:col-span-3 h-[200px] bg-slate-900/40 rounded-3xl border border-white/10"></div>
          </div>
        ) : forecastResponse ? (
          <div className="space-y-6" id="dashboard-ready-stage">
            
            {/* Top row: Current weather billboard side-by-side with 7-day track */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              <div className="lg:col-span-2">
                <CurrentWeatherCard
                  location={selectedLocation}
                  current={forecastResponse.current_weather}
                  daily={forecastResponse.daily}
                  activeIndex={activeDayIndex}
                />
              </div>

              <div>
                <ForecastGrid
                  daily={forecastResponse.daily}
                  activeIndex={activeDayIndex}
                  setActiveIndex={setActiveDayIndex}
                />
              </div>
            </div>

            {/* Bottom row: Temperature trend chart */}
            <div className="grid grid-cols-1 gap-6">
              <WeatherChart
                daily={forecastResponse.daily}
                activeDayIndex={activeDayIndex}
                setActiveDayIndex={setActiveDayIndex}
              />
            </div>

            {/* Insights and lifestyle recommendation board */}
            <div className="grid grid-cols-1">
              <InsightsCard
                current={forecastResponse.current_weather}
                daily={forecastResponse.daily}
                activeIndex={activeDayIndex}
              />
            </div>

          </div>
        ) : (
          /* Fallback No-data board */
          <div className="p-12 text-center rounded-3xl bg-slate-900/20 border border-white/5" id="nodata-stage">
            <AlertCircle size={40} className="mx-auto text-slate-500 mb-4" />
            <h3 className="text-lg font-bold text-white">Meteorological Node Stale</h3>
            <p className="text-sm text-slate-400 mt-2 max-w-sm mx-auto">
              Please enter a city name above or click one of our planetary presets to initialize analytics.
            </p>
          </div>
        )}

      </main>

      {/* Global footer */}
      <footer className="mt-auto border-t border-white/5 bg-slate-950/40 py-6 text-center text-xs text-slate-500" id="app-footer">
        <p className="font-mono">Planet Earth Meteorological Station • Open-Meteo Integration</p>
        <p className="mt-1 text-[10px] text-slate-600">No telemetry logged. Free public routing. No licensing required.</p>
      </footer>

    </div>
  );
}
