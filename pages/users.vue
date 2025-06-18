<template>
    <div class="container mx-auto px-4 py-8">
        <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
            <h1 class="text-3xl font-bold">Управление менеджерами</h1>
            <Button @click="showAddUserModal = true">
                <Icon name="ph:user-plus-bold" class="w-4 h-4 mr-2" />
                Добавить пользователя
            </Button>
        </div>

        <!-- Таблица пользователей -->
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Роль</TableHead>
                    <TableHead>Действия</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                <TableRow v-for="user in users" :key="user.id">
                    <TableCell>{{ user.id }}</TableCell>
                    <TableCell>{{ user.email }}</TableCell>
                    <TableCell>Менеджер</TableCell>
                    <TableCell>
                        <Button variant="ghost" size="sm" class="text-red-600 hover:text-red-900"
                            @click="deleteUser(user.id)">
                            <Icon name="ph:trash-bold" class="w-4 h-4 mr-2" />
                            Удалить
                        </Button>
                    </TableCell>
                </TableRow>
            </TableBody>
        </Table>

        <!-- Модальное окно для добавления/редактирования пользователя -->
        <Dialog :open="showAddUserModal" @update:open="showAddUserModal = $event">
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {{ editingUser ? 'Редактировать менеджера' : 'Добавить менеджера' }}
                    </DialogTitle>
                    <DialogDescription>
                        Заполните форму для {{ editingUser ? 'редактирования' : 'добавления' }} менеджера
                    </DialogDescription>
                </DialogHeader>
                <form @submit.prevent="saveUser" class="space-y-4">
                    <div class="space-y-2">
                        <Label for="email">Email</Label>
                        <Input id="email" v-model="userForm.email" type="email" />
                    </div>
                    <div class="space-y-2">
                        <Label for="password">Пароль</Label>
                        <Input id="password" v-model="userForm.password" type="password" :required="!editingUser" />
                    </div>
                    <div class="space-y-2">
                        <Label for="role">Роль</Label>
                        <Select v-model="userForm.role" disabled>
                            <SelectTrigger>
                                <SelectValue placeholder="Менеджер" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="manager">Менеджер</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" @click="showAddUserModal = false" class="mb-2 sm:mb-0">
                            <Icon name="ph:x-bold" class="w-4 h-4 mr-2" />
                            Отмена
                        </Button>
                        <Button type="submit">
                            <Icon name="ph:check-bold" class="w-4 h-4 mr-2" />
                            Сохранить
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    </div>
</template>

<script setup>
definePageMeta({
    middleware: ['auth'],
    title: 'AI Help Bot - Управление пользователями'
})

useHead({
  title: 'AI Help Bot - Управление пользователями',
  meta: [
    { name: 'description', content: 'Управление менеджерами и пользователями системы AI Help Bot' },
    { property: 'og:title', content: 'AI Help Bot - Управление пользователями' },
    { property: 'og:description', content: 'Управление менеджерами и пользователями системы AI Help Bot' },
    { name: 'twitter:title', content: 'AI Help Bot - Управление пользователями' },
    { name: 'twitter:description', content: 'Управление менеджерами и пользователями системы AI Help Bot' }
  ]
})

import { ref, onMounted } from 'vue'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'

const users = ref([])
const showAddUserModal = ref(false)
const editingUser = ref(null)
const userForm = ref({
    email: '',
    password: '',
    role: 'manager'
})

// Загрузка пользователей
const fetchUsers = async () => {
    try {
        const { $apiService } = useNuxtApp()
        const response = await $apiService.v1.readUsersApiV1UsersUsersGet()
        users.value = response.filter(user => user.role === 'manager')
    } catch (error) {
        console.error('Ошибка при загрузке менеджеров:', error)
    }
}

// Удаление пользователя
const deleteUser = async (userId) => {
    if (confirm('Вы уверены, что хотите удалить этого менеджера?')) {
        try {
            const { $apiService } = useNuxtApp()
            await $apiService.v1.deleteManagerApiV1UsersManagersManagerIdDelete(userId)
            users.value = users.value.filter(user => user.id !== userId)
        } catch (error) {
            console.error('Ошибка при удалении менеджера:', error)
        }
    }
}

// Сохранение пользователя
const saveUser = async () => {
    try {
        const { $apiService } = useNuxtApp()
        const response = await $apiService.v1.createManagerApiV1UsersManagersPost(userForm.value)
        const newUser = {
            id: users.value.length + 1,
            ...userForm.value
        }
        users.value.push(newUser)
        showAddUserModal.value = false
        userForm.value = { email: '', password: '', role: 'manager' }
    } catch (error) {
        console.error('Ошибка при сохранении менеджера:', error)
    }
}

onMounted(() => {
    fetchUsers()
})
</script>