/**
 * 与宗祖的世系关系。
 * 锚点取自南昌庄思升公行传：
 * 「陈胡公满八十四世孙，义门陈始祖旺公第十一世孙」
 * （思升为谱中第 1 世）；峰溪陈始祖维吉公为第 10 世。
 */

/** 本谱第 1 世对应陈胡公满的世次（思升公行传锚定）。 */
const HUGONG_AT_GEN1 = 84
/** 本谱第 1 世对应义门旺公的世次。 */
const WANG_AT_GEN1 = 11
/** 南昌庄思升公在本谱世次 */
export const SISHENG_GENERATION = 1
/** 峰溪陈始祖维吉公在本谱世次 */
export const WEIJI_GENERATION = 10

export interface LineageRelation {
  /** 陈胡公满第几世孙 */
  hugong: number
  /** 义门陈始祖旺公第几世孙 */
  wang: number
  /**
   * 南昌庄世次：思升公为 1（即本谱 generation）
   */
  sisheng: number
  /**
   * 峰溪世次：维吉公为 1；
   * null 表示尚在维吉公之前（非其后人）
   */
  weiji: number | null
}

/**
 * 用途：由本谱世次换算胡公/旺公/思升/维吉关系。
 * 使用场景：人物卡 `lineageRelationLines`。
 */
export function lineageRelation(generation: number): LineageRelation | null {
  const g = Number(generation)
  if (!Number.isFinite(g) || g < 1) return null
  return {
    hugong: HUGONG_AT_GEN1 + (g - 1),
    wang: WANG_AT_GEN1 + (g - 1),
    sisheng: g - SISHENG_GENERATION + 1,
    weiji: g < WEIJI_GENERATION ? null : g - WEIJI_GENERATION + 1,
  }
}

/** 分段文案，人物卡每段单独一行 */
export function lineageRelationLines(generation: number): string[] {
  const rel = lineageRelation(generation)
  if (!rel) return []

  const parts = [
    `陈胡公满第${rel.hugong}世孙`,
    `义门陈始祖旺公第${rel.wang}世孙`,
  ]

  if (rel.sisheng === 1) {
    parts.push('南昌庄思升公')
  } else if (rel.sisheng > 1) {
    parts.push(`南昌庄思升公第${rel.sisheng}世孙`)
  }

  if (rel.weiji === 1) {
    parts.push('峰溪陈始祖维吉公')
  } else if (rel.weiji && rel.weiji > 1) {
    parts.push(`峰溪陈始祖维吉公第${rel.weiji}世孙`)
  }

  return parts
}

/** 单行文案（兼容旧调用） */
export function formatLineageRelation(generation: number): string {
  return lineageRelationLines(generation).join(' · ')
}
