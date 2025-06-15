<template>
    <div class="h-screen flex flex-col">
        <header class="border-b bg-background">
            <div class="container mx-auto px-4 h-16 flex items-center justify-between">
                <div class="flex items-center gap-4">
                    <!-- Мобильное меню -->
                    <Sheet v-model:open="isOpen" v-if="auth.isAuthenticated">
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" class="lg:hidden">
                                <Icon name="ph:list-bold" class="w-5 h-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left" class="w-[300px] sm:w-[400px]">
                            <SheetHeader>
                                <SheetTitle>Меню</SheetTitle>
                            </SheetHeader>
                            <div class="flex flex-col gap-4 mt-4">
                                <NuxtLink v-for="item in navigation" :key="item.name" :to="item.href"
                                    class="flex items-center gap-2 hover:text-primary transition-colors"
                                    @click="isOpen = false">
                                    <Icon :name="item.name === 'Чат' ? 'ph:chat-circle-bold' :
                                        item.name === 'Документы' ? 'ph:file-text-bold' :
                                            'ph:users-bold'" class="w-5 h-5" />
                                    <span>{{ item.name }}</span>
                                </NuxtLink>
                            </div>
                        </SheetContent>
                    </Sheet>

                    <!-- Логотип -->
                    <NuxtLink :to="auth.isAuthenticated ? '/chat' : '/'" class="flex items-center">
                        <img v-if="isDark" src="/img/logo_light.svg" alt="AI Help Bot" class="h-10" />
                        <img v-else src="/img/logo_dark.svg" alt="AI Help Bot" class="h-10" />
                    </NuxtLink>

                    <!-- Десктопное меню -->
                    <nav v-if="auth.isAuthenticated" class="hidden lg:flex items-center gap-6 ml-6">
                        <NuxtLink v-for="item in navigation" :key="item.name" :to="item.href"
                            class="flex items-center gap-2 hover:text-primary transition-colors">
                            <Icon :name="item.name === 'Чат' ? 'ph:chat-circle-bold' :
                                item.name === 'Документы' ? 'ph:file-text-bold' :
                                    'ph:users-bold'" class="w-5 h-5" />
                            <span>{{ item.name }}</span>
                        </NuxtLink>
                    </nav>
                </div>
                <div class="flex items-center gap-4">
                    <!-- Кнопки авторизации -->
                    <template v-if="!auth.isAuthenticated">
                        <NuxtLink to="/login">
                            <Button variant="ghost">Войти</Button>
                        </NuxtLink>
                        <NuxtLink to="/register">
                            <Button>Регистрация</Button>
                        </NuxtLink>
                    </template>
                    <template v-else>
                        <Button variant="ghost" @click="handleLogout">
                            <Icon name="ph:sign-out-bold" class="w-5 h-5 mr-2" />
                            Выйти
                        </Button>
                    </template>
                    <Button variant="ghost" size="icon" @click="toggleTheme"
                        class="hover:bg-muted transition-all duration-500 hover:rotate-[359deg] hover:scale-110">
                        <Icon v-if="!isDark" name="ph:sun-bold" class="icon w-5 h-5 text-yellow-500" />
                        <Icon v-else name="ph:moon-bold" class="icon w-5 h-5 text-blue-400" />
                    </Button>
                </div>
            </div>
        </header>
        <main class="flex-1 overflow-hidden">
            <div class="h-full container transition-colors duration-500">
                <NuxtPage />
            </div>
        </main>
        <Toaster />
    </div>
</template>

<style scoped>
.icon {
    display: block;
    margin: 0;
    padding: 0;
    line-height: 0;
    transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

.page-enter-active,
.page-leave-active {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.page-enter-from {
    opacity: 0;
    transform: translateY(10px);
    filter: blur(0.2rem);
}

.page-leave-to {
    opacity: 0;
    transform: translateY(-10px);
    filter: blur(0.2rem);
}

/* Добавляем плавный переход для всего приложения */
:root {
    --transition-duration: 0.3s;
}

* {
    transition: background-color var(--transition-duration) ease,
        border-color var(--transition-duration) ease,
        color var(--transition-duration) ease;
}
</style>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/components/ui/toast/use-toast'

const colorMode = useColorMode()
const isDark = ref(false)
const isOpen = ref(false)
const userRole = ref<string>('')
const navigation = ref<Array<{ name: string; href: string }>>([])

const auth = useAuthStore()
const { toast } = useToast()
auth.initializeAuth()

const updateNavigation = (role: string) => {
    const baseNav = [{ name: 'Чат', href: '/chat' }]

    if (role === 'admin' || role === 'manager') {
        baseNav.push({ name: 'Документы', href: '/docs' })
    }

    if (role === 'admin') {
        baseNav.push({ name: 'Пользователи', href: '/users' })
    }

    navigation.value = baseNav
}

const checkUserRole = async () => {
    const { $apiService } = useNuxtApp()

    try {
        const user = await $apiService.v1.whoamiApiV1WhoamiGet()
        userRole.value = user.role
        updateNavigation(user.role)
    } catch (error: any) {
        console.error('Ошибка при получении роли пользователя:', error)
        if (error?.response?.status === 401) {
            auth.logout()
            navigateTo('/login')
        }
        userRole.value = ''
        navigation.value = []
    }
}

// Следим за изменениями состояния аутентификации
watch(() => auth.isAuthenticated, (newValue) => {
    if (newValue) {
        checkUserRole()
    } else {
        userRole.value = ''
        navigation.value = []
    }
}, { immediate: true })

onMounted(() => {
    isDark.value = colorMode.value === 'dark'
    if (auth.isAuthenticated) {
        checkUserRole()
    }
})

const toggleTheme = () => {
    colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
    isDark.value = !isDark.value
}

const handleLogout = async () => {
    try {
        await auth.logout()
        navigateTo('/login')
        toast.success('Вы успешно вышли из системы')
    } catch (error) {
        toast.error('Ошибка при выходе из системы')
    }
}
</script>
