<script lang="ts" setup>
definePageMeta({
    middleware: ['guest'],
    title: 'AI Help Bot - Вход в систему'
})

useHead({
  title: 'AI Help Bot - Вход в систему',
  meta: [
    { name: 'description', content: 'Войдите в систему AI Help Bot для доступа к интеллектуальному помощнику' },
    { property: 'og:title', content: 'AI Help Bot - Вход в систему' },
    { property: 'og:description', content: 'Войдите в систему AI Help Bot для доступа к интеллектуальному помощнику' },
    { name: 'twitter:title', content: 'AI Help Bot - Вход в систему' },
    { name: 'twitter:description', content: 'Войдите в систему AI Help Bot для доступа к интеллектуальному помощнику' }
  ]
})

import { useForm } from 'vee-validate'
import * as z from 'zod'
import { toTypedSchema } from '@vee-validate/zod'
import { useToast } from '@/components/ui/toast/use-toast'
import { useAuthStore } from '@/stores/auth'
import { ref, computed } from 'vue'
import { useColorMode } from '@/composables/use-color-mode'

const isLoading = ref(false)

const formSchema = toTypedSchema(z.object({
  email: z.string().email('Некорректный email'),
  password: z.string().min(1, 'Пароль не может быть пустым')
}))

const { handleSubmit } = useForm({
  validationSchema: formSchema,
})

const { toast } = useToast()
const auth = useAuthStore()

const router = useRouter()

const colorMode = useColorMode()
const isDark = computed(() => colorMode.colorMode.value === 'dark')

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
          <FormField v-slot="{ componentField }" name="email">
            <FormItem>
              <FormLabel for="email">Email</FormLabel>
              <FormControl>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="Введите email"
                  required 
                  class="w-full" 
                  v-bind="componentField" 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          </FormField>
          
          <FormField v-slot="{ componentField }" name="password">
            <FormItem>
              <FormLabel for="password">Пароль</FormLabel>
              <FormControl>
                <Input 
                  id="password" 
                  type="password"
                  placeholder="Введите пароль" 
                  required 
                  class="w-full" 
                  v-bind="componentField" 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          </FormField>
          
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