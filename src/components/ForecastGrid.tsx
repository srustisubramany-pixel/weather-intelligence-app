import { motion } from "motion/react";
import { DailyForecast } from "../types";
import { getDayName, formatDate, getWeatherCondition } from "../utils/weatherUtils";
import { Sun, Cloud, CloudRain, Snowflake, Zap, Moon, ChevronRight } from "lucide-react";

interface ForecastGridProps {
  daily: DailyForecast;
  activeIndex: number;
  setActiveIndex: (index: number) => void;
}

export default function ForecastGrid({ daily, activeIndex, setActiveIndex }: ForecastGridProps) {
  const getMiniIcon = (code: number) => {
    const cond = getWeatherCondition(code);
    const size = 22;
    switch (cond.iconName) {
      case "Sun":
        return <Sun size={size} className="text-amber-500 animate-spin-slow" />;
      case "Moon":
        return <Moon size={size} className="text-indigo-300" />;
      case "CloudSun":
      case "CloudMoon":
        return <Cloud size={size} className="text-sky-300" />;
      case "Cloud":
      case "Cloudy":
        return <Cloud size={size} className="text-slate-400" />;
      case "CloudRain":
      case "CloudDrizzle":
        return <CloudRain size={size} className="text-blue-400" />;
      case "Snowflake":
      case "CloudSnow":
        return <Snowflake size={size} className="text-cyan-300 animate-pulse" />;
      case "CloudLightning":
      case "Zap":
        return <Zap size={size} className="text-yellow-400" />;
      default:
        return <Cloud size={size} className="text-slate-400" />;
    }
  };

  const maxTemps = daily.temperature_2m_max;
  const minTemps = daily.temperature_2m_min;
  const globalMax = Math.max(...maxTemps);
  const globalMin = Math.min(...minTemps);
  const totalSpan = globalMax - globalMin || 1;

  return (
    <div className="space-y-3" id="forecast-track">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-sm uppercase font-bold text-slate-500 tracking-wider">
          7-Day Detailed Forecast
        </h3>
        <span className="text-[10px] text-slate-400 font-medium bg-white/5 border border-white/5 px-2.5 py-1 rounded-full">
          Select any day to inspect details
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 max-h-[460px] overflow-y-auto pr-1" id="forecast-cards-container">
        {daily.time.map((dateStr, idx) => {
          const isToday = idx === 0;
          const isActive = idx === activeIndex;
          const weatherCode = daily.weathercode[idx];
          const condition = getWeatherCondition(weatherCode);

          // Calculate temperature bar positions
          const maxVal = maxTemps[idx];
          const minVal = minTemps[idx];
          const leftPct = ((minVal - globalMin) / totalSpan) * 100;
          const rightPct = ((maxVal - globalMin) / totalSpan) * 100;
          const barWidthPct = rightPct - leftPct;

          const precipProb = daily.precipitation_probability_max 
            ? daily.precipitation_probability_max[idx] 
            : null;

          return (
            <motion.button
              key={dateStr}
              whileHover={{ scale: 1.01, x: 2 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => setActiveIndex(idx)}
              className={`w-full p-3.5 rounded-2xl flex items-center justify-between gap-4 transition-all duration-300 border text-left ${
                isActive
                  ? "bg-white/10 border-white/20 shadow-lg shadow-black/10 text-white"
                  : "bg-slate-900/40 border-white/5 text-slate-300 hover:bg-slate-900/60 hover:border-white/10"
              }`}
            >
              {/* Left Column: Date & Condition */}
              <div className="flex items-center gap-3.5 min-w-[130px] max-w-[160px]">
                <div className={`p-2.5 rounded-xl border transition-all ${
                  isActive 
                    ? "bg-white/10 border-white/20" 
                    : "bg-slate-950/60 border-white/5"
                }`}>
                  {getMiniIcon(weatherCode)}
                </div>

                <div className="truncate">
                  <p className="text-sm font-bold truncate">
                    {isToday ? "Today" : getDayName(dateStr, "long")}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5 truncate">
                    {formatDate(dateStr)} • {condition.label}
                  </p>
                </div>
              </div>

              {/* Middle Column: Visual Temperature Range Bar (Hidden on ultra-small mobile) */}
              <div className="hidden sm:flex flex-1 items-center gap-3 max-w-[200px]">
                <span className="text-[11px] font-mono text-slate-400 min-w-[20px] text-right">
                  {Math.round(minVal)}°
                </span>
                
                <div className="relative flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="absolute h-full rounded-full bg-gradient-to-r from-cyan-400 to-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]"
                    style={{
                      left: `${leftPct}%`,
                      width: `${Math.max(8, barWidthPct)}%`
                    }}
                  ></div>
                </div>

                <span className="text-[11px] font-mono text-white font-semibold min-w-[20px]">
                  {Math.round(maxVal)}°
                </span>
              </div>

              {/* Right Column: Rain Probability, Temperature text & Chevron */}
              <div className="flex items-center gap-3">
                {precipProb !== null && precipProb > 0 ? (
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                    precipProb >= 50
                      ? "bg-blue-500/20 text-blue-300 border border-blue-500/20"
                      : "bg-slate-800 text-slate-400 border border-white/5"
                  }`}>
                    {precipProb}% Rain
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-slate-500 bg-transparent px-2 py-0.5">
                    0% Rain
                  </span>
                )}

                <div className="text-right sm:hidden">
                  <span className="text-sm font-mono font-bold text-white">
                    {Math.round(maxVal)}°
                  </span>
                  <span className="text-xs font-mono text-slate-400 block">
                    {Math.round(minVal)}°
                  </span>
                </div>

                <ChevronRight 
                  size={15} 
                  className={`transition-transform duration-300 ${
                    isActive ? "text-white translate-x-0.5" : "text-slate-500"
                  }`} 
                />
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
