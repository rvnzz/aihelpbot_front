<template>
    <div class="container mx-auto py-6 space-y-6 px-4">
        <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
            <h1 class="text-3xl font-bold">Документы</h1>

            <Button @click="showUploadDialog = true" class="w-full sm:w-auto">
                <Icon name="ph:upload-simple-bold" class="w-4 h-4 mr-2" />
                Загрузить файлы
            </Button>
        </div>

        <!-- Диалог загрузки -->
        <Dialog v-model:open="showUploadDialog">
            <DialogContent class="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Загрузка документов</DialogTitle>
                    <DialogDescription>
                        Выберите файлы для загрузки. Поддерживаются документы в форматах Markdown.
                    </DialogDescription>
                </DialogHeader>

                <div class="grid gap-4 py-4">
                    <div class="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-primary transition-colors"
                        @click="triggerFileInput" @dragover.prevent @drop.prevent="handleDrop">
                        <input ref="fileInput" type="file" multiple class="hidden" @change="handleFileUpload"
                            accept=".md" />
                        <Icon name="ph:upload-simple-bold" class="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                        <p class="text-sm text-muted-foreground">
                            Перетащите файлы сюда или нажмите для выбора
                        </p>
                    </div>

                    <!-- Список выбранных файлов -->
                    <div v-if="selectedFiles.length" class="space-y-2">
                        <div v-for="(file, index) in selectedFiles" :key="index"
                            class="flex items-center justify-between p-2 bg-muted rounded-md">
                            <div class="flex items-center gap-2 min-w-0">
                                <Icon name="ph:file-text-bold" class="w-4 h-4 flex-shrink-0" />
                                <span class="text-sm truncate">{{ file.name }}</span>
                            </div>
                            <Button variant="ghost" size="icon" @click="removeFile(index)" class="flex-shrink-0">
                                <Icon name="ph:x-circle-bold" class="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </div>

                <DialogFooter class="flex-col sm:flex-row gap-2">
                    <Button variant="outline" @click="showUploadDialog = false" class="w-full sm:w-auto">
                        <Icon name="ph:x-bold" class="w-4 h-4 mr-2" />
                        Отмена
                    </Button>
                    <Button :disabled="!selectedFiles.length || isUploading" @click="uploadFiles"
                        class="w-full sm:w-auto">
                        <Icon v-if="isUploading" name="svg-spinners:180-ring" class="w-4 h-4 mr-2" />
                        <Icon v-else name="ph:upload-simple-bold" class="w-4 h-4 mr-2" />
                        {{ isUploading ? 'Загрузка...' : 'Загрузить' }}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

        <!-- Диалог подтверждения удаления -->
        <Dialog v-model:open="showDeleteDialog">
            <DialogContent class="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Подтверждение удаления</DialogTitle>
                    <DialogDescription>
                        Вы уверены, что хотите удалить документ "{{ documentToDelete?.title }}"?
                        Это действие нельзя отменить.
                    </DialogDescription>
                </DialogHeader>

                <DialogFooter class="flex-col sm:flex-row gap-2">
                    <Button variant="outline" @click="showDeleteDialog = false" class="w-full sm:w-auto">
                        <Icon name="ph:x-bold" class="w-4 h-4 mr-2" />
                        Отмена
                    </Button>
                    <Button variant="destructive" @click="confirmDelete" class="w-full sm:w-auto">
                        <Icon name="ph:trash-bold" class="w-4 h-4 mr-2" />
                        Удалить
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

        <!-- Загрузка -->
        <div v-if="isUploading" class="flex items-center gap-2">
            <Icon name="svg-spinners:180-ring" class="w-4 h-4" />
            <span>Загрузка файлов...</span>
        </div>

        <!-- Ошибки загрузки -->
        <Alert v-if="uploadErrors.length" variant="destructive">
            <AlertTitle>Ошибки загрузки:</AlertTitle>
            <AlertDescription>
                <ul class="list-disc pl-4">
                    <li v-for="error in uploadErrors" :key="error.filename">
                        {{ error.filename }}: {{ error.error }}
                    </li>
                </ul>
            </AlertDescription>
        </Alert>

        <!-- Список документов -->
        <div v-if="isLoading">
            <Skeleton class="h-12 mb-2" v-for="n in 3" :key="n" />
        </div>

        <div v-else-if="documents.length === 0" class="text-center py-12 text-muted-foreground">
            Нет загруженных документов
        </div>

        <div v-else class="overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Название</TableHead>
                        <TableHead>Тип файла</TableHead>
                        <TableHead>Дата загрузки</TableHead>
                        <TableHead class="w-[100px]">Действия</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <TableRow v-for="doc in documents" :key="doc.id">
                        <TableCell class="max-w-[200px] truncate">{{ doc.title }}</TableCell>
                        <TableCell>{{ doc.file_type }}</TableCell>
                        <TableCell>{{ formatDate(doc.uploaded_at) }}</TableCell>
                        <TableCell>
                            <div class="flex items-center gap-2">
                                <Button variant="ghost" size="icon" @click="downloadDocument(doc)">
                                    <Icon name="ph:download-bold" class="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="icon" @click="showDeleteConfirmation(doc)">
                                    <Icon name="ph:trash-bold" class="w-4 h-4" />
                                </Button>
                            </div>
                        </TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </div>
    </div>
