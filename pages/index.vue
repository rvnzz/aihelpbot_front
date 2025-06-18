<script lang="ts" setup>
definePageMeta({
  middleware: ['auth'],
  title: 'AI Help Bot - Главная'
})

useHead({
  title: 'AI Help Bot - Главная',
  meta: [
    { name: 'description', content: 'AI Help Bot - интеллектуальный помощник для решения ваших задач' },
    { property: 'og:title', content: 'AI Help Bot - Главная' },
    { property: 'og:description', content: 'AI Help Bot - интеллектуальный помощник для решения ваших задач' },
    { name: 'twitter:title', content: 'AI Help Bot - Главная' },
    { name: 'twitter:description', content: 'AI Help Bot - интеллектуальный помощник для решения ваших задач' }
  ]
})

const router = useRouter()
router.push('/chat')
</script>

<template>
  <div class="h-screen flex items-center justify-center">
    <Icon name="svg-spinners:180-ring" class="w-8 h-8" />
  </div>
</template>