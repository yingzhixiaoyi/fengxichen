/** 首页轮播 / 热点 / 往期事件（mock） */

export interface HomeBanner {
  id: string
  title: string
  subtitle: string
  tone: 'ink' | 'clay' | 'pine'
}

export interface HomeEvent {
  id: string
  title: string
  summary: string
  date: string
  tag: string
}

export const homeBanners: HomeBanner[] = [
  {
    id: 'b1',
    title: '峰溪陈氏清明祭祖',
    subtitle: '南昌庄同宗齐聚 · 慎终追远',
    tone: 'ink',
  },
  {
    id: 'b2',
    title: '三修族谱数字站上线',
    subtitle: '世系可查、行传可阅、照片待补',
    tone: 'clay',
  },
  {
    id: 'b3',
    title: '义门陈文化讲习',
    subtitle: '本周末 · 樟树峰溪祠堂',
    tone: 'pine',
  },
]

export const homeHotEvents: HomeEvent[] = [
  {
    id: 'h1',
    title: '清明祭祖报名开启',
    summary: '请各房系联络人统计到场人数，便于准备祭品与席位。',
    date: '2026-03-28',
    tag: '祭祀',
  },
  {
    id: 'h2',
    title: '族谱照片征集',
    summary: '欢迎提交近三代族人标准照，将逐步挂入人物卡片。',
    date: '2026-03-20',
    tag: '征集',
  },
  {
    id: 'h3',
    title: '祠堂修缮进度通报',
    summary: '大殿瓦面已完成，碑廊油漆下周进场。',
    date: '2026-03-12',
    tag: '工程',
  },
]

export const homePastEvents: HomeEvent[] = [
  {
    id: 'p1',
    title: '2025 冬至团拜',
    summary: '各房代表汇报一年事务，共议来年祭祀与修谱安排。',
    date: '2025-12-21',
    tag: '团拜',
  },
  {
    id: 'p2',
    title: '三修谱稿校对会',
    summary: '完成开京房、雷房世系交叉核对，修正误录 17 处。',
    date: '2025-10-08',
    tag: '修谱',
  },
  {
    id: 'p3',
    title: '义门陈文史讲座',
    summary: '特邀乡贤讲述江州义门与峰溪分支迁徙脉络。',
    date: '2025-08-16',
    tag: '讲座',
  },
  {
    id: 'p4',
    title: '青少年字辈启蒙课',
    summary: '带领少年识读字辈歌，临写「维以克盈」四字。',
    date: '2025-07-02',
    tag: '教化',
  },
]
