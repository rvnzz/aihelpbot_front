// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  modules: [
    '@nuxtjs/tailwindcss',
    'shadcn-nuxt',
    '@nuxtjs/color-mode',
    '@nuxt/image',
    '@nuxt/icon',
    '@pinia/nuxt'
  ],
  colorMode: {
    classSuffix: "",
  },
  shadcn: {
    prefix: '',
    componentDir: './components/ui'
  },
  runtimeConfig: {
    public: {
      BACKEND_URL: "http://localhost:8000",
    },
  },
  plugins: [
    '~/plugins/apiService.ts'
  ],
  typescript: {
    tsConfig: {
      include: ['./types/*.d.ts'],
    }
  },
  app: {
    pageTransition: {
      name: 'page',
      mode: 'out-in'
    },
    layoutTransition: { name: 'layout', mode: 'out-in' }
  },
  routeRules: {
    '/chat': { ssr: false },
    '/docs': { ssr: false },
  },
})
