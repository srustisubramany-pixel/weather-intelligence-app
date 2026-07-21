import { useEffect, useRef, useState } from "react";
import { DailyForecast } from "../types";
import { getDayName, formatDate, getWeatherCondition } from "../utils/weatherUtils";
import { Sun, Cloud, CloudRain, Snowflake, Zap, Moon } from "lucide-react";

interface WeatherChartProps {
  daily: DailyForecast;
  activeDayIndex: number;
  setActiveDayIndex: (index: number) => void;
}

export default function WeatherChart({ daily, activeDayIndex, setActiveDayIndex }: WeatherChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 500, height: 220 });
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width } = entries[0].contentRect;
      // Keep height relative to width, but restrict between 180 and 240
      const calculatedHeight = Math.max(160, Math.min(220, width * 0.35));
      setDimensions({ width, height: calculatedHeight });
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  const dataCount = daily.time.length;
  if (dataCount === 0) return null;

  const maxTemps = daily.temperature_2m_max;
  const minTemps = daily.temperature_2m_min;

  const absoluteMax = Math.max(...maxTemps);
  const absoluteMin = Math.min(...minTemps);
  const tempRange = absoluteMax - absoluteMin || 1;

  // Add standard padding
  const paddingLeft = 32;
  const paddingRight = 32;
  const paddingTop = 40;
  const paddingBottom = 40;

  const chartWidth = dimensions.width - paddingLeft - paddingRight;
  const chartHeight = dimensions.height - paddingTop - paddingBottom;

  const getCoordinates = (index: number, isMax: boolean) => {
    const x = paddingLeft + (index / (dataCount - 1)) * chartWidth;
    const temp = isMax ? maxTemps[index] : minTemps[index];
    // Invert Y coordinate because SVG 0,0 is top-left
    const y = paddingTop + chartHeight - ((temp - absoluteMin) / tempRange) * chartHeight;
    return { x, y };
  };

  // Generate cubic bezier or polyline string
  const generatePath = (isMax: boolean) => {
    let path = "";
    for (let i = 0; i < dataCount; i++) {
      const { x, y } = getCoordinates(i, isMax);
      if (i === 0) {
        path += `M ${x} ${y}`;
      } else {
        const prev = getCoordinates(i - 1, isMax);
        // Create smooth cubic control points
        const cpX1 = prev.x + (x - prev.x) / 3;
        const cpY1 = prev.y;
        const cpX2 = prev.x + (2 * (x - prev.x)) / 3;
        const cpY2 = y;
        path += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${x} ${y}`;
      }
    }
    return path;
  };

  const generateAreaPath = (isMax: boolean) => {
    const linePath = generatePath(isMax);
    const firstX = getCoordinates(0, isMax).x;
    const lastX = getCoordinates(dataCount - 1, isMax).x;
    const bottomY = dimensions.height - paddingBottom + 10;
    return `${linePath} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
  };

  const maxLinePath = generatePath(true);
  const minLinePath = generatePath(false);
  const maxAreaPath = generateAreaPath(true);
  const minAreaPath = generateAreaPath(false);

  // Helper to render weather icon
  const renderWeatherIconMini = (code: number) => {
    const cond = getWeatherCondition(code);
    const size = 16;
    switch (cond.iconName) {
      case "Sun":
        return <Sun size={size} className="text-amber-500 animate-spin-slow" />;
      case "Moon":
        return <Moon size={size} className="text-indigo-400" />;
      case "CloudSun":
      case "CloudMoon":
        return <Cloud size={size} className="text-sky-400" />;
      case "Cloud":
      case "Cloudy":
        return <Cloud size={size} className="text-gray-400" />;
      case "CloudRain":
      case "CloudDrizzle":
        return <CloudRain size={size} className="text-blue-400" />;
      case "Snowflake":
      case "CloudSnow":
        return <Snowflake size={size} className="text-cyan-300" />;
      case "CloudLightning":
      case "Zap":
        return <Zap size={size} className="text-yellow-400" />;
      default:
        return <Cloud size={size} className="text-gray-400" />;
    }
  };

  return (
    <div className="bg-slate-900/40 backdrop-blur-md rounded-2xl border border-white/10 p-5 md:p-6 shadow-xl" id="weather-trend-card">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-semibold text-white tracking-tight" id="trend-heading">7-Day Atmospheric Trends</h3>
          <p className="text-xs text-slate-400">Interactive forecast modeling of high & low temperatures</p>
        </div>
        
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]"></span>
            <span className="text-slate-300">Daily Max</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.5)]"></span>
            <span className="text-slate-300">Daily Min</span>
          </div>
        </div>
      </div>

      <div ref={containerRef} className="relative w-full overflow-visible select-none h-[220px]">
        <svg 
          width="100%" 
          height={dimensions.height} 
          viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
          className="overflow-visible"
        >
          {/* Gradients */}
          <defs>
            <linearGradient id="maxAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(251, 191, 36)" stopOpacity="0.25" />
              <stop offset="100%" stopColor="rgb(251, 191, 36)" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="minAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(34, 211, 238)" stopOpacity="0.15" />
              <stop offset="100%" stopColor="rgb(34, 211, 238)" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line 
            x1={paddingLeft} 
            y1={paddingTop} 
            x2={dimensions.width - paddingRight} 
            y2={paddingTop} 
            stroke="rgba(255, 255, 255, 0.05)" 
            strokeDasharray="4 4"
          />
          <line 
            x1={paddingLeft} 
            y1={paddingTop + chartHeight / 2} 
            x2={dimensions.width - paddingRight} 
            y2={paddingTop + chartHeight / 2} 
            stroke="rgba(255, 255, 255, 0.05)" 
            strokeDasharray="4 4"
          />
          <line 
            x1={paddingLeft} 
            y1={dimensions.height - paddingBottom} 
            x2={dimensions.width - paddingRight} 
            y2={dimensions.height - paddingBottom} 
            stroke="rgba(255, 255, 255, 0.08)" 
          />

          {/* Shaded Areas */}
          <path d={maxAreaPath} fill="url(#maxAreaGrad)" />
          <path d={minAreaPath} fill="url(#minAreaGrad)" />

          {/* Trend Lines */}
          <path 
            d={maxLinePath} 
            fill="none" 
            stroke="#fbbf24" 
            strokeWidth="3" 
            strokeLinecap="round"
            className="drop-shadow-[0_2px_8px_rgba(251,191,36,0.4)]"
          />
          <path 
            d={minLinePath} 
            fill="none" 
            stroke="#22d3ee" 
            strokeWidth="3" 
            strokeLinecap="round"
            className="drop-shadow-[0_2px_8px_rgba(34,211,238,0.3)]"
          />

          {/* Render points and interactive hover target areas */}
          {daily.time.map((dateStr, idx) => {
            const maxCoords = getCoordinates(idx, true);
            const minCoords = getCoordinates(idx, false);
            const isActive = activeDayIndex === idx;
            const isHovered = hoveredIndex === idx;

            return (
              <g key={dateStr} className="cursor-pointer">
                {/* Vertical guidelines */}
                <line
                  x1={maxCoords.x}
                  y1={paddingTop - 10}
                  x2={maxCoords.x}
                  y2={dimensions.height - paddingBottom + 15}
                  stroke={isActive ? "rgba(255,255,255,0.25)" : isHovered ? "rgba(255,255,255,0.12)" : "transparent"}
                  strokeWidth={isActive ? "1.5" : "1"}
                  strokeDasharray={isActive ? "none" : "3 3"}
                />

                {/* Min Temp Node */}
                <circle
                  cx={minCoords.x}
                  cy={minCoords.y}
                  r={isActive ? "6" : isHovered ? "5" : "3.5"}
                  fill="#0f172a"
                  stroke="#22d3ee"
                  strokeWidth={isActive ? "3" : "2"}
                  className="transition-all duration-150"
                />

                {/* Max Temp Node */}
                <circle
                  cx={maxCoords.x}
                  cy={maxCoords.y}
                  r={isActive ? "6" : isHovered ? "5" : "3.5"}
                  fill="#0f172a"
                  stroke="#fbbf24"
                  strokeWidth={isActive ? "3" : "2"}
                  className="transition-all duration-150"
                />

                {/* Hotspot transparent overlay for easy hovering & clicking */}
                <rect
                  x={maxCoords.x - chartWidth / (dataCount - 1) / 2}
                  y={paddingTop - 20}
                  width={chartWidth / (dataCount - 1)}
                  height={chartHeight + 60}
                  fill="transparent"
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onClick={() => setActiveDayIndex(idx)}
                />
              </g>
            );
          })}
        </svg>

        {/* Dynamic labels floating underneath the svg chart */}
        <div className="absolute left-0 right-0 bottom-0 flex justify-between px-8" style={{ transform: "translateY(5px)" }}>
          {daily.time.map((dateStr, idx) => {
            const isToday = idx === 0;
            const isActive = idx === activeDayIndex;
            return (
              <button
                key={dateStr}
                onClick={() => setActiveDayIndex(idx)}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                className={`flex flex-col items-center gap-1 focus:outline-none transition-all duration-200 ${
                  isActive 
                    ? "scale-105 text-white font-medium" 
                    : "text-slate-400 hover:text-slate-200"
                }`}
                style={{ width: `${100 / dataCount}%` }}
              >
                <span className="text-[10px] tracking-wider uppercase font-semibold">
                  {isToday ? "Today" : getDayName(dateStr, "short")}
                </span>
                <div className="p-0.5 rounded-md bg-slate-950/40 border border-white/5">
                  {renderWeatherIconMini(daily.weathercode[idx])}
                </div>
                <span className="text-xs font-mono font-bold mt-0.5">
                  {Math.round(maxTemps[idx])}°<span className="text-[10px] text-slate-500 font-normal">/{Math.round(minTemps[idx])}°</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
