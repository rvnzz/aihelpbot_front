<script lang="ts" setup>
definePageMeta({
  middleware: ['auth'],
  title: 'AI Help Bot - Старый чат'
})

useHead({
  title: 'AI Help Bot - Старый чат',
  meta: [
    { name: 'description', content: 'Устаревшая версия чата с AI помощником' },
    { property: 'og:title', content: 'AI Help Bot - Старый чат' },
    { property: 'og:description', content: 'Устаревшая версия чата с AI помощником' },
    { name: 'twitter:title', content: 'AI Help Bot - Старый чат' },
    { name: 'twitter:description', content: 'Устаревшая версия чата с AI помощником' }
  ]
})

import type { ChatBrief, Chat, ChatMessage } from '@/api/generated/data-contracts'
import { useToast } from '@/components/ui/toast/use-toast'
import { marked } from 'marked'
import { ref, onMounted, watch, onUnmounted } from 'vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

// Настраиваем marked для безопасного рендеринга
marked.setOptions({
  gfm: true, // GitHub Flavored Markdown
  breaks: true // переносы строк
})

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
const isDeletingChat = ref(false)
const showDeleteDialog = ref(false)
const chatToDelete = ref<number | null>(null)
const showSidebar = ref(false)
const isMobile = ref(false)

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
  let reconnectAttempts = 0
  const maxReconnectAttempts = 3
  const reconnectDelay = 1000 // 1 секунда

  const connect = () => {
    connecting.value = true
    socket.value = new WebSocket(`wss://aihelpbot.ru/api/v1/chat/ws/${chatId}?token=${token}`)

    socket.value.onopen = () => {
      connecting.value = false
      reconnectAttempts = 0
      console.log('WebSocket подключен')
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

      if (reconnectAttempts < maxReconnectAttempts) {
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
              lastMessage.content += data.content
              if (data.content.includes('[END]')) {
                lastMessage.content = lastMessage.content.replace('[END]', '')
                isWaitingResponse.value = false
              }
            } else {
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
      } catch (error) {
        console.error('Ошибка при обработке сообщения:', error)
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
    if (chatIndex !== -1 && currentChat.value && chats.value[chatIndex]) {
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

// Добавляем функцию удаления чата
const confirmDelete = (chatId: number) => {
  chatToDelete.value = chatId
  showDeleteDialog.value = true
}

const deleteChat = async () => {
  if (!chatToDelete.value) return

  isDeletingChat.value = true
  try {
    await api.deleteChatApiV1ChatChatIdDelete(chatToDelete.value)
    // Удаляем чат из списка
    chats.value = chats.value.filter(c => c.id !== chatToDelete.value)
    // Если удаляемый чат был текущим, очищаем его
    if (currentChat.value?.id === chatToDelete.value) {
      currentChat.value = null
      messages.value = []
    }
  } catch (error) {
    toast({
      title: 'Ошибка',
      description: 'Не удалось удалить чат',
      variant: 'destructive'
    })
  } finally {
    isDeletingChat.value = false
    showDeleteDialog.value = false
    chatToDelete.value = null
  }
}

// Добавляем определение мобильного устройства
onMounted(() => {
  loadChats()
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  if (socket.value) {
    socket.value.close()
  }
  window.removeEventListener('resize', checkMobile)
})

const checkMobile = () => {
  isMobile.value = window.innerWidth < 768
}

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

// Функция для рендеринга Markdown
const renderMarkdown = (content: string) => {
  try {
    return marked(content)
  } catch (error) {
    console.error('Ошибка при рендеринге Markdown:', error)
    return content
  }
}
</script>

<template>
  <div class="h-full flex flex-col md:flex-row relative">
    <!-- Мобильная кнопка переключения -->
    <Button v-if="isMobile" variant="ghost" size="icon" class="absolute top-2 left-2 z-50"
      @click="showSidebar = !showSidebar">
      <Icon :name="showSidebar ? 'ph:x-bold' : 'ph:sidebar-bold'" class="w-6 h-6" />
    </Button>

    <!-- Sidebar с чатами -->
    <div :class="[
      'w-full md:w-64 border-b md:border-r border-border bg-card flex flex-col',
      isMobile ? 'h-[200px] absolute top-0 left-0 z-40 transition-all duration-300' : 'h-full',
      isMobile && !showSidebar ? 'opacity-0 -translate-y-full pointer-events-none' : 'opacity-100 translate-y-0'
    ]">
      <div class="p-4">
        <Button class="w-full" @click="createNewChat" :disabled="isCreatingChat">
          {{ isCreatingChat ? 'Создание...' : 'Новый чат' }}
        </Button>
      </div>

      <ScrollArea class="flex-1">
        <div class="space-y-1 p-2">
          <div v-if="isLoading" class="flex justify-center p-4">
            <Icon name="svg-spinners:180-ring" class="w-6 h-6" />
          </div>
          <Button v-else v-for="chat in chats" :key="chat.id" variant="ghost"
            class="w-full justify-start group relative" @click="() => {
              loadChatHistory(chat.id);
              if (isMobile) showSidebar = false;
            }">
            <span class="flex-1 truncate">{{ chat.title }}</span>
            <Button variant="ghost" size="icon" class="opacity-0 group-hover:opacity-100 absolute right-2"
              @click.stop="confirmDelete(chat.id)" :disabled="isDeletingChat">
              <Icon name="ph:trash-bold" class="w-4 h-4" />
            </Button>
          </Button>
        </div>
      </ScrollArea>
    </div>

    <!-- Основная область чата -->
    <div class="flex-1 flex flex-col h-[calc(100vh-200px)] md:h-full"
      :class="{ 'mt-[200px]': isMobile && showSidebar }">
      <!-- Заголовок чата -->
      <div v-if="currentChat" class="border-b border-border p-4">
        <div v-if="isRenamingChat" class="flex flex-col sm:flex-row gap-2">
          <Input v-model="newChatTitle" placeholder="Новое название чата" class="flex-1" />
          <div class="flex gap-2">
            <Button @click="renameChat">Сохранить</Button>
            <Button variant="outline" @click="isRenamingChat = false">
              Отмена
            </Button>
          </div>
        </div>
        <div v-else class="flex items-center justify-between">
          <h2 class="text-xl font-semibold truncate">{{ currentChat.title }}</h2>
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
            <Icon name="svg-spinners:180-ring" class="w-8 h-8" />
          </div>
          <div v-else-if="messages.length" class="space-y-4">
            <Card v-for="message in [...messages]" :key="message.id" :class="[
              'max-w-[90%] md:max-w-[80%]',
              message.is_user ? 'ml-auto bg-primary text-primary-foreground' : 'mr-auto'
            ]">
              <CardContent class="p-3">
                <div v-if="message.is_user" class="break-words">{{ message.content }}</div>
                <div v-else v-html="renderMarkdown(message.content)"
                  class="prose dark:prose-invert max-w-none break-words"></div>
              </CardContent>
            </Card>

            <!-- Скелетон для загрузки -->
            <Card v-if="isWaitingResponse" class="mr-auto max-w-[90%] md:max-w-[80%]">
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
        <form @submit.prevent="sendMessage" class="flex flex-col sm:flex-row gap-2">
          <Input v-model="newMessage" placeholder="Введите сообщение..." class="flex-1" :disabled="connecting"
            @keydown.enter.exact.prevent="sendMessage" />
          <Button type="submit" :disabled="connecting" class="w-full sm:w-auto">
            {{ connecting ? 'Подключение...' : 'Отправить' }}
          </Button>
        </form>
      </div>
    </div>

    <!-- Диалог подтверждения удаления -->
    <Dialog :open="showDeleteDialog" @update:open="showDeleteDialog = $event">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Удаление чата</DialogTitle>
          <DialogDescription>
            Вы уверены, что хотите удалить этот чат? Это действие нельзя отменить.
          </DialogDescription>
        </DialogHeader>
        <div class="flex flex-col sm:flex-row justify-end gap-2">
          <Button variant="outline" @click="showDeleteDialog = false" class="w-full sm:w-auto">
            Отмена
          </Button>
          <Button variant="destructive" @click="deleteChat" :disabled="isDeletingChat" class="w-full sm:w-auto">
            {{ isDeletingChat ? 'Удаление...' : 'Удалить' }}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>