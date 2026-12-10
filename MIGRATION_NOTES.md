# fengxichen 规则对齐说明

独立静态族谱站（形态接近 **mobile-tab**：`App.vue` + `AppTabBar`，无 vue-router 底栏路由表）。

## 正式访问地址

线上正式环境：**https://fengxichen.jxzs.workers.dev/**（Cloudflare Workers 托管，详见根目录 `README.md`）。

## 已对齐

- Vite 基线：`@yingzhixiaoyi/vite-config` 的 `createBaseConfig`（含版本检测）
- 样式入口：`style-base` / `ui` / `virtual:uno.css` + 本站 `unocss.config.ts` theme
- 类型出口：`src/type/index.ts`（原 `src/types` 已收敛；业务侧 `import type` 自 `../type`，因 TS 6 弃用 `baseUrl`/`paths`）
- 族谱页超 400 行：逻辑抽到 `composables/useGenealogyWorkspace.ts` + `GenealogySearchPanel` / `GenealogyViewBar`
- 禁用 CSS `gap`：`src` 内 scoped CSS 已改为兄弟 margin / wrap 子项外边距（兼容 chrome61 / 旧 WebView）
- 全站字号：`src/style.css` 的 `--fx-font-scale`（默认 `1.15`）；组件内 `font-size: calc(Npx * var(--fx-font-scale))`

## 明确豁免 / 待续

### Teleport to="body"

`AppToast`、`DropdownSelect`、`FamilySwitcher` 使用 `<Teleport to="body">`，以便盖过底栏/侧栏叠层。本站无 `show_popup` / `pop_components` 弹窗栈；保留现状。

### formatGeneratedDts

`src/auto-imports.d.ts`、`src/components.d.ts` 由 unplugin 生成。`@justin/vite-plugins` 未发布到公共 npm（仅 monorepo 内包），本站暂无法接入 `formatGeneratedDts`。禁止手改生成文件；待包可安装后再补。

### 静态 JSON fetch（非业务 HTTP）

`useGenealogy.ts` 用 `fetch` 拉取 `public/data/genealogy.json`（同源静态资源 + 进度条），不是后端 `/api`。不适用「业务接口进 `src/api`」；若二期接审核流再收敛到 `src/api`。

### i18n / Store / wujie / .env

本站为静态单页 mock 数据，无 Pinia 业务 store、无 wujie、无多语言 JSON、无已提交 `.env`；相关检测项标记为不适用。

### 壳层与 monorepo 骨架差异

独立站暂未建 `src/plugin/index.ts`、`src/views/home`、`loadResource.ts` 等 monorepo 子应用骨架；入口保持 `main.ts` 直挂 `App`。与 figgie 独立站对齐，不在本轮机械补空壳。

### 声明级备注 / 模板 DOM 注释

已按 `pages/` → `composables/` → `utils/` → `App/main/mock` → `components/` 补声明备注与主要 DOM「用途」注释。`defineProps` / `defineEmits` / 循环局部变量按规则豁免。极深层 PersonCard / DropdownSelect 模板子节点若仍有个别未标「用途」，以结构块注释为准，不阻塞本轮。
