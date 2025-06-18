<template>
    <div class="h-full flex flex-col items-center justify-center">
        <div class="w-full max-w-2xl px-4">
            <div class="text-center mb-8">
                <h2 class="text-2xl font-semibold mb-2">Добро пожаловать в чат!</h2>
                <p class="text-muted-foreground">Начните новый диалог, отправив сообщение ниже.</p>
            </div>

            <form @submit.prevent="sendMessage" class="flex gap-4">
                <Input v-model="newMessage" placeholder="Введите сообщение..." class="flex-1"
                    :disabled="isCreatingChat || isWaitingResponse" @keydown.enter.exact.prevent="sendMessage" />
                <Button type="submit" :disabled="isCreatingChat || isWaitingResponse">
                    {{ isCreatingChat ? 'Создание...' : isWaitingResponse ? 'Отправка...' : 'Отправить' }}
                </Button>
            </form>

            <!-- Индикатор загрузки -->
            <div v-if="isWaitingResponse" class="mt-8">
                <div class="flex items-center justify-center gap-2">
                    <Icon name="svg-spinners:180-ring" class="w-6 h-6" />
                    <span class="text-muted-foreground">Ожидание ответа...</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
definePageMeta({
    middleware: ['auth'],
    title: 'AI Help Bot - Чаты'
})

useHead({
  title: 'AI Help Bot - Чаты',
  meta: [
    { name: 'description', content: 'Начните новый диалог с AI помощником или выберите существующий чат' },
    { property: 'og:title', content: 'AI Help Bot - Чаты' },
    { property: 'og:description', content: 'Начните новый диалог с AI помощником или выберите существующий чат' },
    { name: 'twitter:title', content: 'AI Help Bot - Чаты' },
    { name: 'twitter:description', content: 'Начните новый диалог с AI помощником или выберите существующий чат' }
  ]
})

import { ref, onBeforeUnmount, watch } from 'vue'
import { useToast } from '@/components/ui/toast/use-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useWebSocket } from '@/composables/useWebSocket'

const { v1: api } = useNuxtApp().$apiService
const newMessage = ref('')
const isCreatingChat = ref(false)
const isWaitingResponse = ref(false)
const { toast } = useToast()
const router = useRouter()
const authStore = useAuthStore()
const route = useRoute()
const { activeSocket, closeSocket, setSocket } = useWebSocket()

// Создаем состояние для передачи данных между страницами
const initialMessage = useState<string | null>('initialMessage', () => null)

onBeforeUnmount(() => {
    closeSocket()
})

// Слушаем изменение параметра id в URL
watch(() => route.params.id, () => {
    closeSocket()
})

const sendMessage = async () => {
    if (!newMessage.value.trim() || isCreatingChat.value) return

    isCreatingChat.value = true
    try {
        const chat = await api.createChatApiV1ChatPost({
            title: newMessage.value.slice(0, 50) + (newMessage.value.length > 50 ? '...' : '')
        })
        
        // Сохраняем сообщение для отправки
        const messageToSend = newMessage.value
        newMessage.value = ''
        
        // Сохраняем сообщение в состоянии
        initialMessage.value = messageToSend
        
        // Обновляем список чатов через событие
        const event = new CustomEvent('update-chats')
        window.dispatchEvent(event)
        
        // Переходим на страницу чата
        router.push(`/chat/${chat.id}`)
        
    } catch (error) {
        console.error('Ошибка при создании чата:', error)
        toast({
            title: 'Ошибка',
            description: 'Не удалось создать чат',
            variant: 'destructive'
        })
    } finally {
        isCreatingChat.value = false
    }
}
</script> 