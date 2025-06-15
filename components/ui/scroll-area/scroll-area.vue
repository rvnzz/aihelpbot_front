<template>
    <div class="relative overflow-hidden">
        <div class="h-full w-full overflow-auto">
            <slot />
        </div>
    </div>
</template>

<script setup lang="ts">
defineOptions({
    name: 'ScrollArea'
})
</script>