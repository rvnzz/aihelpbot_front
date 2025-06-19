<template>
    <NuxtLink :to="to" class="flex items-center">
        <template v-if="!isThemeReady">
            <span class="animate-spin h-8 w-8 border-4 border-gray-300 border-t-transparent rounded-full"></span>
        </template>
        <template v-else>
            <img v-if="isDark" :src="logoLight" alt="AI Help Bot" class="h-14" />
            <img v-else :src="logoDark" alt="AI Help Bot" class="h-14" />
        </template>
    </NuxtLink>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useColorMode } from '@/composables/use-color-mode'

const props = defineProps({
    to: { type: String, default: '/chat' },
})

const { isDark, isThemeReady } = useColorMode()
const logoLight = '/img/logo_light.svg'
const logoDark = '/img/logo_dark.svg'
console.log(isDark.value)
</script>

<style scoped>
.animate-spin {
    animation: spin 1s linear infinite;
}
@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}
</style>