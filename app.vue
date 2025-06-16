<template>
    <div class="h-screen flex">
        <!-- Сайдбар -->
        <aside class="w-64 bg-background h-screen flex flex-col">
            <!-- Логотип -->
            <div class="p-4">
                <NuxtLink :to="auth.isAuthenticated ? '/chat' : '/'" class="flex items-center justify-center w-full">
                    <img v-if="isDark" src="/img/logo_light.svg" alt="AI Help Bot" class="h-12" />
                    <img v-else src="/img/logo_dark.svg" alt="AI Help Bot" class="h-12" />
                </NuxtLink>
            </div>

            <!-- Навигация -->
            <nav v-if="auth.isAuthenticated" class="flex-1 overflow-y-auto p-4">
                <div class="space-y-4">
                    <div class="space-y-2">
                        <h3 v-if="navigation.length > 0" class="text-sm font-medium text-muted-foreground">Навигация</h3>
                        <div class="space-y-1">
                            <NuxtLink v-for="item in navigation" :key="item.name" :to="item.href"
                                class="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-muted transition-colors">
                                <Icon :name="item.name === 'Чат' ? 'ph:chat-circle-bold' :
                                    item.name === 'Документы' ? 'ph:file-text-bold' :
                                        'ph:users-bold'" class="w-5 h-5" />
                                <span>{{ item.name }}</span>
                            </NuxtLink>
                        </div>
                    </div>

                    <!-- Список чатов -->
                    <div class="space-y-2">
                        <div class="flex items-center justify-between">
                            <h3 class="text-sm font-medium text-muted-foreground">Чаты</h3>
                            <Button variant="ghost" size="icon" @click="createNewChat">
                                <Icon name="ph:plus-bold" class="w-4 h-4" />
                            </Button>
                        </div>
                        <div class="space-y-1">
                            <div v-for="chat in chats" :key="chat.id" 
                                class="group flex items-center justify-between px-3 py-2 rounded-md hover:bg-muted transition-colors">
                                <NuxtLink :to="`/chat/${chat.id}`" class="flex-1 flex items-center gap-2">
                                    <Icon name="ph:chat-circle-bold" class="w-5 h-5" />
                                    <span class="truncate">{{ chat.title }}</span>
                                </NuxtLink>
                                <Button variant="ghost" size="icon" class="opacity-0 group-hover:opacity-100"
                                    @click="confirmDeleteChat(chat)">
                                    <Icon name="ph:trash-bold" class="w-4 h-4 text-destructive" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            <!-- Нижняя панель -->
            <div class="p-4">
                <div class="flex items-center justify-between">
                    <div class="flex gap-2">
                        <template v-if="!auth.isAuthenticated">
                            <NuxtLink to="/login">
                                <Button variant="ghost" size="sm">
                                    <Icon name="ph:sign-in-bold" class="w-4 h-4 mr-2" />
                                    Войти
                                </Button>
                            </NuxtLink>
                            <NuxtLink to="/register">
                                <Button size="sm">
                                    <Icon name="ph:user-plus-bold" class="w-4 h-4 mr-2" />
                                    Регистрация
                                </Button>
                            </NuxtLink>
                        </template>
                        <template v-else>
                            <Button variant="ghost" size="sm" @click="handleLogout">
                                <Icon name="ph:sign-out-bold" class="w-4 h-4 mr-2" />
                                Выйти
                            </Button>
                        </template>
                    </div>
                </div>
            </div>
        </aside>

        <!-- Основной контент -->
        <main class="flex-1 overflow-hidden">
            <div class="h-full container transition-colors duration-500">
                <NuxtPage />
            </div>
        </main>
        <Toaster />

        <!-- Кнопка смены темы -->
        <Button variant="ghost" size="icon" @click="toggleTheme"
            class="fixed bottom-4 right-4 hover:bg-muted transition-all duration-500 hover:rotate-[359deg] hover:scale-110 z-50">
            <Icon v-if="!isDark" name="ph:sun-bold" class="icon w-5 h-5 text-yellow-500" />
            <Icon v-else name="ph:moon-bold" class="icon w-5 h-5 text-blue-400" />
        </Button>

        <!-- Диалог подтверждения удаления -->
        <Dialog v-model:open="isDeleteDialogOpen">
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Удаление чата</DialogTitle>
                    <DialogDescription>
                        Вы уверены, что хотите удалить чат "{{ selectedChat?.title }}"?
                        Это действие нельзя отменить.
                    </DialogDescription>
                </DialogHeader>
                <div class="flex justify-end gap-3 mt-4">
                    <Button variant="outline" @click="isDeleteDialogOpen = false">
                        <Icon name="ph:x-bold" class="w-4 h-4 mr-2" />
                        Отмена
                    </Button>
                    <Button variant="destructive" @click="handleDeleteChat" :disabled="isDeleting">
                        <Icon name="ph:trash-bold" class="w-4 h-4 mr-2" />
                        {{ isDeleting ? 'Удаление...' : 'Удалить' }}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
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
import { ref, watch, onMounted } from 'vue'
import { useColorMode, useNuxtApp, navigateTo, useRoute } from '#imports'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/components/ui/toast/use-toast'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { useWebSocket } from '@/composables/useWebSocket'

