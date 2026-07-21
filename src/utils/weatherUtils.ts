import { WeatherConditionInfo } from "../types";

export const getWeatherCondition = (code: number, isDay: number = 1): WeatherConditionInfo => {
  const isNight = isDay === 0;

  switch (code) {
    case 0:
      return {
        label: isNight ? "Clear Night" : "Clear Sky",
        iconName: isNight ? "Moon" : "Sun",
        bgGradient: isNight 
          ? "from-slate-900 via-indigo-950 to-zinc-900" 
          : "from-amber-400 via-orange-400 to-amber-600",
        accentColor: isNight ? "indigo" : "amber",
        description: isNight ? "A calm, starry clear night." : "Bright and sunny sky. Perfect for outdoor plans.",
      };
    case 1:
      return {
        label: "Mainly Clear",
        iconName: isNight ? "CloudMoon" : "CloudSun",
        bgGradient: isNight 
          ? "from-slate-950 via-slate-900 to-indigo-950" 
          : "from-sky-400 via-amber-100 to-sky-500",
        accentColor: "sky",
        description: "Mostly clear with occasional passing clouds.",
      };
    case 2:
      return {
        label: "Partly Cloudy",
        iconName: "Cloud",
        bgGradient: isNight 
          ? "from-slate-900 via-zinc-800 to-slate-950" 
          : "from-slate-400 via-sky-200 to-slate-500",
        accentColor: "sky",
        description: "Varying clouds and sunshine throughout the day.",
      };
    case 3:
      return {
        label: "Overcast",
        iconName: "Cloudy",
        bgGradient: "from-zinc-400 via-slate-300 to-zinc-500",
        accentColor: "gray",
        description: "Thick cloud cover blocking out the sun.",
      };
    case 45:
    case 48:
      return {
        label: "Foggy",
        iconName: "CloudFog",
        bgGradient: "from-zinc-500 via-slate-300 to-zinc-600",
        accentColor: "slate",
        description: "Dense fog or rime, visibility might be reduced.",
      };
    case 51:
    case 53:
    case 55:
      return {
        label: "Drizzle",
        iconName: "CloudDrizzle",
        bgGradient: "from-blue-400 via-slate-300 to-sky-600",
        accentColor: "indigo",
        description: "Fine, light rain. A lightweight jacket is advised.",
      };
    case 56:
    case 57:
      return {
        label: "Freezing Drizzle",
        iconName: "CloudSnow",
        bgGradient: "from-cyan-400 via-zinc-300 to-blue-500",
        accentColor: "cyan",
        description: "Icy drizzle. Walk and drive with extra caution.",
      };
    case 61:
    case 63:
    case 65:
      return {
        label: "Rainy",
        iconName: "CloudRain",
        bgGradient: "from-blue-500 via-slate-400 to-indigo-700",
        accentColor: "blue",
        description: "Persistent rain. Carrying an umbrella is highly recommended.",
      };
    case 66:
    case 67:
      return {
        label: "Freezing Rain",
        iconName: "CloudSnow",
        bgGradient: "from-teal-500 via-zinc-300 to-blue-600",
        accentColor: "teal",
        description: "Icy rainfall. Expect slippery pathways and chilly air.",
      };
    case 71:
    case 73:
    case 75:
      return {
        label: "Snowy",
        iconName: "Snowflake",
        bgGradient: "from-sky-300 via-slate-100 to-blue-400",
        accentColor: "sky",
        description: "Snow accumulation is expected. Keep yourself cozy and warm.",
      };
    case 77:
      return {
        label: "Snow Grains",
        iconName: "Snowflake",
        bgGradient: "from-sky-300 via-slate-100 to-blue-400",
        accentColor: "blue",
        description: "Tiny frozen particles falling. Winter gear recommended.",
      };
    case 80:
    case 81:
    case 82:
      return {
        label: "Rain Showers",
        iconName: "CloudRain",
        bgGradient: "from-blue-400 via-sky-200 to-indigo-600",
        accentColor: "blue",
        description: "Sudden heavy rain showers. Take cover or carry gear.",
      };
    case 85:
    case 86:
      return {
        label: "Snow Showers",
        iconName: "CloudSnow",
        bgGradient: "from-cyan-300 via-slate-100 to-blue-500",
        accentColor: "cyan",
        description: "Intermittent snow showers. Freezing temperatures ahead.",
      };
    case 95:
      return {
        label: "Thunderstorm",
        iconName: "CloudLightning",
        bgGradient: "from-zinc-700 via-indigo-900 to-slate-800",
        accentColor: "violet",
        description: "Stormy conditions with thunder and lightning. Stay indoors.",
      };
    case 96:
    case 99:
      return {
        label: "Severe Storm",
        iconName: "Zap",
        bgGradient: "from-slate-800 via-violet-950 to-zinc-900",
        accentColor: "purple",
        description: "Severe thunderstorm with potential hail. Secure loose items.",
      };
    default:
      return {
        label: "Unknown Weather",
        iconName: "Cloud",
        bgGradient: "from-slate-400 via-zinc-300 to-slate-500",
        accentColor: "gray",
        description: "Atmospheric indicators are shifting. Stay updated.",
      };
  }
};

