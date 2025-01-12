<template>
    <Header></Header>
    <div class="container transition-colors duration-500">
        <NuxtPage />
    </div>
    <button @click="toggleTheme"
        class="fixed bottom-4 right-4 p-2 rounded-full bg-gray-200 dark:bg-gray-800 transition-all duration-500 hover:rotate-[359deg] hover:scale-110">
        <Icon v-if="!isDark" name="ph:sun-bold" class="icon w-6 h-6" />
        <Icon v-else name="ph:moon-bold" class="icon w-6 h-6" />
    </button>
    <Toaster />
</template>

<style scoped>
.icon {
    display: block;
    margin: 0;
    padding: 0;
    line-height: 0;
    transition: all 0.5s;
}

.page-enter-active,
.page-leave-active {
    transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.page-enter-from {
    opacity: 0;
    transform: translateY(20px);
    filter: blur(0.5rem);
}

.page-leave-to {
    opacity: 0;
    transform: translateY(-20px);
    filter: blur(0.5rem);
}
</style>

<script setup>
import { useAuthStore } from '@/stores/auth'

const colorMode = useColorMode()
const isDark = ref(false)

const auth = useAuthStore()
auth.initializeAuth()

onMounted(() => {
    isDark.value = colorMode.value === 'dark'
})

const toggleTheme = () => {
    colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
    isDark.value = !isDark.value
}
</script>
