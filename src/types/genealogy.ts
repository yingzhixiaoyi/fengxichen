/** 对后人嘱托（单机版先本地 JSON，二期再走审核流） */
export interface PersonMessage {
  /** 稳定 id，便于后续编辑/审核 */
  id: string
  /** 留言人称呼 */
  author: string
  /** ISO 日期或可读日期 */
  date: string
  /** 正文 */
  text: string
  /** 受众，如「全体后人」「本房」 */
  audience?: string
}

/** 谱系中的一个人 */
export interface Person {
  id: string
  name: string
  /** 展示用，如【10】维吉 */
  caption: string
  /** 源站树码，如 001001 */
  code: string
  /** 字辈世次 ifzgrade */
  generation: number
  /** 树深度 igrade */
  grade: number
  parentId: string | null
  familyId: string
  familyName: string
  /** 字号/行第等别称 */
  alias: string
  /** 姓名+配氏等，供搜索 */
  nameList: string
  /** 行传 */
  resume: string
  memo: string
  /**
   * 照片路径。单机版约定：`/media/photos/{id}.jpg`
   * 为空则用 PhotoSlot 占位组件
   */
  photo: string | null
  messages: PersonMessage[]
  isSubFamilyLink: boolean
  subFamilyId: string | null
}

/** 房系 */
export interface Family {
  id: string
  name: string
  shortName: string
  personCount: number
  sectionName: string
  rootGeneration: number | null
}

export interface GenealogyMeta {
  title: string
  location: string
  surname: string
  personCount: number
  familyCount: number
  exportedAt: string
  version: number
  photoDir: string
}

export interface GenealogyData {
  meta: GenealogyMeta
  families: Family[]
  people: Person[]
}

export type GenerationFilter = 'all' | 'latest' | 'range' | number

/** 树节点（运行时由 flat people 组装） */
export interface PersonTreeNode {
  person: Person
  children: PersonTreeNode[]
}
