// Наш сгенерированный файл от swagger-typescript-api 
import { Api } from '@/api/generated/Api'
import type { AxiosInstance } from 'axios'
import { useAuthStore } from '@/stores/auth'

export default defineNuxtPlugin((nuxt) => {
  const { $config } = nuxt

  // Добавляем interceptors 
  const setupDefaultInterceptors = (instance: AxiosInstance, api: Api) => {
    // Добавляем перехватчик запросов
    instance.interceptors.request.use((config) => {
      const authStore = useAuthStore()
      if (authStore.isAuthenticated && authStore.token) {
        config.headers.Authorization = `Bearer ${authStore.token}`
      }
      return config
    })

    instance.interceptors.response.use(
      function (data) {
        return Promise.resolve(data)
      },
      async function (error) {
        const authStore = useAuthStore()

        // Проверяем, является ли ошибка 401 и что это не whoami запрос
        if (error.response?.status === 401 && !error.config.url.includes('/whoami')) {
          try {
            await api.whoamiApiV1WhoamiGet()
          } catch (whoamiError: any) {
            if (whoamiError.status === 401) {
              authStore.logout()
            }
          }
        }

        return Promise.reject(error.response)
      },
    )

    return instance
  }

  const generateV1 = () => {
    const api = new Api({ baseURL: $config.public.BACKEND_URL, timeout: 60000 })
    setupDefaultInterceptors(api.instance, api)
    return api
  }

  return {
    provide: {
      apiService: {
        v1: generateV1(),
      },
    },
  }
})