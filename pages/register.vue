<script lang="ts" setup>
definePageMeta({
    middleware: ['guest'],
    title: 'AI Help Bot - Регистрация'
})

useHead({
  title: 'AI Help Bot - Регистрация',
  meta: [
    { name: 'description', content: 'Зарегистрируйтесь в системе AI Help Bot для создания новой учетной записи' },
    { property: 'og:title', content: 'AI Help Bot - Регистрация' },
    { property: 'og:description', content: 'Зарегистрируйтесь в системе AI Help Bot для создания новой учетной записи' },
    { name: 'twitter:title', content: 'AI Help Bot - Регистрация' },
    { name: 'twitter:description', content: 'Зарегистрируйтесь в системе AI Help Bot для создания новой учетной записи' }
  ]
})

import { useForm } from 'vee-validate'
import * as z from 'zod'
import { toTypedSchema } from '@vee-validate/zod'
import { useToast } from '@/components/ui/toast/use-toast'
import { useAuthStore } from '@/stores/auth'
import { computed } from 'vue'
import { useColorMode } from '@/composables/use-color-mode'

const formSchema = toTypedSchema(z.object({
    email: z.string().email('Некорректный email'),
    password: z.string()
        .min(1, 'Пароль не может быть пустым'),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Пароли не совпадают",
    path: ["confirmPassword"]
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
    try {
        const { $apiService } = useNuxtApp()
        const response = await $apiService.v1.registerApiV1RegisterPost({
            email: values.email,
            password: values.password,
        })

        auth.setToken(response.access_token)

        toast({
            title: 'Успешная регистрация',
            description: 'Вы успешно зарегистрировались в системе',
            variant: 'default'
        })
        router.push('/')
    } catch (error) {
        console.error('Ошибка регистрации:', error)
        toast({
            title: 'Ошибка регистрации',
            description: 'Не удалось зарегистрировать пользователя',
            variant: 'destructive'
        })
    }
})
</script>

<template>
    <div class="h-full flex items-center justify-center p-4 bg-background">
        <Card class="w-full max-w-md mx-auto">
            <CardHeader class="space-y-2">
                <CardTitle class="text-2xl text-center">Регистрация</CardTitle>
                <CardDescription class="text-center">
                    Создайте новую учетную запись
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
                                    placeholder="name@example.com" 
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
                                    class="w-full" 
                                    v-bind="componentField" 
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    </FormField>

                    <FormField v-slot="{ componentField }" name="confirmPassword">
                        <FormItem>
                            <FormLabel for="confirmPassword">Подтверждение пароля</FormLabel>
                            <FormControl>
                                <Input 
                                    id="confirmPassword" 
                                    type="password" 
                                    class="w-full" 
                                    v-bind="componentField" 
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    </FormField>

                    <Button type="submit" class="w-full">
                        <Icon name="ph:user-plus-bold" class="w-4 h-4 mr-2" />
                        Зарегистрироваться
                    </Button>

                    <div class="text-center text-sm text-muted-foreground">
                        Уже есть аккаунт? 
                        <NuxtLink to="/login" class="text-primary hover:underline">
                            Войти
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