const colorMode = useColorMode()
const isDark = ref(false)
const userRole = ref<string>('')
const navigation = ref<Array<{ name: string; href: string }>>([])
const chats = ref<Array<{ id: number; title: string }>>([])

const auth = useAuthStore()
const { toast } = useToast()
auth.initializeAuth()

const isDeleteDialogOpen = ref(false)
const selectedChat = ref<{ id: number; title: string } | null>(null)
const isDeleting = ref(false)

const updateNavigation = (role: string) => {
    const baseNav = []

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
        await fetchChats()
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

const fetchChats = async () => {
    try {
        const { $apiService } = useNuxtApp()
        const response = await $apiService.v1.getChatsApiV1ChatGet()
        chats.value = response.map((chat: any) => ({
            id: chat.id,
            title: chat.title || 'Новый чат'
        }))
    } catch (error) {
        console.error('Ошибка при получении списка чатов:', error)
    }
}

const createNewChat = async () => {
    navigateTo('/')
}

const confirmDeleteChat = (chat: { id: number; title: string }) => {
    selectedChat.value = chat
    isDeleteDialogOpen.value = true
}

const handleDeleteChat = async () => {
    if (!selectedChat.value) return
    
    isDeleting.value = true
    try {
        const { $apiService } = useNuxtApp()
        const { closeSocket } = useWebSocket()
        
        // Закрываем WebSocket соединение перед удалением чата
        closeSocket()
        
        await $apiService.v1.deleteChatApiV1ChatChatIdDelete(selectedChat.value.id)
        chats.value = chats.value.filter(chat => chat.id !== selectedChat.value!.id)
        
        // Если мы находимся на странице удаляемого чата, перенаправляем на главную страницу чатов
        const route = useRoute()
        if (route.params.id === selectedChat.value.id.toString()) {
            navigateTo('/chat')
        }
        
        toast({
            title: 'Успех',
            description: 'Чат успешно удален'
        })
    } catch (error) {
        toast({
            title: 'Ошибка',
            description: 'Не удалось удалить чат',
            variant: 'destructive'
        })
    } finally {
        isDeleting.value = false
        isDeleteDialogOpen.value = false
        selectedChat.value = null
    }
}

watch(() => auth.isAuthenticated, (newValue) => {
    if (newValue) {
        checkUserRole()
    } else {
        userRole.value = ''
        navigation.value = []
        chats.value = []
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
        toast({
            title: 'Успех',
            description: 'Вы успешно вышли из системы'
        })
    } catch (error) {
        toast({
            title: 'Ошибка',
            description: 'Ошибка при выходе из системы',
            variant: 'destructive'
        })
    }
}
</script>