</template>

<script setup lang="ts">
definePageMeta({
    middleware: ['auth'],
    title: 'AI Help Bot - Документы'
})

useHead({
  title: 'AI Help Bot - Документы',
  meta: [
    { name: 'description', content: 'Управление документами и файлами в системе AI Help Bot' },
    { property: 'og:title', content: 'AI Help Bot - Документы' },
    { property: 'og:description', content: 'Управление документами и файлами в системе AI Help Bot' },
    { name: 'twitter:title', content: 'AI Help Bot - Документы' },
    { name: 'twitter:description', content: 'Управление документами и файлами в системе AI Help Bot' }
  ]
})

import { ref, onMounted } from 'vue'
import type { Document, UploadError } from '@/api/generated/data-contracts'
import { useToast } from '@/components/ui/toast/use-toast'
import {
    Table,
    TableHeader,
    TableBody,
    TableHead,
    TableRow,
    TableCell
} from '@/components/ui/table'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'

const { v1: api } = useNuxtApp().$apiService
const { toast } = useToast()

const documents = ref<Document[]>([])
const isLoading = ref(true)
const isUploading = ref(false)
const uploadErrors = ref<UploadError[]>([])
const showUploadDialog = ref(false)
const showDeleteDialog = ref(false)
const selectedFiles = ref<File[]>([])
const fileInput = ref<HTMLInputElement | null>(null)
const documentToDelete = ref<Document | null>(null)

// Загрузка списка документов
const fetchDocuments = async () => {
    try {
        documents.value = await api.readDocumentsApiV1DocumentsGet()
    } catch (error) {
        toast({
            title: 'Ошибка',
            description: 'Не удалось загрузить список документов',
            variant: 'destructive'
        })
    } finally {
        isLoading.value = false
    }
}

// Обработка выбора файлов
const handleFileUpload = (event: Event) => {
    const files = (event.target as HTMLInputElement).files
    if (!files?.length) return
    selectedFiles.value = [...selectedFiles.value, ...Array.from(files)]
}

// Обработка drag & drop
const handleDrop = (event: DragEvent) => {
    const files = event.dataTransfer?.files
    if (!files?.length) return
    selectedFiles.value = [...selectedFiles.value, ...Array.from(files)]
}

// Удаление файла из списка
const removeFile = (index: number) => {
    selectedFiles.value = selectedFiles.value.filter((_, i) => i !== index)
}

// Открытие диалога выбора файлов
const triggerFileInput = () => {
    fileInput.value?.click()
}

// Загрузка файлов
const uploadFiles = async () => {
    if (!selectedFiles.value.length) return

    isUploading.value = true
    uploadErrors.value = []

    try {
        const formData = {
            files: selectedFiles.value
        }

        const result = await api.createDocumentsApiV1DocumentsUploadPost(formData)

        if (result.errors.length) {
            uploadErrors.value = result.errors
        }

        if (result.success.length) {
            toast({
                title: 'Успешно',
                description: 'Файлы успешно загружены'
            })
            await fetchDocuments()
            showUploadDialog.value = false
            selectedFiles.value = []
        }
    } catch (error) {
        toast({
            title: 'Ошибка',
            description: 'Не удалось загрузить файлы',
            variant: 'destructive'
        })
    } finally {
        isUploading.value = false
    }
}

// Показать диалог подтверждения удаления
const showDeleteConfirmation = (doc: Document) => {
    documentToDelete.value = doc
    showDeleteDialog.value = true
}

// Подтверждение удаления
const confirmDelete = async () => {
    if (!documentToDelete.value) return

    try {
        await api.deleteDocumentApiV1DocumentsDocumentIdDelete(documentToDelete.value.id)
        documents.value = documents.value.filter(d => d.id !== documentToDelete.value?.id)
        toast({
            title: 'Успешно',
            description: 'Документ удален'
        })
    } catch (error) {
        toast({
            title: 'Ошибка',
            description: 'Не удалось удалить документ',
            variant: 'destructive'
        })
    } finally {
        showDeleteDialog.value = false
        documentToDelete.value = null
    }
}

// Скачивание документа
const downloadDocument = async (doc: Document) => {
    try {
        const response = await api.downloadDocumentApiV1DocumentsDownloadDocumentIdGet(doc.id)

        // Создаем ссылку для скачивания
        const url = window.URL.createObjectURL(new Blob([response]))
        const link = document.createElement('a')
        link.href = url
        link.setAttribute('download', doc.title)
        document.body.appendChild(link)
        link.click()
        link.remove()
    } catch (error) {
        toast({
            title: 'Ошибка',
            description: 'Не удалось скачать файл',
            variant: 'destructive'
        })
    }
}

// Форматирование даты
const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('ru-RU', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    })
}

onMounted(() => {
    fetchDocuments()
})
</script>
