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
    // Проверяем, выполняется ли код на клиенте
    if (process.client) {
        const auth = useAuthStore()
        auth.initializeAuth()

        console.log(auth.isAuthenticated)
        if (!auth?.isAuthenticated) {
            return navigateTo({
                path: '/login',
                query: {
                    redirect: to.fullPath
                }
            })
        }
    }
}) 