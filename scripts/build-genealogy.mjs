/**
 * 用途：把 /tmp/zupu-scrape/raw 下的扒数结果整理成 public/data/genealogy.json
 * 使用场景：重新扒数后刷新站点数据
 * 使用说明：node scripts/build-genealogy.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const rawDir = process.env.ZUPU_RAW_DIR || '/tmp/zupu-scrape/raw'
const outFile = path.join(root, 'public/data/genealogy.json')

const familiesRaw = JSON.parse(fs.readFileSync(path.join(rawDir, 'families.json'), 'utf8')).data
const peopleRaw = JSON.parse(fs.readFileSync(path.join(rawDir, 'people_flat.json'), 'utf8'))
let details = {}
const detailsPath = path.join(rawDir, 'person_details.json')
if (fs.existsSync(detailsPath)) {
  details = JSON.parse(fs.readFileSync(detailsPath, 'utf8'))
}

const families = familiesRaw.map((f) => ({
  id: String(f.ifamilyid),
  name: f.cfamilyname || '',
  shortName: f.cfamilysmpname || '',
  personCount: Number(f.ipsncount || 0),
  sectionName: f.csectionname || '',
  rootGeneration: f.ifzgrade ?? null,
}))

const people = peopleRaw.map((p) => {
  const id = String(p.ipsnid)
  const d = details[id] || {}
  let photo = d.cimgurl || d.pimg || null
  if (typeof photo === 'string' && !photo.trim()) photo = null
  return {
    id,
    name: p.cpsnname || '',
    caption: p.cpsncaption || '',
    code: p.cpsncode || '',
    generation: Number(p.ifzgrade || 0),
    grade: Number(p.igrade || 0),
    parentId: p.iparentid ? String(p.iparentid) : null,
    familyId: String(p._familyid),
    familyName: p._familyname || '',
    alias: p.cphname || '',
    nameList: p.cpsnnamelist || '',
    resume: String(d.cresume || '').trim(),
    memo: String(d.cmemo || '').trim(),
    photo,
    messages: [],
    isSubFamilyLink: Boolean(p.isonfamilyid),
    subFamilyId: p.isonfamilyid ? String(p.isonfamilyid) : null,
  }
})

const data = {
  meta: {
    title: '南昌庄江西樟树峰溪陈氏族谱',
    location: '南昌庄',
    surname: '陈',
    personCount: people.length,
    familyCount: families.length,
    exportedAt: new Date().toISOString(),
    version: 1,
    photoDir: '/media/photos',
  },
  families,
  people,
}

fs.mkdirSync(path.dirname(outFile), { recursive: true })
fs.writeFileSync(outFile, JSON.stringify(data), 'utf8')
console.log(
  `wrote ${outFile} people=${people.length} resumes=${people.filter((p) => p.resume).length}`,
)
