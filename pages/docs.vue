<template>
    <div class="container mx-auto py-6 space-y-6">
        <div class="flex justify-between items-center">
            <h1 class="text-2xl font-bold">Документы</h1>

            <div class="flex items-center gap-4">
                <Label
                    class="cursor-pointer inline-flex items-center px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md"
                    for="file-upload">
                    Загрузить файлы
                </Label>
                <input id="file-upload" type="file" multiple class="hidden" @change="handleFileUpload" />
            </div>
        </div>

        <!-- Загрузка -->
        <div v-if="isUploading" class="flex items-center gap-2">
            <Spinner class="w-4 h-4" />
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

        <Table v-else>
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
                    <TableCell>{{ doc.title }}</TableCell>
                    <TableCell>{{ doc.file_type }}</TableCell>
                    <TableCell>{{ formatDate(doc.uploaded_at) }}</TableCell>
                    <TableCell>
                        <div class="flex items-center gap-2">
                            <Button variant="ghost" size="icon" @click="downloadDocument(doc)">
                                <DownloadIcon class="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" @click="deleteDocument(doc)">
                                <TrashIcon class="w-4 h-4" />
                            </Button>
                        </div>
                    </TableCell>
                </TableRow>
            </TableBody>
        </Table>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { Document, UploadError } from '@/api/generated/data-contracts'
import { DownloadIcon, TrashIcon } from 'lucide-vue-next'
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
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'

const { v1: api } = useNuxtApp().$apiService
const { toast } = useToast()

const documents = ref<Document[]>([])
const isLoading = ref(true)
const isUploading = ref(false)
const uploadErrors = ref<UploadError[]>([])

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

// Загрузка файлов
const handleFileUpload = async (event: Event) => {
    const files = (event.target as HTMLInputElement).files
    if (!files?.length) return

    isUploading.value = true
    uploadErrors.value = []

    try {
        const formData = {
            files: Array.from(files)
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
        }
    } catch (error) {
        toast({
            title: 'Ошибка',
            description: 'Не удалось загрузить файлы',
            variant: 'destructive'
        })
    } finally {
        isUploading.value = false
            // Очищаем input
            ; (event.target as HTMLInputElement).value = ''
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

// Удаление документа
const deleteDocument = async (doc: Document) => {
    try {
        await api.deleteDocumentApiV1DocumentsDocumentIdDelete(doc.id)
        documents.value = documents.value.filter(d => d.id !== doc.id)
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
