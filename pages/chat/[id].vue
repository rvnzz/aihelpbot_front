<template>
    <div class="h-full flex flex-col">
        <div class="flex-1 overflow-hidden">
            <ScrollArea class="h-full">
                <div class="container py-4 space-y-4">
                    <template v-if="isLoading">
                        <div v-for="i in 3" :key="i" class="space-y-2">
                            <Skeleton class="h-4 w-[250px]" />
                            <Skeleton class="h-4 w-[200px]" />
                        </div>
                    </template>
                    <template v-else-if="messages.length === 0">
                        <div class="flex flex-col items-center justify-center h-[calc(100vh-8rem)] px-4 text-center">
                            <h2 class="text-2xl sm:text-3xl 2xl:text-4xl font-semibold mb-2">Добро пожаловать в чат!</h2>
                            <p class="text-base sm:text-lg 2xl:text-xl text-muted-foreground">Начните новый диалог, отправив сообщение ниже.</p>
                        </div>
                    </template>
                    <template v-else>
                        <div v-for="message in messages" :key="message.id" class="flex flex-col gap-4">
                            <Card :class="[
                                'max-w-[95%] sm:max-w-[90%] md:max-w-[80%] lg:max-w-[70%] 2xl:max-w-[60%]',
                                message.is_user ? 'ml-auto bg-primary text-primary-foreground' : 'mr-auto'
                            ]">
                                <CardContent class="p-3">
                                    <div v-if="message.is_user" class="break-words text-sm sm:text-base 2xl:text-lg">{{ message.content }}</div>
                                    <div v-else v-html="marked(message.content)"
                                        class="prose dark:prose-invert max-w-none break-words text-sm sm:text-base 2xl:text-lg"></div>
                                </CardContent>
                            </Card>
                        </div>

                        <!-- Скелетон для загрузки -->
                        <Card v-if="isWaitingResponse && (!messages.length || (messages.length > 0 && messages[messages.length - 1]?.is_user))" 
                            class="mr-auto max-w-[95%] sm:max-w-[90%] md:max-w-[80%] lg:max-w-[70%] 2xl:max-w-[60%]">
                            <CardContent class="p-3">
                                <div class="space-y-3">
                                    <Skeleton class="h-4 w-[250px] bg-muted animate-pulse" />
                                    <Skeleton class="h-4 w-[200px] bg-muted animate-pulse" />
                                    <Skeleton class="h-4 w-[180px] bg-muted animate-pulse" />
                                </div>
                            </CardContent>
                        </Card>
                    </template>
                </div>
            </ScrollArea>
        </div>

        <div class="py-2 sm:py-4">
            <div class="container">
                <form @submit.prevent="sendMessage" class="flex gap-2 sm:gap-4">
                    <Input v-model="newMessage" placeholder="Введите сообщение..." class="flex-1"
                        :disabled="connecting || isWaitingResponse" @keydown.enter.exact.prevent="sendMessage" />
                    <Button type="submit" :disabled="connecting || isWaitingResponse" class="shrink-0">
                        <Icon v-if="!connecting && !isWaitingResponse" name="ph:paper-plane-right-bold" class="w-4 h-4 sm:mr-2" />
                        <span class="hidden sm:inline">{{ connecting ? 'Подключение...' : isWaitingResponse ? 'Отправка...' : 'Отправить' }}</span>
                    </Button>
                </form>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>

definePageMeta({
    middleware: ['auth'],
    title: 'AI Help Bot - Чат'
})

const route = useRoute()

useHead({
  title: computed(() => `AI Help Bot - Чат ${route.params.id}`),
  meta: [
    { name: 'description', content: 'Диалог с AI помощником в реальном времени' },
    { property: 'og:title', content: computed(() => `AI Help Bot - Чат ${route.params.id}`) },
    { property: 'og:description', content: 'Диалог с AI помощником в реальном времени' },
    { name: 'twitter:title', content: computed(() => `AI Help Bot - Чат ${route.params.id}`) },
    { name: 'twitter:description', content: 'Диалог с AI помощником в реальном времени' }
  ]
})

