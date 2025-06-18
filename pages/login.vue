<script lang="ts" setup>
definePageMeta({
    middleware: ['guest']
})

import { useForm } from 'vee-validate'
import * as z from 'zod'
import { toTypedSchema } from '@vee-validate/zod'
import { useToast } from '@/components/ui/toast/use-toast'
import { useAuthStore } from '@/stores/auth'
import { ref, computed } from 'vue'
import { useColorMode } from '@/composables/use-color-mode'

const isLoading = ref(false)

const form = useForm({
  validationSchema: toTypedSchema(z.object({
    email: z.string().email('Некорректный email'),
    password: z.string().min(1, 'Пароль не может быть пустым')
  })),
  initialValues: {
    email: '',
    password: ''
  }
})

const { toast } = useToast()
const auth = useAuthStore()
const { handleSubmit } = form

const router = useRouter()

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')

const onSubmit = handleSubmit(async (values) => {
  if (isLoading.value) return

  isLoading.value = true
  try {
    const { $apiService } = useNuxtApp()
    const response = await $apiService.v1.loginApiV1LoginPost({
      username: values.email,
      password: values.password
    })

    auth.setToken(response.access_token)
    await new Promise(resolve => setTimeout(resolve, 1000))
    toast({
      title: 'Успешная авторизация',
      description: 'Вы успешно вошли в систему',
      variant: 'default'
    })
    router.push('/')
  } catch (error) {
    console.error('Ошибка авторизации:', error)
    toast({
      title: 'Ошибка авторизации',
      description: 'Неверный email или пароль',
      variant: 'destructive'
    })
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <div class="h-full flex items-center justify-center p-4 bg-background">
    <Card class="w-full max-w-md mx-auto">
      <CardHeader class="space-y-2">
        <CardTitle class="text-2xl text-center">Вход в систему</CardTitle>
        <CardDescription class="text-center">
          Введите свои учетные данные для входа
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form @submit.prevent="onSubmit" class="space-y-4">
          <div class="space-y-2">
            <Label for="email">Email</Label>
            <Input id="email" :model-value="form.values.email"
              @update:model-value="form.setFieldValue('email', String($event))" type="email" placeholder="Введите email"
              required class="w-full" />
            <span v-if="form.errors.email" class="text-sm text-destructive">{{ form.errors.email }}</span>
          </div>
          <div class="space-y-2">
            <Label for="password">Пароль</Label>
            <Input id="password" :model-value="form.values.password"
              @update:model-value="form.setFieldValue('password', String($event))" type="password"
              placeholder="Введите пароль" required class="w-full" />
            <span v-if="form.errors.password" class="text-sm text-destructive">{{ form.errors.password }}</span>
          </div>
          <Button type="submit" class="w-full" :disabled="isLoading">
            <Icon v-if="isLoading" name="svg-spinners:180-ring" class="w-4 h-4 mr-2" />
            <Icon v-else name="ph:sign-in-bold" class="w-4 h-4 mr-2" />
            {{ isLoading ? 'Вход...' : 'Войти' }}
          </Button>
          <div class="text-center text-sm text-muted-foreground">
            Нет аккаунта? 
            <NuxtLink to="/register" class="text-primary hover:underline">
              Зарегистрироваться
            </NuxtLink>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>

<style scoped>
@media (max-width: 640px) {
  .max-w-md {
    margin: 0.5rem;
  }
}
</style>