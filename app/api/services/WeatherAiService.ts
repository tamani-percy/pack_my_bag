import type {WeatherAiGeo} from "@/api/interfaces/weatheraigeo.interface.ts";

export const getWeatherGeo = async (lat: string, lon: string, days: number, ip: string = "auto"): Promise<WeatherAiGeo> => {
    return await $fetch<WeatherAiGeo>('/api/weather-geo', {
        query: {lat, lon, days, ip},
    })
}
