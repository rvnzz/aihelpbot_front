<script lang="ts" setup>
interface Props {
    title: string
    description?: string
    submitText: string
    width?: string
}

const props = withDefaults(defineProps<Props>(), {
    width: 'w-[400px]'
})

defineSlots<{
    default: (props: {}) => any
}>()
</script>

<template>
    <div class="flex min-h-screen items-center justify-center ">
        <Card :class="width">
            <CardHeader>
                <CardTitle>{{ title }}</CardTitle>
                <CardDescription v-if="description">
                    {{ description }}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <slot />
            </CardContent>
        </Card>
    </div>
</template>

<style>
html {
    overflow: hidden;
}
</style>
