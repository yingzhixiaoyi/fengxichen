import { baseUnoConfig } from '@yingzhixiaoyi/unocss-config'
import { defineConfig } from 'unocss'

/** 对齐 figgie：在 @yingzhixiaoyi/unocss-config 之上扩展本站主题 token。 */
export default defineConfig({
  ...baseUnoConfig,
  theme: {
    ...(baseUnoConfig as { theme?: Record<string, unknown> }).theme,
    colors: {
      ...((baseUnoConfig as { theme?: { colors?: Record<string, unknown> } }).theme?.colors ?? {}),
      fx: {
        ink: '#2c2418',
        muted: '#8a7760',
        clay: '#5c4a36',
        accent: '#6b542e',
        bg: '#f7f1e8',
        card: '#fffaf3',
        line: '#e6d9c8',
      },
    },
  },
})
