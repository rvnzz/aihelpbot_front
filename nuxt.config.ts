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
  icon: {
    serverBundle: {
      collections: ['svg-spinners', 'ph', ] // <!--- this
    }
  },
  colorMode: {
    classSuffix: "",
    preference: 'dark',
  },
  shadcn: {
    prefix: '',
    componentDir: './components/ui'
  },
  runtimeConfig: {
    public: {
      BACKEND_URL: "https://aihelpbot.ru",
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
    layoutTransition: { name: 'layout', mode: 'out-in' },
    head: {
      link: [
        {
          rel: 'preload',
          as: 'fetch',
          href: '/_nuxt/builds/meta/dev.json',
          crossorigin: 'anonymous'
        }
      ]
    }
  },
  routeRules: {
    '/chat': { ssr: false },
    '/docs': { ssr: false },
  },
  nitro: {
    routeRules: {
      '/**/*.css': {
        headers: {
          'Content-Type': 'text/css'
        }
      }
    }
  }
})
