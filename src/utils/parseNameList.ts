import { extractSpousesFromResume } from './extractSpouse'

/** 名录字段：谱名 / 字 / 号 / 配氏（及继配等） */
export interface NameListField {
  label: string
  value: string
}

/** 用途：判断名录片段是否以「氏」结尾（配氏/继配启发式）。 */
function isShi(text: string): boolean {
  return /氏$/.test(text)
}

/**
 * 把源站 cpsnnamelist 解析成带标签的字段。
 * 常见形态：
 * - 2：谱名, 字
 * - 3：谱名, 字, 配氏
 * - 4：谱名, 字, 号, 配氏 或 谱名, 字, 配氏, 继配
 * - 5：谱名, 名, 字, 号, 配氏
 */
export function parseNameList(nameList: string, fallbackName = ''): NameListField[] {
  const parts = nameList.split(',').map((s) => s.trim())
  while (parts.length > 1 && parts[parts.length - 1] === '') parts.pop()

  if (parts.length === 0) {
    return fallbackName ? [{ label: '谱名', value: fallbackName }] : []
  }

  const get = (i: number) => parts[i] ?? ''

  if (parts.length === 1) {
    return [{ label: '谱名', value: get(0) || fallbackName }]
  }

  if (parts.length === 2) {
    return [
      { label: '谱名', value: get(0) || fallbackName },
      { label: '字', value: get(1) },
    ]
  }

  if (parts.length === 3) {
    return [
      { label: '谱名', value: get(0) || fallbackName },
      { label: '字', value: get(1) },
      { label: '配氏', value: get(2) },
    ]
  }

  if (parts.length === 4) {
    // 第三段像配氏 → 双配；否则按 字/号/配氏
    if (isShi(get(2))) {
      return [
        { label: '谱名', value: get(0) || fallbackName },
        { label: '字', value: get(1) },
        { label: '配氏', value: get(2) },
        { label: '继配', value: get(3) },
      ]
    }
    return [
      { label: '谱名', value: get(0) || fallbackName },
      { label: '字', value: get(1) },
      { label: '号', value: get(2) },
      { label: '配氏', value: get(3) },
    ]
  }

  // 5+：谱名 + 中间别称 + 末尾若为氏则配氏
  const fields: NameListField[] = [{ label: '谱名', value: get(0) || fallbackName }]
  const middle = parts.slice(1)
  const last = middle[middle.length - 1] ?? ''
  if (isShi(last)) {
    const aliases = middle.slice(0, -1)
    const aliasLabels = ['名', '字', '号', '别称']
    aliases.forEach((v, i) => {
      fields.push({ label: aliasLabels[i] ?? `别称${i + 1}`, value: v })
    })
    fields.push({ label: '配氏', value: last })
  } else {
    const aliasLabels = ['字', '号', '别称']
    middle.forEach((v, i) => {
      fields.push({ label: aliasLabels[i] ?? `别称${i + 1}`, value: v })
    })
  }
  return fields
}

/** 配偶类名录标签，用于判断是否还需从行传补全。 */
const SPOUSE_LABELS = new Set(['配氏', '继配', '续娶'])

/**
 * 解析名录，并用行传补全缺失的配氏/继配。
 */
export function buildNameListFields(
  nameList: string,
  fallbackName = '',
  resume = '',
): NameListField[] {
  const fields = parseNameList(nameList, fallbackName)
  const hasSpouseValue = fields.some((f) => SPOUSE_LABELS.has(f.label) && f.value)
  if (hasSpouseValue) return fields

  const fromResume = extractSpousesFromResume(resume)
  if (!fromResume.length) return fields

  // 去掉名录里空的配氏占位，再追加行传补全
  const base = fields.filter((f) => !(SPOUSE_LABELS.has(f.label) && !f.value))
  return [...base, ...fromResume.map((s) => ({ label: s.label, value: s.value }))]
}
