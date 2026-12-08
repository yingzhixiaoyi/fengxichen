/** 从行传补抽的配偶项 */
export interface SpouseFromResume {
  /** 展示标签：配氏 / 继配 / 续娶 */
  label: string
  value: string
}

/**
 * 【原有备注】兼容旧 WebView：不用 String.matchAll / lookbehind。
 * 【补充说明】在 `extractSpousesFromResume` 内遍历配偶正则命中。
 */
function eachMatch(text: string, re: RegExp, fn: (m: RegExpExecArray) => void) {
  const flags = re.flags.includes('g') ? re.flags : `${re.flags}g`
  const pattern = new RegExp(re.source, flags)
  let m: RegExpExecArray | null
  while ((m = pattern.exec(text))) {
    fn(m)
    if (m[0].length === 0) pattern.lastIndex += 1
  }
}

/**
 * 从行传正文提取配偶信息（配X氏 / 继配 / 娶…）。
 * 用于名录字段缺失时补全。
 */
export function extractSpousesFromResume(resume: string): SpouseFromResume[] {
  const text = (resume || '').trim()
  if (!text) return []

  const found: SpouseFromResume[] = []
  const seen = new Set<string>()

  const push = (label: string, raw: string) => {
    let value = raw.trim()
    if (!value) return
    value = value.replace(/改适$/u, '').trim()
    if (!value || seen.has(value)) return
    seen.add(value)
    found.push({ label, value })
  }

  // 继配X氏
  eachMatch(text, /继配([^，。；\n娶配]{0,24}?氏)/gu, (m) => {
    push('继配', m[1])
  })

  // 配X氏（前一字符不是「继」，避免与继配重复；不用 lookbehind）
  eachMatch(text, /配([^，。；\n娶配]{0,24}?氏)/gu, (m) => {
    const idx = m.index ?? 0
    if (idx > 0 && text.charAt(idx - 1) === '继') return
    push('配氏', m[1])
  })

  // 续娶…
  eachMatch(text, /续娶([^，。；\n]{2,40}?)(?=，生于|，生|。|；|$)/gu, (m) => {
    push('续娶', m[1])
  })

  // 娶…（前一字符不是「续」，避免与续娶重复）
  eachMatch(text, /娶([^，。；\n]{2,40}?)(?=，生于|，生|。|；|$)/gu, (m) => {
    const idx = m.index ?? 0
    if (idx > 0 && text.charAt(idx - 1) === '续') return
    push(found.some((f) => f.label === '配氏') ? '继配' : '配氏', m[1])
  })

  return found
}
