import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import { createBaseConfig } from '@yingzhixiaoyi/vite-config'

/**
 * 对齐 figgie：独立站内连 @yingzhixiaoyi/vite-config（含版本检测），无 getSubApp / wujie。
 * 保留 base:'./'、微信 WebView boot 加固、es2015。
 */
const firstLoadingStyle = `<style name="firstLoadingStyle">
.firstLoadingBody{position:fixed;inset:0;background:#f7f1e8;z-index:1}
#firstLoading{position:absolute;top:50%;left:50%;width:120px;height:20px;margin:-10px 0 0 -60px}
#firstLoading div{float:left;width:20px;height:20px;margin-right:13.33px;border-radius:50%;animation:firstLoadingPulse 1.2s ease-in-out infinite;opacity:.35}
#firstLoading div:nth-child(1){background:#c4a574;animation-delay:0s}
#firstLoading div:nth-child(2){background:#a8885a;animation-delay:.15s}
#firstLoading div:nth-child(3){background:#8a6b3d;animation-delay:.3s}
#firstLoading div:nth-child(4){background:#6b542e;margin-right:0;animation-delay:.45s}
@keyframes firstLoadingPulse{0%,100%{opacity:.35;transform:translateY(0) scale(.8)}50%{opacity:1;transform:translateY(-6px) scale(1)}}
</style>`

const base = createBaseConfig({
  port: 5173,
  host: '0.0.0.0',
  title: '南昌庄江西樟树峰溪陈氏族谱',
  enableCors: false,
  firstLoadingStyle,
  customPlugins: [
    {
      name: 'mobile-boot-harden',
      transformIndexHtml: {
        order: 'post' as const,
        handler(html: string) {
          let out = html.replace(/\s+crossorigin(="[^"]*")?/g, '')
          if (!out.includes('id="boot-watchdog"')) {
            out = out.replace(
              '</body>',
              `<script id="boot-watchdog">
(function(){
  var boot = document.getElementById('firstLoadingBody') || document.getElementById('firstLoading');
  if (!boot) return;
  var done = false;
  window.addEventListener('error', function(e){
    if (done || !boot) return;
    boot.innerHTML = '<div style="padding:48px 20px;text-align:center;color:#a33;line-height:1.6;font-size:15px;">启动失败：' + (e && e.message ? e.message : '脚本错误') + '<br/>请刷新重试</div>';
  });
  window.addEventListener('unhandledrejection', function(e){
    if (done || !boot) return;
    var msg = (e && e.reason && (e.reason.message || e.reason)) || '未知错误';
    boot.innerHTML = '<div style="padding:48px 20px;text-align:center;color:#a33;line-height:1.6;font-size:15px;">启动失败：' + msg + '<br/>请刷新重试</div>';
  });
  var obs = new MutationObserver(function(){
    if (!document.getElementById('firstLoadingBody') && !document.getElementById('firstLoading')) {
      done = true; obs.disconnect();
    }
  });
  obs.observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
  setTimeout(function(){
    if (done || (!document.getElementById('firstLoadingBody') && !document.getElementById('firstLoading'))) return;
    boot.innerHTML = '<div style="padding:48px 20px;text-align:center;color:#5c4a36;line-height:1.6;font-size:15px;">启动超时，脚本未能加载。<br/>请检查网络后刷新，或换浏览器打开</div>';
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
})

export default defineConfig({
  ...base,
  // 相对路径，避免微信/部分 WebView 对绝对 /assets 解析异常
  base: './',
  resolve: {
    ...base.resolve,
    alias: {
      ...(base.resolve as { alias?: Record<string, string> })?.alias,
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    ...base.build,
    // 覆盖基线 cssTarget（ie11），对齐本项目微信 WebView 目标
    cssTarget: 'chrome61',
    modulePreload: false,
  },
})
