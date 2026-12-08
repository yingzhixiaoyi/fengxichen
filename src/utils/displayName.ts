import type { Person } from '../type'
import { smallName } from './kinshipFields'

/**
 * 去掉源站房系名开头的卷次/房支编号（如 0、1、20），仅用于展示。
 * 使用场景：房系侧栏、FamilySwitcher、ViewBar 房名。
 */
export function displayFamilyName(name: string): string {
  return name.replace(/^\d+/, '').trim()
}

/**
 * 【原有备注】行传明确区分乳名和字时，浏览族谱优先显示字。
 * 【补充说明】树节点 / 世次列表旁注小名；无字则回退 `smallName`。
 */
export function displayPersonAlias(person: Person): string {
  if (person.resume.includes('乳名')) {
    // 只看人物介绍的开头，避免取到配偶或子女的名字。
    const [intro = ''] = person.resume.split(
      /生[于於子女]|[于於](?=公元|民国|[一二三四五六七八九十廿〇零\d])|[娶殁葬。；;\n]/,
      1,
    )
    const hasChildhoodName = /(?:^|[，,、])\s*乳名[：:\s]*[^，,、：:\s]/.test(intro)
    const courtesyName = intro.match(/(?:^|[，,、])\s*字[：:\s]*([^，,、：:\s]+)/)?.[1]
    if (hasChildhoodName && courtesyName) return courtesyName === person.name ? '' : courtesyName
  }

  return smallName(person)
}
