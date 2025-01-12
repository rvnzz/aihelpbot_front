<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/components/ui/toast/use-toast'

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

const navigation = [
  { name: 'Чат', href: '/chat' },
  { name: 'Документы', href: '/documents' },
]

// Используем Sheet из shadcn-vue
const isOpen = ref(false)

const colorMode = useColorMode()
const isDark = ref(false)

onMounted(() => {
  isDark.value = colorMode.value === 'dark'
})

watch(() => colorMode.value, (newValue) => {
  isDark.value = newValue === 'dark'
})

</script>

<template>
  <header class="border-b">
    <div class="container relative px-4 py-4 md:py-0">
      <!-- Десктопная версия -->
      <div class="hidden md:grid md:grid-cols-3 py-2">
        <NuxtLink to="/" class="flex items-center justify-start">
          <NuxtImg v-if="isDark" src="img/logo_light.svg" width="150" />
          <NuxtImg v-else src="img/logo_dark.svg" width="150" />
        </NuxtLink>

        <nav class="flex items-center justify-center space-x-6 lg:space-x-8">
          <NuxtLink v-for="item in navigation" :key="item.name" :to="item.href" v-if="auth.isAuthenticated"
            class="text-sm font-medium transition-colors hover:text-primary">
            {{ item.name }}
          </NuxtLink>
        </nav>

        <div class="flex items-center justify-end space-x-4">
          <template v-if="!auth.isAuthenticated">
            <Button variant="outline" @click="navigateTo('/register')">
              Регистрация
            </Button>
            <Button @click="navigateTo('/login')">
              Войти
            </Button>
          </template>
          <Button v-else @click="handleLogout">
            Выйти
          </Button>
        </div>
      </div>

      <!-- Мобильная версия -->
      <div class="flex items-center justify-between md:hidden">
        <NuxtLink to="/" class="flex items-center">
          <NuxtImg v-if="isDark" src="img/logo_light.svg" width="120" />
          <NuxtImg v-else src="img/logo_dark.svg" width="120" />
        </NuxtLink>

        <Sheet v-model:open="isOpen">
          <SheetTrigger as-child>
            <Button variant="ghost" size="icon">
              <Icon name="material-symbols:menu-rounded" size="24" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" class="w-[300px] sm:w-[400px]">
            <SheetHeader>
              <SheetTitle>Меню</SheetTitle>
            </SheetHeader>
            <nav class="flex flex-col gap-4 mt-4">
              <NuxtLink v-for="item in navigation" :key="item.name" :to="item.href"
                class="px-4 py-2 text-sm font-medium rounded-md transition-colors hover:text-primary hover:bg-muted"
                @click="isOpen = false">
                {{ item.name }}
              </NuxtLink>
              <div class="px-4 pt-4 border-t flex flex-col gap-2">
                <template v-if="!auth.isAuthenticated">
                  <Button variant="outline" @click="() => { isOpen = false; navigateTo('/register') }">
                    Регистрация
                  </Button>
                  <Button @click="() => { isOpen = false; navigateTo('/login') }">
                    Войти
                  </Button>
                </template>
                <Button v-else @click="() => { isOpen = false; handleLogout() }">
                  Выйти
                </Button>
              </div>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  </header>
</template>
