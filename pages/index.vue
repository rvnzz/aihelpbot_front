<script lang="ts" setup>
definePageMeta({
  middleware: ['auth']
})

const router = useRouter()

onMounted(() => {
  router.push('/chat')
})
</script>

<template>
  <div class="h-screen flex items-center justify-center">
    <Icon name="svg-spinners:180-ring" class="w-8 h-8" />
  </div>
</template>