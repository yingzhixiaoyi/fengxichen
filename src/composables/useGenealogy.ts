import { computed, ref } from 'vue'
import type { GenealogyData, Person, PersonTreeNode } from '../types/genealogy'

const data = ref<GenealogyData | null>(null)
const loadError = ref<string | null>(null)
/** 初始即为 true，避免首屏空白（只有底色） */
const loading = ref(true)
const loadProgress = ref('准备加载…')

/** 按房系 + parentId 组装可折叠树 */
function buildTree(people: Person[]): PersonTreeNode[] {
  const byId = new Map<string, PersonTreeNode>()
  for (const person of people) {
    byId.set(person.id, { person, children: [] })
  }
  const roots: PersonTreeNode[] = []
  for (const node of byId.values()) {
    const parentId = node.person.parentId
    if (parentId && byId.has(parentId)) {
      byId.get(parentId)!.children.push(node)
    } else {
      roots.push(node)
    }
  }
  const sortRec = (nodes: PersonTreeNode[]) => {
    nodes.sort((a, b) => a.person.code.localeCompare(b.person.code))
    nodes.forEach((n) => sortRec(n.children))
  }
  sortRec(roots)
  return roots
}

function resolveDataUrl(): string {
  const base = import.meta.env.BASE_URL || './'
  const prefix = base.endsWith('/') ? base : `${base}/`
  try {
    return new URL(`${prefix}data/genealogy.json`, window.location.href).href
  } catch {
    return `${prefix}data/genealogy.json`
  }
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

async function fetchJson(url: string, timeoutMs: number): Promise<GenealogyData> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timer = window.setTimeout(() => controller?.abort(), timeoutMs)
  try {
    loadProgress.value = '正在下载族谱数据…'
    const res = await fetch(url, { cache: 'no-cache', signal: controller?.signal })
    if (!res.ok) throw new Error(`加载族谱失败：HTTP ${res.status}`)

    const total = Number(res.headers.get('content-length') || 0)
    if (res.body && typeof res.body.getReader === 'function') {
      const reader = res.body.getReader()
      const chunks: Uint8Array[] = []
      let received = 0
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        if (value) {
          chunks.push(value)
          received += value.length
          loadProgress.value = total
            ? `下载中 ${formatSize(received)} / ${formatSize(total)}`
            : `下载中 ${formatSize(received)}`
        }
      }
      loadProgress.value = '正在解析数据…'
      let totalLen = 0
      for (let i = 0; i < chunks.length; i++) totalLen += chunks[i].length
      const merged = new Uint8Array(totalLen)
      let offset = 0
      for (let i = 0; i < chunks.length; i++) {
        merged.set(chunks[i], offset)
        offset += chunks[i].length
      }
      const text = new TextDecoder('utf-8').decode(merged)
      return JSON.parse(text) as GenealogyData
    }

    loadProgress.value = '正在解析数据…'
    return (await res.json()) as GenealogyData
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') {
      throw new Error('加载超时，请检查网络后重试')
    }
    throw e instanceof Error ? e : new Error(String(e))
  } finally {
    window.clearTimeout(timer)
  }
}

let loadPromise: Promise<void> | null = null

export function useGenealogy() {
  async function load() {
    if (data.value) {
      loading.value = false
      return
    }
    if (loadPromise) return loadPromise

    loading.value = true
    loadError.value = null
    loadProgress.value = '准备加载…'
    loadPromise = (async () => {
      try {
        const url = resolveDataUrl()
        data.value = await fetchJson(url, 60000)
        loadProgress.value = '加载完成'
      } catch (e) {
        loadError.value = e instanceof Error ? e.message : String(e)
        loadPromise = null
      } finally {
        loading.value = false
      }
    })()
    return loadPromise
  }

  const peopleById = computed(() => {
    const map = new Map<string, Person>()
    data.value?.people.forEach((p) => map.set(p.id, p))
    return map
  })

  function peopleOfFamily(familyId: string) {
    return (data.value?.people ?? []).filter((p) => p.familyId === familyId)
  }

  function treeOfFamily(familyId: string) {
    return buildTree(peopleOfFamily(familyId))
  }

  /** 简单包含匹配：姓名 / 字辈别称 / 行传 / 房系名 / 嘱托 */
  function search(keyword: string): Person[] {
    const q = keyword.trim().toLowerCase()
    if (!q || !data.value) return []
    return data.value.people.filter((p) => {
      const bag = [
        p.name,
        p.caption,
        p.alias,
        p.nameList,
        p.resume,
        p.memo,
        p.familyName,
        ...p.messages.map((m) => `${m.author} ${m.text}`),
      ]
        .join('\n')
        .toLowerCase()
      return bag.includes(q)
    })
  }

  return {
    data,
    loading,
    loadError,
    loadProgress,
    load,
    peopleById,
    peopleOfFamily,
    treeOfFamily,
    search,
  }
}
