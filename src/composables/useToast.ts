import { ref } from 'vue'

/** 当前提示文案；由 AppToast 展示。 */
const message = ref('')
/** 提示是否可见。 */
const visible = ref(false)
/** 自动隐藏定时器；重复 show 时重置。 */
let timer: ReturnType<typeof setTimeout> | null = null

/**
 * 轻量全局提示（「暂未开放」等）。
 * 使用场景：HomePage「全部事件」等无路由占位；模板侧由 `AppToast` 读 `message`/`visible`。
 * 使用说明：模块级单例状态，多处 `useToast()` 共享同一条提示。
 */
export function useToast() {
  /**
   * 用途：展示一条短暂提示。
   * 使用说明：默认 1800ms 后隐藏；连续调用会刷新文案并重置计时。
   */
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
