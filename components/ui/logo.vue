<template>
    <NuxtLink to="/chat" class="flex items-center">
        <img v-if="isDark" src="/img/logo_light.svg" alt="AI Help Bot" class="h-8" />
        <img v-else src="/img/logo_dark.svg" alt="AI Help Bot" class="h-8" />
    </NuxtLink>
</template>

<script setup>
const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
</script>