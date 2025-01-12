import { defineStore } from 'pinia'

interface AuthState {
    token: string | null
    isAuthenticated: boolean
}

export const useAuthStore = defineStore('auth', {
    state: (): AuthState => ({
        token: null,
        isAuthenticated: false
    }),

    actions: {
        setToken(token: string) {
            this.token = token
            this.isAuthenticated = true
            if (typeof window !== 'undefined') {
                localStorage.setItem('auth_token', token)
            }
        },

        logout() {
            this.token = null
            this.isAuthenticated = false
            if (typeof window !== 'undefined') {
                localStorage.removeItem('auth_token')
            }
        },

        initializeAuth() {
            if (typeof window !== 'undefined') {
                const token = localStorage.getItem('auth_token')
                if (token) {
                    this.token = token
                    this.isAuthenticated = true
                }
            }
        }
    }
}) 