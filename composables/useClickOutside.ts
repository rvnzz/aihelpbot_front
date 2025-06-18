import { onMounted, onUnmounted, Ref } from 'vue'

export function onClickOutside(
  elementRef: Ref<HTMLElement | null>,
  callback: () => void
) {
  const handler = (event: MouseEvent) => {
    if (elementRef.value && !elementRef.value.contains(event.target as Node)) {
      callback()
    }
  }

  onMounted(() => {
    document.addEventListener('click', handler)
  })

  onUnmounted(() => {
    document.removeEventListener('click', handler)
  })
} 