/**
 * 业务类型聚合出口。
 * 用途：业务侧统一从本文件 `import type`，避免直连 `src/type/<domain>` 深路径。
 * 使用场景：组件 / composable / utils 引用族谱领域类型。
 * 使用说明：新增领域类型先放 `src/type/<domain>.ts`，再在此 re-export。
 * 备注：TS 6 弃用 `baseUrl`+`paths`，本站暂用相对路径 `../type`；Vite `@` 别名仍可用于运行时。
 */
export type {
  Family,
  GenerationFilter,
  GenealogyData,
  GenealogyMeta,
  Person,
  PersonMessage,
  PersonTreeNode,
} from './genealogy'
