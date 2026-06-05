# Pack My Bag

Pack My Bag is a Nuxt app that helps a user plan what to pack for a trip.

The user selects a destination, enters the number of travel days, and submits the form. The app then:

- searches locations with OpenStreetMap / Nominatim
- fetches weather data for the selected destination
- shows a trip snapshot with current temperature, wind speed, and wind direction
- renders a daily forecast carousel
- generates a categorized packing list from the forecast using temperature, rain, sun/UV, wind, trip-length, and essentials checks

## Requirements

- Node.js `^20.19.0` or `>=22.12.0`
- pnpm
- Weather API credentials

Create a `.env` file in the project root with server-only Nuxt runtime config values:

```sh
NUXT_WEATHER_AI_BASE_URL=your_weather_api_base_url
NUXT_WEATHER_AI_TOKEN=your_weather_api_token
```

## Install

```sh
pnpm install
```

## Run Locally

```sh
pnpm dev
```

Nuxt will print the local URL, usually:

```sh
http://localhost:3000
```

## Build

Create a production build:

```sh
pnpm build
```

## Preview Production Build

```sh
pnpm preview
```
