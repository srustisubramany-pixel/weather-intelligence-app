import { motion } from "motion/react";
import { 
  Sparkles, ShieldAlert, Umbrella, CloudRain, 
  Car, Compass, Shirt, Glasses, Activity, Flame
} from "lucide-react";
import { CurrentWeather, DailyForecast } from "../types";
import { generateWeatherIntelligence } from "../utils/weatherUtils";

interface InsightsCardProps {
  current: CurrentWeather;
  daily: DailyForecast;
  activeIndex: number;
}

export default function InsightsCard({ current, daily, activeIndex }: InsightsCardProps) {
  const isRealtime = activeIndex === 0;

  const temp = isRealtime 
    ? current.temperature 
    : daily.temperature_2m_max[activeIndex];

  const code = isRealtime 
    ? current.weathercode 
    : daily.weathercode[activeIndex];

  const wind = isRealtime 
    ? current.windspeed 
    : (daily.wind_speed_10m_max ? daily.wind_speed_10m_max[activeIndex] : current.windspeed);

  const uvIndex = daily.uv_index_max ? daily.uv_index_max[activeIndex] : undefined;
  const precipProb = daily.precipitation_probability_max ? daily.precipitation_probability_max[activeIndex] : undefined;

  const intel = generateWeatherIntelligence(temp, code, wind, uvIndex, precipProb);

  // Background and style mappings based on alert category
  const styleMap = {
    clear: {
      bg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-300",
      iconColor: "text-emerald-400",
      badgeBg: "bg-emerald-500/15 text-emerald-300 border-emerald-500/20",
      accent: "emerald"
    },
    warning: {
      bg: "bg-amber-500/10 border-amber-500/20 text-amber-300",
      iconColor: "text-amber-400",
      badgeBg: "bg-amber-500/15 text-amber-300 border-amber-500/20",
      accent: "amber"
    },
    rain: {
      bg: "bg-blue-500/10 border-blue-500/20 text-blue-300",
      iconColor: "text-blue-400",
      badgeBg: "bg-blue-500/15 text-blue-300 border-blue-500/20",
      accent: "blue"
    },
    snow: {
      bg: "bg-cyan-500/10 border-cyan-500/20 text-cyan-300",
      iconColor: "text-cyan-400",
      badgeBg: "bg-cyan-500/15 text-cyan-300 border-cyan-500/20",
      accent: "cyan"
    },
    extreme: {
      bg: "bg-rose-500/10 border-rose-500/20 text-rose-300",
      iconColor: "text-rose-400",
      badgeBg: "bg-rose-500/15 text-rose-300 border-rose-500/20",
      accent: "rose"
    }
  };

  const currentStyle = styleMap[intel.category];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="bg-slate-900/40 backdrop-blur-md rounded-3xl border border-white/10 p-6 shadow-2xl space-y-6"
      id="weather-insights-board"
    >
      {/* Title */}
      <div className="flex items-center gap-2">
        <div className="p-2 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400">
          <Sparkles size={18} />
        </div>
        <div>
          <h3 className="text-base font-semibold text-white tracking-tight" id="insights-heading">Weather Intelligence & Insights</h3>
          <p className="text-xs text-slate-400">Automated lifestyle guidance and micro-climatic assessment</p>
        </div>
      </div>

      {/* Main recommendation banner */}
      <div className={`p-4 rounded-2xl border ${currentStyle.bg} flex items-start gap-3.5 transition-colors duration-500`}>
        <div className={`p-2.5 rounded-xl bg-black/20 ${currentStyle.iconColor}`}>
          {intel.category === "clear" ? (
            <Activity size={20} />
          ) : intel.category === "rain" ? (
            <Umbrella size={20} />
          ) : (
            <ShieldAlert size={20} />
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-extrabold tracking-widest text-white">Advisory</span>
            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${currentStyle.badgeBg}`}>
              {intel.category} Conditions
            </span>
          </div>
          <p className="text-sm font-medium leading-relaxed mt-1.5 text-white">
            {intel.text}
          </p>
        </div>
      </div>

      {/* Detail modules */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        
        {/* Apparel Adviser */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col justify-between">
          <div className="flex items-center gap-2.5 text-slate-300">
            <Shirt size={16} className="text-violet-400" />
            <span className="text-xs font-semibold uppercase tracking-wider">Suggested Apparel</span>
          </div>
          <p className="text-sm text-white font-medium mt-3">
            {intel.details.jacket ? "Warm insulated layers & coat" : "Comfortable t-shirt / light layer"}
          </p>
          <p className="text-xs text-slate-400 mt-1.5">
            {intel.details.umbrella ? "Waterproof outer shells & umbrella" : "No rain gear necessary"}
          </p>
        </div>

        {/* Activity & Outdoor Plans */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col justify-between">
          <div className="flex items-center gap-2.5 text-slate-300">
            <Glasses size={16} className="text-amber-400" />
            <span className="text-xs font-semibold uppercase tracking-wider">Lifestyle & Sports</span>
          </div>
          <p className="text-sm text-white font-medium mt-3">
            {intel.details.outdoorPlans}
          </p>
          <p className="text-xs text-slate-400 mt-1.5">
            {intel.details.uvAlert ? "Carry sun protection & glasses" : "UV indices are in the safe range"}
          </p>
        </div>

        {/* Driving & Commute Index */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col justify-between sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2.5 text-slate-300">
            <Car size={16} className="text-cyan-400" />
            <span className="text-xs font-semibold uppercase tracking-wider">Transit Advisory</span>
          </div>
          
          <div className="flex items-center gap-3 mt-3">
            <span className={`text-xs font-bold uppercase px-2.5 py-1 rounded-lg ${
              intel.details.drivingRisk === "High"
                ? "bg-rose-500/20 text-rose-300 border border-rose-500/20"
                : intel.details.drivingRisk === "Medium"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/20"
                : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/20"
            }`}>
              {intel.details.drivingRisk} Risk
            </span>
            <span className="text-xs font-semibold text-white">Transit Hazards</span>
          </div>

          <p className="text-xs text-slate-400 mt-1.5">
            {intel.details.drivingRisk === "High" 
              ? "Slippery roads or extremely low visibility. Postpone driving if possible."
              : intel.details.drivingRisk === "Medium"
              ? "Wet pathways. Exercise normal caution on highways."
              : "Clear dry asphalt. Ideal conditions for general travel."
            }
          </p>
        </div>
      </div>
    </motion.div>
  );
}
