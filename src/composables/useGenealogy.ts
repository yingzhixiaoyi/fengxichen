import { computed, ref } from 'vue'
import type { GenealogyData, Person, PersonTreeNode } from '../type'

/** 已解析的族谱 JSON；未加载成功前为 null。 */
const data = ref<GenealogyData | null>(null)
/** 最近一次加载失败文案；成功后清空。 */
const loadError = ref<string | null>(null)
/** 【原有备注】初始即为 true，避免首屏空白（只有底色） */
const loading = ref(true)
/** 加载进度文案（下载字节数 / 解析阶段），供加载态展示。 */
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

/**
 * 用途：解析静态族谱 JSON 的绝对 URL。
 * 使用场景：`load()` → `fetchJson`；兼容 `base:'./'` 与微信 WebView。
 */
function resolveDataUrl(): string {
  const base = import.meta.env.BASE_URL || './'
  const prefix = base.endsWith('/') ? base : `${base}/`
  try {
    return new URL(`${prefix}data/genealogy.json`, window.location.href).href
  } catch {
    return `${prefix}data/genealogy.json`
  }
}

/** 用途：把下载字节数格式化为 B/KB/MB，写入 `loadProgress`。 */
function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

/**
 * 用途：拉取并解析族谱 JSON，支持流式进度与超时中止。
 * 使用说明：优先 ReadableStream 累计字节；无 body reader 时回退 `res.json()`。
 */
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

/** 进行中的加载 Promise，避免并发重复请求。 */
let loadPromise: Promise<void> | null = null

/**
 * 族谱静态数据加载与查询。
 * 使用场景：`useGenealogyWorkspace` 解构；页面不直接调用。
 * 使用说明：模块级单例 `data`；`load()` 幂等，失败后可再次调用。
 */
export function useGenealogy() {
  /** 用途：确保族谱 JSON 已加载；已有数据则立即返回。 */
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

  /** id → Person 索引，供详情、祖先链、搜索定位。 */
  const peopleById = computed(() => {
    const map = new Map<string, Person>()
    data.value?.people.forEach((p) => map.set(p.id, p))
    return map
  })

  /** 用途：按房系 id 过滤人物列表。 */
  function peopleOfFamily(familyId: string) {
    return (data.value?.people ?? []).filter((p) => p.familyId === familyId)
  }

  /** 用途：构建指定房系的可折叠树根。 */
  function treeOfFamily(familyId: string) {
    return buildTree(peopleOfFamily(familyId))
  }

  /** 【原有备注】简单包含匹配：姓名 / 字辈别称 / 行传 / 房系名 / 嘱托 */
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
