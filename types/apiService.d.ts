import { Api } from '@/api/generated/Api' // Импортируйте ваш сгенерированный тип Api

declare module '#app' {
    interface NuxtApp {
        $apiService: {
            v1: Api
        }
    }
}

declare module '@vue/runtime-core' {
    interface ComponentCustomProperties {
        $apiService: {
            v1: Api
        }
    }
}

export { }