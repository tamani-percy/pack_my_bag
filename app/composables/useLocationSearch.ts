import {toast} from 'vue-sonner'
import type {OpenStreetMap} from "@/api/interfaces/openstreetmap.interface";

export async function searchLocation(query: string) {
    try {
        return await $fetch<OpenStreetMap[]>('/api/locations', {
            query: {q: query},
        });
    } catch (error) {
        toast.warning('Uh oh! Something went wrong. There was a problem with your request.')
        return [];
    }
}
