# Weather App

A simple, fast weather app built with **TypeScript**, **Vite**, and **vanilla CSS**, powered by the [Open-Meteo](https://open-meteo.com/) API (no API key required for non-commercial use).

## Features

- **City Search & Geolocation** — Search any city worldwide or use your browser's current location.
- **Quick-Pick Home Page** — Jump straight into forecasts for popular cities (`London`, `New York`, `Tokyo`, `Mumbai`, `Paris`, `Sydney`) from the home screen.
- **Current Weather** — Displays temperature, weather condition icon/summary, feels-like temperature, humidity, and wind speed.
- **5-Day Forecast** — Shows daily weather icons, rain probability, and a shared-scale temperature range bar.
- **Dynamic Sky Themes** — Automatically adapts background gradients and contrast for `clear`, `cloud`, `rain`, and `night` conditions.
- **Unit Toggle & Persistence** — Switch between `°C` (`km/h`) and `°F` (`mph`), with your preferred unit and last-viewed location saved in `localStorage`.
- **Skeleton Loader** — Shimmering placeholder cards match the forecast layout while data is loading.

## Tech Stack

- **Language:** TypeScript (strict mode)
- **Bundler:** Vite
- **Styling:** Vanilla CSS (glassmorphic cards, CSS custom properties, `prefers-reduced-motion` support)
- **Data:** [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) & [Weather Forecast API](https://open-meteo.com/en/docs)

## Prerequisites

- **Node.js** 18 or newer
- **pnpm**

## Getting Started

1. **Install dependencies**

   ```sh
   pnpm install
   ```

2. **Start the development server**

   ```sh
   pnpm dev
   ```

3. **Type-check and build for production**

   ```sh
   pnpm build
   ```

4. **Preview the production build locally**

   ```sh
   pnpm preview
   ```

## Project Structure

```text
weather-app/
├── index.html            # App markup, home screen, skeleton loader, and result layout
├── src/
│   ├── api.ts            # Open-Meteo geocoding and forecast API client
│   ├── main.ts           # State management, DOM rendering, and event handlers
│   └── style.css         # Dynamic sky themes, glassmorphic cards, and skeleton styles
├── package.json          # Scripts and devDependencies
├── pnpm-workspace.yaml   # pnpm build script allowance (esbuild)
└── tsconfig.json         # TypeScript configuration
```
