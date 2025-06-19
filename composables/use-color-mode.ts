import { useColorMode as useNuxtColorMode } from '#imports'
import { computed, ComputedRef, ref, watch } from 'vue'

export interface UseColorModeReturn {
    colorMode: {
        value: string
        preference: string
    }
    isDark: ComputedRef<boolean>
    toggleTheme: () => void
    isThemeReady: ComputedRef<boolean>
}

export function useColorMode(): UseColorModeReturn {
    const colorMode = useNuxtColorMode()
    
    const isDark = computed(() => colorMode.value === 'dark')
    const isThemeReady = computed(() => !!colorMode.value)
    
    const toggleTheme = () => {
        if (!document.startViewTransition) {
            colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
            return
        }

        document.startViewTransition(() => {
            colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
        })

        console.log(colorMode.value)
    }

    return {
        colorMode,
        isDark,
        toggleTheme,
        isThemeReady
    }
} 