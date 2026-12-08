import { createApp } from 'vue'
import '@yingzhixiaoyi/style-base/style.base.css'
import '@yingzhixiaoyi/ui/dist/ui.css'
import 'virtual:uno.css'
import './style.css'
import App from './App.vue'

/** 对齐 @yingzhixiaoyi/vite-config（hiddenDefaultNotification）+ vue-app-core：检测到新构建后整页刷新。 */
document.body.addEventListener('plugin_web_update_notice', () => {
  window.location.reload()
})

/**
 * 用途：挂载失败时把错误写进 #app，避免白屏。
 * 使用场景：window error / unhandledrejection / createApp 抛错。
 */
function showBootError(message: string) {
  const root = document.getElementById('app')
  if (!root) return
  root.innerHTML = `<div style="padding:48px 20px;text-align:center;color:#a33;line-height:1.6;font-size:15px;">
    <p style="margin:0 0 8px;font-weight:600;">页面启动失败</p>
    <p style="margin:0;color:#5c4a36;word-break:break-all;">${message}</p>
    <p style="margin:16px 0 0;">
      <button type="button" onclick="location.reload()" style="padding:8px 16px;border:0;border-radius:8px;background:#6b542e;color:#fff;">刷新重试</button>
    </p>
  </div>`
}

window.addEventListener('error', (event) => {
  const msg = event.message || String(event.error || '未知错误')
  if (/import\.meta\.resolve|vite: loading legacy/i.test(msg)) return
  showBootError(msg)
})

window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason
  const msg = reason instanceof Error ? reason.message : String(reason || '未知异步错误')
  if (/import\.meta\.resolve|vite: loading legacy/i.test(msg)) return
  showBootError(msg)
})

try {
  createApp(App).mount('#app')
} catch (e) {
  showBootError(e instanceof Error ? e.message : String(e))
}
