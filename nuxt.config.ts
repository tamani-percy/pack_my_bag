// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";
import {fileURLToPath} from "node:url";

const appDir = fileURLToPath(new URL("./app", import.meta.url));

export default defineNuxtConfig({
    compatibilityDate: '2025-07-15',
    devtools: {enabled: true},
    css: ['./app/assets/css/main.css'],
    alias: {
        '@': appDir,
        '~': appDir,
    },
    runtimeConfig: {
        weatherAiBaseUrl: process.env.NUXT_WEATHER_AI_BASE_URL || process.env.WEATHER_AI_BASE_URL || '',
        weatherAiToken: process.env.NUXT_WEATHER_AI_TOKEN || process.env.WEATHER_AI_TOKEN || '',
    },
    vite: {
        plugins: [tailwindcss()],
        optimizeDeps: {
            include: [
                '@lucide/vue',
                '@number-flow/vue',
                '@vee-validate/zod',
                '@vueuse/core',
                'class-variance-authority',
                'clsx',
                'embla-carousel-autoplay',
                'embla-carousel-vue',
                'reka-ui',
                'tailwind-merge',
                'vaul-vue',
                'vee-validate',
                'vue-sonner',
                'zod',
            ]
        }
    },
    modules: [
        '@nuxt/fonts',
        '@nuxt/hints',
        '@nuxt/icon',
        '@nuxt/image',
        '@formkit/nuxt',
        'shadcn-nuxt',
    ]
})