import type { ChatMessage } from '@/api/generated/data-contracts'
import { useToast } from '@/components/ui/toast/use-toast'
import { marked } from 'marked'
import { ref, onMounted, watch, onUnmounted } from 'vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useWebSocket } from '@/composables/useWebSocket'
import { useRouter } from 'vue-router'

// Настраиваем marked для безопасного рендеринга
marked.setOptions({
    gfm: true, // GitHub Flavored Markdown
    breaks: true // переносы строк
})

const router = useRouter()
const { v1: api } = useNuxtApp().$apiService
const messages = ref<ChatMessage[]>([])
const newMessage = ref('')
const socket = ref<WebSocket | null>(null)
const connecting = ref(false)
const isLoading = ref(false)
const isWaitingResponse = ref(false)
const { activeSocket, closeSocket, setSocket, shouldReconnect } = useWebSocket()

const authStore = useAuthStore()
const { toast } = useToast()

// Получаем начальное сообщение из состояния
const initialMessage = useState<string | null>('initialMessage')

// Подключение к WebSocket
const connectWebSocket = (chatId: number, initialMessage?: string) => {
    if (socket.value?.readyState === WebSocket.OPEN) {
        socket.value.close()
    }

    const token = authStore.token
    let reconnectAttempts = 0
    const maxReconnectAttempts = 3
    const reconnectDelay = 1000 // 1 секунда

    const connect = () => {
        connecting.value = true
        socket.value = new WebSocket(`wss://aihelpbot.ru/api/v1/chat/ws/${chatId}?token=${token}`)
        setSocket(socket.value)

        socket.value.onopen = () => {
            connecting.value = false
            reconnectAttempts = 0
            console.log('WebSocket подключен')
            
            // Если есть начальное сообщение, отправляем его
            if (initialMessage) {
                socket.value?.send(initialMessage)
                console.log('Начальное сообщение отправлено:', initialMessage)
            }
        }

        socket.value.onerror = (error) => {
            console.error('WebSocket ошибка:', error)
            toast({
                title: 'Ошибка соединения',
                description: 'Произошла ошибка при подключении к серверу',
                variant: 'destructive'
            })
        }

        socket.value.onclose = (event) => {
            connecting.value = false
            console.log('WebSocket отключен:', event.code, event.reason)

            if (shouldReconnect.value && reconnectAttempts < maxReconnectAttempts) {
                reconnectAttempts++
                console.log(`Попытка переподключения ${reconnectAttempts}/${maxReconnectAttempts}`)
                setTimeout(connect, reconnectDelay * reconnectAttempts)
            } else {
                toast({
                    title: 'Соединение потеряно',
                    description: 'Не удалось восстановить соединение с сервером',
                    variant: 'destructive'
                })
            }
        }

        socket.value.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data)
                if (data.type === 'stream') {
                    if (isWaitingResponse.value) {
                        const lastMessage = messages.value[messages.value.length - 1]
                        if (lastMessage && !lastMessage.is_user) {
                            if (!data.content.includes('[END]')) {
                                lastMessage.content += data.content
                            }
                            if (data.content.includes('[END]')) {
                                isWaitingResponse.value = false
                            }
                        } else {
                            if (!data.content.includes('[END]')) {
                                messages.value.push({
                                    id: data.messageId,
                                    content: data.content,
                                    is_user: false,
                                    chat_id: Number(route.params.id),
                                    created_at: new Date().toISOString()
                                })
                            }
                        }
                    } else {
                        isWaitingResponse.value = true
                        if (!data.content.includes('[END]')) {
                            messages.value.push({
                                id: data.messageId,
                                content: data.content,
                                is_user: false,
                                chat_id: Number(route.params.id),
                                created_at: new Date().toISOString()
                            })
                        }
                    }

                    if (data.end_of_stream) {
                        isWaitingResponse.value = false
                    }
                } else if (data.type === 'error') {
                    isWaitingResponse.value = false
                    console.error(data.content)
                    toast({
                        title: 'Ошибка при выполнении запроса',
                        description: data.content,
                        variant: 'destructive'
                    })
                } else {
                    // Если пришел любой другой ответ, считаем что это конец ожидания
                    isWaitingResponse.value = false
                }
            } catch (error) {
                console.error('Ошибка при обработке сообщения:', error)
                isWaitingResponse.value = false
                toast({
                    title: 'Ошибка',
                    description: 'Не удалось обработать сообщение от сервера',
                    variant: 'destructive'
                })
            }
        }
    }

    connect()
}

