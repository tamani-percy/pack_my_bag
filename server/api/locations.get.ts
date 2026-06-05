import type {OpenStreetMap} from "../../app/api/interfaces/openstreetmap.interface";

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const search = typeof query.q === 'string' ? query.q.trim() : '';

    if (!search) {
        return [];
    }

    return await $fetch<OpenStreetMap[]>('https://nominatim.openstreetmap.org/search', {
        query: {
            q: search,
            format: 'json',
            addressdetails: 1,
            limit: 5,
        },
        headers: {
            'Accept-Language': 'en',
            'User-Agent': 'Pack My Bag Nuxt app',
        },
    });
});
