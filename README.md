# Weather Intelligence App

A weather intelligence app built using Google AI Studio App Build, using the public Open-Meteo API to show current weather, a 7-day forecast, and simple planning recommendations.

## Tech Stack
- React + TypeScript
- Vite
- Open-Meteo Geocoding API
- Open-Meteo Forecast API

## Features
- City search
- Current weather display
- 7-day forecast (cards/chart)
- Planning recommendations based on weather
- Graceful handling of invalid city / API errors

## Deployment Workflow
1. App generated in Google AI Studio App Build
2. Connected directly to GitHub using AI Studio's "Sync to GitHub" option (Settings menu)
3. Repository connected to Cloudflare Pages
4. Build command: `npm run build`
5. Build output directory: `dist`
6. Deployed and validated on Cloudflare Pages (`*.pages.dev`)

## APIs Used
- Geocoding: https://geocoding-api.open-meteo.com/v1/search
- Forecast: https://api.open-meteo.com/v1/forecast

## Local Development
```
npm install
npm run dev
npm run build
```
