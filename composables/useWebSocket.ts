import { ref } from 'vue'

const activeSocket = ref<WebSocket | null>(null)
const shouldReconnect = ref(true)

export const useWebSocket = () => {
    const closeSocket = () => {
        if (activeSocket.value) {
            shouldReconnect.value = false
            activeSocket.value.close()
            activeSocket.value = null
        }
    }

    const setSocket = (socket: WebSocket) => {
        activeSocket.value = socket
        shouldReconnect.value = true
    }

    return {
        activeSocket,
        closeSocket,
        setSocket,
        shouldReconnect
    }
} 