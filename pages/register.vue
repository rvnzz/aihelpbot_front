<script lang="ts" setup>
definePageMeta({
    middleware: ['guest']
})

import { useForm } from 'vee-validate'
import * as z from 'zod'
import { toTypedSchema } from '@vee-validate/zod'
import { useToast } from '@/components/ui/toast/use-toast'
import { useAuthStore } from '@/stores/auth'
import { computed } from 'vue'
import { useColorMode } from '@/composables/use-color-mode'

const form = useForm({
    validationSchema: toTypedSchema(z.object({
        email: z.string().email('Некорректный email'),
        password: z.string()
            .min(1, 'Пароль не может быть пустым'),
        confirmPassword: z.string(),
    }).refine((data) => data.password === data.confirmPassword, {
        message: "Пароли не совпадают",
        path: ["confirmPassword"]
    })),
    initialValues: {
        email: '',
        password: '',
        confirmPassword: '',
    }
})

const { toast } = useToast()
const auth = useAuthStore()
const { handleSubmit } = form

const router = useRouter()

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')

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
                    <div class="space-y-2">
                        <Label for="email">Email</Label>
                        <Input id="email" type="email" name="email" :model-value="form.values.email"
                            @update:model-value="form.setFieldValue('email', String($event))"
                            placeholder="name@example.com" class="w-full" />
                        <span v-if="form.errors.email" class="text-sm text-destructive">
                            {{ form.errors.email }}
                        </span>
                    </div>

                    <div class="space-y-2">
                        <Label for="password">Пароль</Label>
                        <Input id="password" type="password" name="password" :model-value="form.values.password"
                            @update:model-value="form.setFieldValue('password', String($event))" 
                            class="w-full" />
                        <span v-if="form.errors.password" class="text-sm text-destructive">
                            {{ form.errors.password }}
                        </span>
                    </div>

                    <div class="space-y-2">
                        <Label for="confirmPassword">Подтверждение пароля</Label>
                        <Input id="confirmPassword" type="password" name="confirmPassword"
                            :model-value="form.values.confirmPassword"
                            @update:model-value="form.setFieldValue('confirmPassword', String($event))" 
                            class="w-full" />
                        <span v-if="form.errors.confirmPassword" class="text-sm text-destructive">
                            {{ form.errors.confirmPassword }}
                        </span>
                    </div>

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