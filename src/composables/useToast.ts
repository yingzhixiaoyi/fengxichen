import { ref } from 'vue'

const message = ref('')
const visible = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null

/** 轻量全局提示（暂未开放等） */
export function useToast() {
  function show(text: string, ms = 1800) {
    message.value = text
    visible.value = true
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      visible.value = false
    }, ms)
  }

  return { message, visible, show }
}
