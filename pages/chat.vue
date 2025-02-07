<script lang="ts" setup>
definePageMeta({
  middleware: ['auth']
})

import type { ChatBrief, Chat, ChatMessage } from '@/api/generated/data-contracts'
import { useToast } from '@/components/ui/toast/use-toast'


const { v1: api } = useNuxtApp().$apiService
const chats = ref<ChatBrief[]>([])
const currentChat = ref<Chat | null>(null)
const messages = ref<ChatMessage[]>([])
const newMessage = ref('')
const socket = ref<WebSocket | null>(null)
const connecting = ref(false)
const isLoading = ref(false)
const isCreatingChat = ref(false)
const isWaitingResponse = ref(false)
const isRenamingChat = ref(false)
const newChatTitle = ref('')

// Загрузка списка чатов
const loadChats = async () => {
  isLoading.value = true
  try {
    chats.value = await api.getChatsApiV1ChatGet()
  } finally {
    isLoading.value = false
  }
}

const authStore = useAuthStore()
const { toast } = useToast()

// Подключение к WebSocket
const connectWebSocket = (chatId: number) => {
  if (socket.value?.readyState === WebSocket.OPEN) {
    socket.value.close()
  }

  const token = authStore.token

  connecting.value = true
  socket.value = new WebSocket(`ws://localhost:8000/api/v1/chat/ws/${chatId}?token=${token}`)

  socket.value.onopen = () => {
    connecting.value = false
    console.log('WebSocket подключен')
  }

  socket.value.onmessage = (event) => {
    const data = JSON.parse(event.data)
    if (data.type === 'stream') {
      if (isWaitingResponse.value) {
        // Заменяем содержимое последнего сообщения в чате
        const lastMessage = messages.value[messages.value.length - 1]
        if (lastMessage && !lastMessage.is_user) {
          lastMessage.content = data.content
        } else {
          isWaitingResponse.value = false  // Убираем Skeleton при первом ответе
          // Создаем новое сообщение для первого чанка
          messages.value.push({
            id: data.messageId,
            content: data.content,
            is_user: false,
            chat_id: currentChat.value?.id as number,
            created_at: new Date().toISOString()
          })
        }
      } else {
        isWaitingResponse.value = true
        messages.value.push({
          id: data.messageId,
          content: data.content,
          is_user: false,
          chat_id: currentChat.value?.id as number,
          created_at: new Date().toISOString()
        })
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
    }
  }

  socket.value.onclose = () => {
    connecting.value = false
    console.log('WebSocket отключен')
  }
}

// Обновляем loadChatHistory
const loadChatHistory = async (chatId: number) => {
  isLoading.value = true
  try {
    currentChat.value = await api.getChatApiV1ChatChatIdGet(chatId)
    messages.value = await api.getChatHistoryApiV1ChatChatIdHistoryGet(chatId)
    connectWebSocket(chatId)
  } finally {
    isLoading.value = false
  }
}

// Создание нового чата
const createNewChat = async () => {
  isCreatingChat.value = true
  try {
    const newChat = await api.createChatApiV1ChatPost({
      title: 'Новый чат'
    })
    chats.value.push(newChat)
    // Загружаем историю нового чата сразу после его создания
    await loadChatHistory(newChat.id)
  } finally {
    isCreatingChat.value = false
  }
}

// Добавляем функцию переименования чата
const renameChat = async () => {
  if (!currentChat.value || !newChatTitle.value.trim()) return

  isRenamingChat.value = true
  try {
    await api.renameChatApiV1ChatChatIdRenamePut(currentChat.value.id, {
      title: newChatTitle.value
    })

    // Обновляем заголовок в локальном состоянии
    const chatIndex = chats.value.findIndex(c => c.id === currentChat.value?.id)
    if (chatIndex !== -1 && currentChat.value) {
      chats.value[chatIndex].title = newChatTitle.value
      currentChat.value.title = newChatTitle.value
    }

    newChatTitle.value = ''
  } catch (error) {
    toast({
      title: 'Ошибка',
      description: 'Не удалось переименовать чат',
      variant: 'destructive'
    })
  } finally {
    isRenamingChat.value = false
  }
}

onMounted(() => {
  loadChats()
})

// Обновляем sendMessage
const sendMessage = async () => {
  if (!socket.value || socket.value.readyState !== WebSocket.OPEN || !newMessage.value.trim()) {
    return
  }

  const messageContent = newMessage.value
  isWaitingResponse.value = true

  // Добавляем сообщение пользователя локально
  messages.value.push({
    id: Date.now(), // Временный ID
    content: messageContent,
    is_user: true,
    chat_id: currentChat.value?.id as number,
    created_at: new Date().toISOString()
  })

  // Отправляем сообщение через WebSocket
  socket.value.send(messageContent)
  newMessage.value = ''
}

// Закрываем соединение при размонтировании компонента
onUnmounted(() => {
  if (socket.value) {
    socket.value.close()
  }
})
</script>

<template>
  <div class="flex h-[calc(100vh-64px)]">
    <!-- Sidebar с чатами -->
    <div class="w-64 border-r border-border bg-card">
      <div class="p-4">
        <Button class="w-full" @click="createNewChat" :disabled="isCreatingChat">
          {{ isCreatingChat ? 'Создание...' : 'Новый чат' }}
        </Button>
      </div>

      <ScrollArea class="h-[calc(100vh-144px)]">
        <div class="space-y-1 p-2">
          <div v-if="isLoading" class="flex justify-center p-4">
            <Spinner class="w-6 h-6" />
          </div>
          <Button v-else v-for="chat in chats" :key="chat.id" variant="ghost" class="w-full justify-start"
            @click="loadChatHistory(chat.id)">
            {{ chat.title }}
          </Button>
        </div>
      </ScrollArea>
    </div>

    <!-- Основная область чата -->
    <div class="flex-1 flex flex-col">
      <!-- Добавляем заголовок чата -->
      <div v-if="currentChat" class="border-b border-border p-4">
        <div v-if="isRenamingChat" class="flex gap-2">
          <Input v-model="newChatTitle" placeholder="Новое название чата" class="flex-1" />
          <Button @click="renameChat">Сохранить</Button>
          <Button variant="outline" @click="isRenamingChat = false">
            Отмена
          </Button>
        </div>
        <div v-else class="flex items-center justify-between">
          <h2 class="text-xl font-semibold">{{ currentChat.title }}</h2>
          <Button variant="ghost" size="sm" @click="() => {
            if (currentChat) {
              newChatTitle = currentChat.title;
              isRenamingChat = true;
            }
          }">
            Переименовать
          </Button>
        </div>
      </div>

      <div class="flex-1 p-4 overflow-auto">
        <ScrollArea class="h-full">
          <div v-if="isLoading" class="h-full flex items-center justify-center">
            <Spinner class="w-8 h-8" />
          </div>
          <div v-else-if="messages.length" class="space-y-4">
            <Card v-for="message in [...messages]" :key="message.id" :class="[
              'max-w-[80%]',
              message.is_user ? 'ml-auto bg-primary text-primary-foreground' : 'mr-auto'
            ]">
              <CardContent class="p-3">
                {{ message.content }}
              </CardContent>
            </Card>

            <!-- Добавляем скелетон для загрузки -->
            <Card v-if="isWaitingResponse" class="mr-auto max-w-[80%]">
              <CardContent class="p-3">
                <div class="space-y-2">
                  <Skeleton class="h-4 w-[250px]" />
                  <Skeleton class="h-4 w-[200px]" />
                </div>
              </CardContent>
            </Card>
          </div>
          <div v-else class="h-full flex items-center justify-center text-muted-foreground">
            Выберите чат или создайте новый
          </div>
        </ScrollArea>
      </div>

      <!-- Поле ввода сообщения -->
      <div class="p-4 border-t border-border">
        <form @submit.prevent="sendMessage" class="flex gap-2">
          <Input v-model="newMessage" placeholder="Введите сообщение..." class="flex-1" :disabled="connecting" />
          <Button type="submit" :disabled="connecting">
            {{ connecting ? 'Подключение...' : 'Отправить' }}
          </Button>
        </form>
      </div>
    </div>
  </div>
</template>