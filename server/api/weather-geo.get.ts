import type {WeatherAiGeo} from "../../app/api/interfaces/weatheraigeo.interface";

export default defineEventHandler(async (event) => {
    const config = useRuntimeConfig(event);
    const query = getQuery(event);
    const baseUrl = config.weatherAiBaseUrl;
    const token = config.weatherAiToken;

    if (!baseUrl || !token) {
        throw createError({
            statusCode: 500,
            statusMessage: 'Weather service is not configured.',
        });
    }

    return await $fetch<WeatherAiGeo>(`${baseUrl.replace(/\/$/, '')}/weather-geo`, {
        query: {
            lat: query.lat,
            lon: query.lon,
            days: query.days,
            ip: query.ip ?? 'auto',
        },
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });
});
