import type { Person } from '../type'
import type { NameListField } from './parseNameList'
import { parseNameList } from './parseNameList'

/**
 * 用途：同一父亲下的子女，按谱系 code 排序。
 * 使用场景：`buildKinshipFields` 拼「兄弟」行。
 */
function siblingsOf(parentId: string, peopleById: Map<string, Person>): Person[] {
  const list: Person[] = []
  for (const p of peopleById.values()) {
    if (p.parentId === parentId) list.push(p)
  }
  list.sort((a, b) => a.code.localeCompare(b.code))
  return list
}

/**
 * 【原有备注】小名：优先取名录「字」，其次「名」。
 * 【补充说明】供 `displayPersonAlias` / 亲属名录括号备注。
 */
export function smallName(person: Person): string {
  const fields = parseNameList(person.nameList || person.name, person.name)
  const zi = fields.find((f) => f.label === '字' && f.value)?.value?.trim()
  if (zi && zi !== person.name) return zi
  const ming = fields.find((f) => f.label === '名' && f.value)?.value?.trim()
  if (ming && ming !== person.name) return ming
  return ''
}

/** 用途：从 alias 提取「长子/次子/独子」等行第，非行第则空串。 */
function birthOrder(person: Person): string {
  const alias = (person.alias || '').trim()
  return /^[长次三四五十]?子$|^独子$/.test(alias) ? alias : ''
}

/**
 * 大名 + 小名（及可选行第），便于认人。
 * 例：昭纶（德生）、世炅（陈俊，长子）
 */
function formatNamedPerson(person: Person, withBirthOrder: boolean): string {
  const extras = [smallName(person)]
  if (withBirthOrder) extras.push(birthOrder(person))
  const note = extras.filter(Boolean).join('，')
  return note ? `${person.name}（${note}）` : person.name
}

/**
 * 由 parentId 推三代名录字段：祖父 / 父亲 / 兄弟。
 * 缺代则省略对应行；人名附小名。
 */
export function buildKinshipFields(
  person: Person,
  peopleById: Map<string, Person>,
): NameListField[] {
  const fields: NameListField[] = []
  if (!person.parentId) return fields

  const father = peopleById.get(person.parentId)
  if (!father) return fields

  if (father.parentId) {
    const grandfather = peopleById.get(father.parentId)
    if (grandfather) {
      fields.push({ label: '祖父', value: formatNamedPerson(grandfather, false) })
    }
  }

  fields.push({ label: '父亲', value: formatNamedPerson(father, false) })

  const brothers = siblingsOf(father.id, peopleById)
  if (brothers.length) {
    fields.push({
      label: '兄弟',
      value: brothers.map((b) => formatNamedPerson(b, true)).join('、'),
    })
  }

  return fields
}
