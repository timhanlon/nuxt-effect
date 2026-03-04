// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-05-15',
  devtools: { enabled: true },
  modules: ['@nuxt/ui'],
  css: ['~/assets/css/main.css'],
  nitro: {
    externals: {
      inline: [],
      external: ['better-sqlite3'],
    },
  },
  vite: {
    optimizeDeps: {
      include: ['effect'],
    },
  },
})
