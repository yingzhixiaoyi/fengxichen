/** 投票列表（mock） */

export type VoteStatus = 'active' | 'expired'

export interface VoteItem {
  id: string
  title: string
  summary: string
  status: VoteStatus
  deadline: string
  participants: number
  options: string[]
}

export const voteIntro =
  '群策群力，投票表决。凡涉宗祠修缮、祭祀日程、公益捐资等公共事务，可由族人发起议案，经投票形成共识后再行办理。'

export const mockVotes: VoteItem[] = [
  {
    id: 'v1',
    title: '2026 清明祭祖日期确认',
    summary: '候选清明当日或前一周末，请各房系投票选定便于多数到场之日。',
    status: 'active',
    deadline: '2026-04-02',
    participants: 86,
    options: ['清明当日上午', '清明前周六', '清明前周日'],
  },
  {
    id: 'v2',
    title: '祠堂东厢维修预算',
    summary: '是否按第二稿预算推进东厢屋面与梁柱修缮。',
    status: 'active',
    deadline: '2026-04-10',
    participants: 42,
    options: ['通过第二稿', '压减 15% 后再议', '暂缓至秋祭后'],
  },
  {
    id: 'v3',
    title: '族谱数字站栏目命名',
    summary: '首页「近期热点」是否改称「宗族动态」。',
    status: 'active',
    deadline: '2026-03-30',
    participants: 19,
    options: ['保持「近期热点」', '改为「宗族动态」', '改为「族务快讯」'],
  },
  {
    id: 'v4',
    title: '冬至团拜场地',
    summary: '已结束：祠堂内厅与乡镇礼堂两案表决。',
    status: 'expired',
    deadline: '2025-12-01',
    participants: 113,
    options: ['峰溪祠堂', '乡镇礼堂'],
  },
  {
    id: 'v5',
    title: '字辈歌印制份数',
    summary: '已结束：决定首批印制 300 份分发各房。',
    status: 'expired',
    deadline: '2025-09-15',
    participants: 67,
    options: ['200 份', '300 份', '500 份'],
  },
]
