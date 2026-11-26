import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// 对齐 wujie_mono / @yingzhixiaoyi/vite-config：语法降到 es2015，
// 不使用 @vitejs/plugin-legacy（其 import.meta.resolve 探测会在微信等 WebView 直接抛错）。
export default defineConfig({
  // 相对路径，避免微信/部分 WebView 对绝对 /assets 解析异常
  base: './',
  plugins: [
    vue(),
    {
      name: 'mobile-boot-harden',
      transformIndexHtml: {
        order: 'post',
        handler(html) {
          // 同源场景去掉 crossorigin
          let out = html.replace(/\s+crossorigin(="[^"]*")?/g, '')

          // 启动失败/超时提示，方便手机端排查
          if (!out.includes('id="boot-watchdog"')) {
            out = out.replace(
              '</body>',
              `<script id="boot-watchdog">
(function(){
  var boot = document.getElementById('app-boot');
  if (!boot) return;
  var done = false;
  window.addEventListener('error', function(e){
    if (done || !boot) return;
    boot.innerHTML = '启动失败：' + (e && e.message ? e.message : '脚本错误') + '<br/>请刷新重试';
  });
  window.addEventListener('unhandledrejection', function(e){
    if (done || !boot) return;
    var msg = (e && e.reason && (e.reason.message || e.reason)) || '未知错误';
    boot.innerHTML = '启动失败：' + msg + '<br/>请刷新重试';
  });
  var obs = new MutationObserver(function(){
    if (!document.getElementById('app-boot')) { done = true; obs.disconnect(); }
  });
  obs.observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
  setTimeout(function(){
    if (done || !document.getElementById('app-boot')) return;
    boot.innerHTML = '启动超时，脚本未能加载。<br/>请检查网络后刷新，或换浏览器打开';
  }, 12000);
})();
</script>
</body>`,
            )
          }

          return out
        },
      },
    },
  ],
  build: {
    target: 'es2015',
    cssTarget: 'chrome61',
    modulePreload: false,
  },
})