// Загрузка истории чата
const loadChatHistory = async (chatId: number, initialMessage?: string) => {
    isLoading.value = true
    try {
        const history = await api.getChatHistoryApiV1ChatChatIdHistoryGet(chatId)
        // Очищаем [END] из истории сообщений и фильтруем пустые сообщения
        messages.value = history
            .filter(message => message.content.trim() !== '')
            .map(message => ({
                ...message,
                content: message.content.replace('[END]', '')
            }))
        
        // Если есть начальное сообщение, добавляем его в историю
        if (initialMessage) {
            messages.value.push({
                id: Date.now(),
                content: initialMessage,
                is_user: true,
                chat_id: chatId,
                created_at: new Date().toISOString()
            })
        }
        
        connectWebSocket(chatId, initialMessage)
    } finally {
        isLoading.value = false
    }
}

// Отправка сообщения
const sendMessage = async () => {
    if (!socket.value || socket.value.readyState !== WebSocket.OPEN || !newMessage.value.trim() || isWaitingResponse.value) {
        return
    }

    const messageContent = newMessage.value
    isWaitingResponse.value = true

    try {
        // Добавляем сообщение пользователя локально
        messages.value.push({
            id: Date.now(), // Временный ID
            content: messageContent,
            is_user: true,
            chat_id: Number(route.params.id),
            created_at: new Date().toISOString()
        })

        // Отправляем сообщение через WebSocket
        socket.value.send(messageContent)
        newMessage.value = ''
    } catch (error) {
        console.error('Ошибка при отправке сообщения:', error)
        isWaitingResponse.value = false
        toast({
            title: 'Ошибка',
            description: 'Не удалось отправить сообщение',
            variant: 'destructive'
        })
    }
}

// Загружаем историю чата при монтировании компонента
onMounted(async () => {
    const chatId = Number(route.params.id)
    if (chatId) {
        // Получаем начальное сообщение из состояния
        const message = initialMessage.value
        await loadChatHistory(chatId, message || undefined)
        // Очищаем состояние после использования
        initialMessage.value = null
    }
})

// Отключаем WebSocket при размонтировании компонента
onUnmounted(() => {
    if (socket.value) {
        socket.value.close()
    }
})

// Следим за изменением ID чата в URL
watch(() => route.params.id, async (newId) => {
    if (newId) {
        await loadChatHistory(Number(newId))
    }
})
</script>

<style scoped>
.prose {
    @apply text-sm sm:text-base 2xl:text-lg;
}

.prose :deep(pre) {
    @apply overflow-x-auto bg-muted p-4 rounded-md;
}

.prose :deep(code) {
    @apply text-sm sm:text-base bg-muted px-1 rounded;
}

.prose :deep(p) {
    @apply my-2;
}

.prose :deep(ul), .prose :deep(ol) {
    @apply my-2 pl-4;
}

.prose :deep(li) {
    @apply my-1;
}

.prose :deep(h1), .prose :deep(h2), .prose :deep(h3), .prose :deep(h4), .prose :deep(h5), .prose :deep(h6) {
    @apply mt-4 mb-2 font-semibold;
}

.prose :deep(h1) { @apply text-2xl; }
.prose :deep(h2) { @apply text-xl; }
.prose :deep(h3) { @apply text-lg; }
.prose :deep(h4) { @apply text-base; }
.prose :deep(h5) { @apply text-sm; }
.prose :deep(h6) { @apply text-xs; }

.prose :deep(blockquote) {
    @apply my-2 pl-4 border-l-4 border-muted-foreground/20;
}

.prose :deep(table) {
    @apply w-full my-4 border-collapse;
}

.prose :deep(th), .prose :deep(td) {
    @apply p-2 border border-border;
}

.prose :deep(th) {
    @apply bg-muted;
}

.prose :deep(a) {
    @apply text-primary hover:underline;
}

.prose :deep(img) {
    @apply max-w-full h-auto rounded-md;
}

.prose :deep(hr) {
    @apply my-4 border-t border-border;
}
</style> 