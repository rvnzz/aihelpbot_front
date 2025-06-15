<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/components/ui/toast/use-toast'
import { useRouter } from 'vue-router'
import { Api } from '@/api/generated/Api'

const auth = useAuthStore()
const { toast } = useToast()
const router = useRouter()
const api = new Api()

const userRole = ref<string>('')
const navigation = ref<Array<{ name: string; href: string }>>([])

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
      router.push('/login')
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
  if (auth.isAuthenticated) {
    checkUserRole()
  }
})

const handleLogout = () => {
  auth.logout()
  toast({
    title: 'Выход выполнен',
    description: 'Вы успешно вышли из системы'
  })
  router.push('/login')
}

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
  <header class="border-b border-color-blue">
    <div class="container relative px-4 py-4 md:py-0">
      <!-- Десктопная версия -->
      <div class="hidden md:grid md:grid-cols-3 py-2">
        <NuxtLink to="/" class="flex items-center justify-start" :ref="(el) => { }">
          <NuxtImg v-if="isDark" src="img/logo_light.svg" width="150" />
          <NuxtImg v-else src="img/logo_dark.svg" width="150" />
        </NuxtLink>

        <nav class="flex items-center justify-center space-x-6 lg:space-x-8">
          <NuxtLink v-for="item in navigation" :key="item.name" :to="item.href" v-if="auth.isAuthenticated"
            class="text-sm font-medium transition-colors hover:text-primary" :ref="(el) => { }">
            {{ item.name }}
          </NuxtLink>
        </nav>

        <div class="flex items-center justify-end space-x-4">
          <template v-if="!auth.isAuthenticated">
            <Button variant="outline" @click="router.push('/register')">
              Регистрация
            </Button>
            <Button @click="router.push('/login')">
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
        <NuxtLink to="/" class="flex items-center" :ref="(el) => { }">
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
                @click="isOpen = false" :ref="(el) => { }">
                {{ item.name }}
              </NuxtLink>
              <div class="px-4 pt-4 border-t flex flex-col gap-2">
                <template v-if="!auth.isAuthenticated">
                  <Button variant="outline" @click="() => { isOpen = false; router.push('/register') }">
                    Регистрация
                  </Button>
                  <Button @click="() => { isOpen = false; router.push('/login') }">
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
