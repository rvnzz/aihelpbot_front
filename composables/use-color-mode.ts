import { useColorMode as useNuxtColorMode } from '#imports'
import { computed, ComputedRef } from 'vue'

export interface UseColorModeReturn {
    colorMode: {
        value: string
        preference: string
    }
    isDark: ComputedRef<boolean>
    toggleTheme: () => void
}

export function useColorMode(): UseColorModeReturn {
    const colorMode = useNuxtColorMode()
    
    const isDark = computed(() => colorMode.value === 'dark')
    
    const toggleTheme = () => {
        if (!document.startViewTransition) {
            colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
            return
        }

        document.startViewTransition(() => {
            colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
        })
    }

    return {
        colorMode,
        isDark,
        toggleTheme
    }
} 