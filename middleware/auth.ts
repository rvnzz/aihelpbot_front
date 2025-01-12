interface Auth {
    loggedIn: boolean
}
declare module '#app' {
    interface NuxtApp {
        $auth: Auth
    }
}
import { useAuthStore } from '@/stores/auth'

export default defineNuxtRouteMiddleware((to, from) => {
    const auth = useAuthStore()
    console.log(auth)

    // Проверяем, авторизован ли пользователь
    if (!auth?.loggedIn) {
        // Если нет - перенаправляем на страницу входа
        // Сохраняем URL, куда пользователь пытался попасть
        return navigateTo({
            path: '/login',
            query: {
                redirect: to.fullPath
            }
        })
    }
}) 