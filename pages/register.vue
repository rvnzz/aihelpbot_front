<script lang="ts" setup>
definePageMeta({
    middleware: ['guest']
})

import { useForm } from 'vee-validate'
import * as z from 'zod'
import { toTypedSchema } from '@vee-validate/zod'
import { useToast } from '@/components/ui/toast/use-toast'
import { useAuthStore } from '@/stores/auth'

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
    <FormCard title="Регистрация" description="Создайте новую учетную запись" submit-text="Зарегистрироваться"
        width="w-[600px]">
        <form @submit="onSubmit">
            <div class="grid gap-4">
                <div class="grid gap-2">
                    <Label for="email">Email</Label>
                    <Input id="email" type="email" name="email" :model-value="form.values.email"
                        @update:model-value="form.setFieldValue('email', String($event))"
                        placeholder="name@example.com" />
                    <span class="text-sm text-red-500 min-h-[20px]">
                        {{ form.errors.value.email }}
                    </span>
                </div>

                <div class="grid gap-2">
                    <Label for="password">Пароль</Label>
                    <Input id="password" type="password" name="password" :model-value="form.values.password"
                        @update:model-value="form.setFieldValue('password', String($event))" />
                    <span class="text-sm text-red-500 min-h-[20px]">
                        {{ form.errors.value.password }}
                    </span>
                </div>

                <div class="grid gap-2">
                    <Label for="confirmPassword">Подтверждение пароля</Label>
                    <Input id="confirmPassword" type="password" name="confirmPassword"
                        :model-value="form.values.confirmPassword"
                        @update:model-value="form.setFieldValue('confirmPassword', String($event))" />
                    <span class="text-sm text-red-500 min-h-[20px]">
                        {{ form.errors.value.confirmPassword }}
                    </span>
                </div>

                <Button type="submit" class="w-full">
                    <Icon name="ph:user-plus-bold" class="w-4 h-4 mr-2" />
                    Зарегистрироваться
                </Button>
            </div>
        </form>
    </FormCard>
</template>

<style></style>