export const getDayName = (dateStr: string, format: "short" | "long" = "long"): string => {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  
  // Keep timezone neutral to display the correct calendar day
  const options: Intl.DateTimeFormatOptions = { 
    weekday: format, 
    timeZone: "UTC" 
  };
  return date.toLocaleDateString("en-US", options);
};

export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  
  const options: Intl.DateTimeFormatOptions = { 
    month: "short", 
    day: "numeric",
    timeZone: "UTC"
  };
  return date.toLocaleDateString("en-US", options);
};

export interface IntelligentRecommendation {
  text: string;
  category: "clear" | "warning" | "rain" | "snow" | "extreme";
  details: {
    umbrella: boolean;
    jacket: boolean;
    outdoorPlans: string;
    drivingRisk: "Low" | "Medium" | "High";
    uvAlert: boolean;
  };
}

export const generateWeatherIntelligence = (
  temp: number,
  code: number,
  wind: number,
  uvIndex?: number,
  precipProbability?: number
): IntelligentRecommendation => {
  const condition = getWeatherCondition(code);
  const infoLabel = condition.label.toLowerCase();
  
  // Rain codes
  const isRain = code >= 51 && code <= 67 || code >= 80 && code <= 82 || infoLabel.includes("rain") || infoLabel.includes("drizzle") || infoLabel.includes("shower");
  // Snow codes
  const isSnow = code >= 71 && code <= 77 || code >= 85 && code <= 86 || infoLabel.includes("snow");
  // Storm codes
  const isStorm = code >= 95 || infoLabel.includes("storm") || infoLabel.includes("thunder");
  
  let text = "";
  let category: IntelligentRecommendation["category"] = "clear";
  let umbrella = false;
  let jacket = false;
  let outdoorPlans = "Excellent day for hiking, running, or dining outside.";
  let drivingRisk: IntelligentRecommendation["details"]["drivingRisk"] = "Low";
  let uvAlert = false;

  // Temperature adjustments
  if (temp < 10) {
    jacket = true;
  }

  // UV Alert
  if (uvIndex && uvIndex >= 6) {
    uvAlert = true;
  }

  if (isStorm) {
    text = "Severe storms and lightning expected. Avoid going outdoors, unplug sensitive electronics, and seek secure shelter.";
    category = "extreme";
    outdoorPlans = "Highly discouraged. Stay safe indoors.";
    drivingRisk = "High";
  } else if (isSnow) {
    text = `Freezing snowfall in progress (${temp}°C). Wrap up warm in multiple layers. Roads might be icy and treacherous.`;
    category = "snow";
    jacket = true;
    outdoorPlans = "Perfect for snow sports, but indoor cozy plans are safer.";
    drivingRisk = "High";
  } else if (isRain) {
    const isHeavy = code === 65 || code === 82;
    text = isHeavy 
      ? `Heavy rainstorm (${temp}°C). Carry a wind-resistant umbrella and be prepared for potential localized street flooding.`
      : `Light to moderate rainfall. Carrying an umbrella is recommended to stay comfortable during transit.`;
    category = "rain";
    umbrella = true;
    outdoorPlans = "Indoor events and cultural visits are highly recommended today.";
    drivingRisk = "Medium";
  } else if (temp >= 33) {
    text = `Intense heat alert (${temp}°C). Stay hydrated, wear light clothing, seek shaded areas, and avoid prolonged outdoor exposure.`;
    category = "warning";
    outdoorPlans = "Limit strenuous activities to early morning or late evening.";
    drivingRisk = "Low";
  } else if (wind >= 25) {
    text = "High winds detected. Secure lightweight outdoor decorations and beware of falling debris while walking outside.";
    category = "warning";
    outdoorPlans = "Good for kite flying, but high winds might interfere with outdoor ball sports.";
    drivingRisk = "Medium";
  } else {
    // Clear / cloudy moderate weather
    if (temp >= 20 && temp <= 28) {
      text = "Marvelous weather conditions. Clear skies and mild temperatures make it a fantastic day for any outdoor activities!";
      category = "clear";
    } else if (temp < 15) {
      text = `Cool and stable day (${temp}°C). A comfortable sweater or jacket is recommended if you are stepping out.`;
      category = "clear";
      jacket = true;
    } else {
      text = "Pleasant, stable atmospheric conditions. Perfect for commuting, running errands, or casual strolls.";
      category = "clear";
    }
  }

  return {
    text,
    category,
    details: {
      umbrella,
      jacket,
      outdoorPlans,
      drivingRisk,
      uvAlert,
    }
  };
};
