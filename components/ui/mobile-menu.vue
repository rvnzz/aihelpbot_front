<template>
    <Sheet v-model:open="isOpen">
        <SheetTrigger asChild>
            <Button variant="ghost" size="icon" class="lg:hidden">
                <Icon name="ph:list-bold" class="w-6 h-6" />
            </Button>
        </SheetTrigger>
        <SheetContent side="left" class="w-[300px] sm:w-[400px]">
            <SheetHeader>
                <SheetTitle>Меню</SheetTitle>
            </SheetHeader>
            <div class="flex flex-col gap-4 mt-4">
                <NuxtLink to="/chat" class="flex items-center gap-2 p-2 rounded-lg hover:bg-muted transition-colors">
                    <Icon name="ph:chat-circle-bold" class="w-5 h-5" />
                    <span>Чат</span>
                </NuxtLink>
                <NuxtLink to="/docs" class="flex items-center gap-2 p-2 rounded-lg hover:bg-muted transition-colors">
                    <Icon name="ph:file-text-bold" class="w-5 h-5" />
                    <span>Документы</span>
                </NuxtLink>
                <Button variant="ghost" class="justify-start" @click="handleLogout">
                    <Icon name="ph:sign-out-bold" class="w-5 h-5 mr-2" />
                    Выйти
                </Button>
            </div>
        </SheetContent>
    </Sheet>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/components/ui/toast/use-toast'

const isOpen = ref(false)
const auth = useAuthStore()
const { toast } = useToast()

const handleLogout = () => {
    auth.logout()
    toast({
        title: 'Выход выполнен',
        description: 'Вы успешно вышли из системы'
    })
    navigateTo('/login')
}
</script>