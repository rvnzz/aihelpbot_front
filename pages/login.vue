<script lang="ts" setup>
definePageMeta({
    middleware: ['guest']
})

import { useForm } from 'vee-validate'
import * as z from 'zod'
import { toTypedSchema } from '@vee-validate/zod'
import { useToast } from '@/components/ui/toast/use-toast'
import { useAuthStore } from '@/stores/auth'
import { ref } from 'vue'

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
  <div class="min-h-screen flex items-center justify-center p-4">
    <Card class="w-full max-w-md">
      <CardHeader>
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
              required />
          </div>
          <div class="space-y-2">
            <Label for="password">Пароль</Label>
            <Input id="password" :model-value="form.values.password"
              @update:model-value="form.setFieldValue('password', String($event))" type="password"
              placeholder="Введите пароль" required />
          </div>
          <Button type="submit" class="w-full" :disabled="isLoading">
            <Icon v-if="isLoading" name="svg-spinners:180-ring" class="w-4 h-4 mr-2" />
            <Icon v-else name="ph:sign-in-bold" class="w-4 h-4 mr-2" />
            {{ isLoading ? 'Вход...' : 'Войти' }}
          </Button>
        </form>
      </CardContent>
    </Card>
  </div>
</template>

<style></style>