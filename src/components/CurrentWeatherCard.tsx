import { motion } from "motion/react";
import { 
  Sun, Moon, Cloud, CloudSun, CloudMoon, CloudRain, 
  CloudDrizzle, Snowflake, CloudSnow, CloudLightning, Zap,
  Wind, Compass, Clock, MapPin, Globe, CalendarDays, Eye
} from "lucide-react";
import { CurrentWeather, DailyForecast, GeocodingResult } from "../types";
import { getWeatherCondition, formatDate, getDayName } from "../utils/weatherUtils";

interface CurrentWeatherCardProps {
  location: GeocodingResult;
  current: CurrentWeather;
  daily: DailyForecast;
  activeIndex: number;
}

export default function CurrentWeatherCard({ location, current, daily, activeIndex }: CurrentWeatherCardProps) {
  const isRealtime = activeIndex === 0;

  // Selected details
  const dateStr = daily.time[activeIndex];
  const weatherCode = isRealtime ? current.weathercode : daily.weathercode[activeIndex];
  const isDayVal = isRealtime ? current.is_day : 1; 
  const condition = getWeatherCondition(weatherCode, isDayVal);
  
  const displayTemp = isRealtime 
    ? Math.round(current.temperature) 
    : Math.round(daily.temperature_2m_max[activeIndex]);

  const windSpeed = isRealtime 
    ? current.windspeed 
    : (daily.wind_speed_10m_max ? daily.wind_speed_10m_max[activeIndex] : current.windspeed);

  const windDir = isRealtime ? current.winddirection : 0;

  // Optional forecast items
  const precipProb = daily.precipitation_probability_max ? daily.precipitation_probability_max[activeIndex] : null;
  const uvIndex = daily.uv_index_max ? daily.uv_index_max[activeIndex] : null;

  // Render main weather icon
  const renderBigIcon = (iconName: string) => {
    const size = 96;
    const baseClass = "drop-shadow-[0_4px_16px_rgba(255,255,255,0.15)] filter";
    
    switch (iconName) {
      case "Sun":
        return <Sun size={size} className={`${baseClass} text-amber-400 animate-spin-slow`} />;
      case "Moon":
        return <Moon size={size} className={`${baseClass} text-indigo-200 animate-pulse`} />;
      case "CloudSun":
        return (
          <div className="relative">
            <Sun size={64} className="absolute -top-4 -right-4 text-amber-400 animate-spin-slow" />
            <Cloud size={80} className={`${baseClass} text-slate-200 relative z-10`} />
          </div>
        );
      case "CloudMoon":
        return (
          <div className="relative">
            <Moon size={48} className="absolute -top-3 -right-3 text-indigo-200 animate-pulse" />
            <Cloud size={80} className={`${baseClass} text-slate-300 relative z-10`} />
          </div>
        );
      case "Cloud":
      case "Cloudy":
        return <Cloud size={size} className={`${baseClass} text-slate-300`} />;
      case "CloudFog":
        return (
          <div className="relative flex flex-col items-center">
            <Cloud size={80} className={`${baseClass} text-slate-400`} />
            <div className="h-1.5 w-16 bg-white/20 rounded-full blur-[1px] mt-1 animate-pulse"></div>
          </div>
        );
      case "CloudRain":
      case "CloudDrizzle":
        return <CloudRain size={size} className={`${baseClass} text-blue-400`} />;
      case "Snowflake":
      case "CloudSnow":
        return <Snowflake size={size} className={`${baseClass} text-cyan-200 animate-pulse`} />;
      case "CloudLightning":
      case "Zap":
        return <CloudLightning size={size} className={`${baseClass} text-violet-400`} />;
      default:
        return <Cloud size={size} className={`${baseClass} text-slate-300`} />;
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-slate-900/40 backdrop-blur-md rounded-3xl border border-white/10 overflow-hidden shadow-2xl flex flex-col md:flex-row h-full"
      id="current-weather-billboard"
    >
      {/* Visual Summary Column */}
      <div className={`p-6 md:p-8 flex-1 flex flex-col justify-between bg-gradient-to-br ${condition.bgGradient} text-white relative overflow-hidden transition-all duration-700`} id="billboard-left">
        {/* Subtle background ambient circles */}
        <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="absolute -left-10 -top-10 w-40 h-40 bg-black/15 rounded-full blur-3xl pointer-events-none"></div>

        {/* Top meta row */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-1.5 bg-black/20 backdrop-blur-md px-3 p-1.5 rounded-full text-xs font-medium border border-white/10">
            <MapPin size={13} className="text-white/80" />
            <span className="truncate max-w-[140px] md:max-w-[180px]">{location.name}</span>
            {location.country_code && (
              <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded uppercase">
                {location.country_code}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 bg-white/15 px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider">
            {isRealtime ? (
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                <span>Live Now</span>
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <CalendarDays size={13} />
                <span>Forecast</span>
              </span>
            )}
          </div>
        </div>

        {/* Big Temperature & Icon Container */}
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6 my-8 md:my-12">
          <div className="text-center sm:text-left">
            <div className="flex items-start justify-center sm:justify-start">
              <span className="text-7xl sm:text-8xl font-sans font-extrabold tracking-tighter tabular-nums leading-none">
                {displayTemp}
              </span>
              <span className="text-3xl sm:text-4xl font-light mt-1">°C</span>
            </div>
            
            {/* If forecast day, show min temp alongside */}
            {!isRealtime && (
              <p className="text-sm text-white/80 font-medium mt-1">
                Low: {Math.round(daily.temperature_2m_min[activeIndex])}°C • High: {Math.round(daily.temperature_2m_max[activeIndex])}°C
              </p>
            )}

            <p className="text-xl font-bold tracking-tight mt-2 flex items-center justify-center sm:justify-start gap-2">
              {condition.label}
            </p>
            <p className="text-xs text-white/70 mt-1 max-w-xs leading-relaxed">
              {condition.description}
            </p>
          </div>

          <div className="flex items-center justify-center min-h-[96px]">
            {renderBigIcon(condition.iconName)}
          </div>
        </div>

        {/* Left Column Footer */}
        <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/80 font-medium">
          <div className="flex items-center gap-1.5">
            <Clock size={13} />
            <span>
              {isRealtime 
                ? "As of " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : formatDate(dateStr) + " — " + getDayName(dateStr, "long")
              }
            </span>
          </div>

          {location.admin1 && (
            <span className="text-white/60 text-[10px] truncate max-w-[120px]">{location.admin1}</span>
          )}
        </div>
      </div>

      {/* Metrics Grid Column */}
      <div className="p-6 md:p-8 flex-1 bg-slate-950/80 flex flex-col justify-between" id="billboard-right">
        <div>
          <h4 className="text-xs uppercase font-semibold text-slate-500 tracking-widest mb-4">
            Atmospheric Metrics & Indicators
          </h4>

          <div className="grid grid-cols-2 gap-4">
            {/* Wind speed */}
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-3.5 hover:bg-white/10 transition-colors">
              <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                <Wind size={18} />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Wind Speed</p>
                <p className="text-sm font-semibold text-white mt-0.5 font-mono">{windSpeed} <span className="text-[10px] font-normal text-slate-400">km/h</span></p>
              </div>
            </div>

            {/* Wind direction */}
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-3.5 hover:bg-white/10 transition-colors">
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                <Compass size={18} />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Wind Dir.</p>
                <p className="text-sm font-semibold text-white mt-0.5 font-mono">{windDir}°</p>
              </div>
            </div>

            {/* Precipitation Prob */}
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-3.5 hover:bg-white/10 transition-colors">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                <CloudRain size={18} />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Precip. Prob.</p>
                <p className="text-sm font-semibold text-white mt-0.5 font-mono">
                  {precipProb !== null ? `${precipProb}%` : "—"}
                </p>
              </div>
            </div>

            {/* UV Index */}
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-3.5 hover:bg-white/10 transition-colors">
              <div className="p-2.5 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400">
                <Sun size={18} />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Max UV Index</p>
                <p className="text-sm font-semibold text-white mt-0.5 font-mono">
                  {uvIndex !== null ? uvIndex : "—"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Geographic Info section */}
        <div className="mt-6 pt-6 border-t border-white/5">
          <div className="flex flex-wrap gap-x-6 gap-y-3 justify-between items-center text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <Globe size={13} className="text-slate-500" />
              <span>Lat: <span className="text-slate-300 font-mono font-medium">{location.latitude.toFixed(4)}</span></span>
              <span className="text-slate-700">•</span>
              <span>Lon: <span className="text-slate-300 font-mono font-medium">{location.longitude.toFixed(4)}</span></span>
            </div>

            {location.elevation !== undefined && (
              <div className="flex items-center gap-1.5">
                <Eye size={13} className="text-slate-500" />
                <span>Elevation: <span className="text-slate-300 font-mono font-medium">{location.elevation}m</span></span>
              </div>
            )}
          </div>

          <div className="mt-3 text-[10px] text-slate-500 flex justify-between items-center bg-white/2 font-mono p-2 rounded-xl border border-white/5">
            <span>TZ: {location.timezone || "auto"}</span>
            {location.population && (
              <span>Pop: {location.population.toLocaleString()}</span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
