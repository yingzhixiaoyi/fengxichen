/** 首页轮播 / 事件（mock） */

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

/** 全部事件，按日期从新到旧 */
export const homeEvents: HomeEvent[] = [
  {
    id: 'e1',
    title: '2026年12月7日理事会纪要',
    summary:
      '一、经投票表决，一致推选陈俊俊担任书记员，负责收集各方意见、组织发起投票表决及相关日常协调工作。\n' +
      '二、关于村石碑建设工作分工如下：\n' +
      '• 陈小娣、陈俊豪负责向乡镇报备相关事宜；\n' +
      '• 陈季满、陈小福、陈雪根等继续考察周边石料厂；\n' +
      '• 陈雪根负责石碑基座水泥基建规划工作；\n' +
      '• 陈小福担任风水顾问。\n' +
      '三、即日起启动理事会筹备组。报名条件为：热心积极、有时间参与会议筹备及相关工作。\n' +
      '四、理事会正式成立后，需及时制定后续工作计划，重点包括村集体创收、族谱修订等事项。\n' +
      '五、今日发起的相关投票事项，经当事人确认，均为无偿奉献，不涉及任何经费或津贴。再次感谢陈小福、陈季满、陈雪根等人的高风亮节与无私付出。',
    date: '2026-12-07',
    tag: '理事会',
  },
  {
    id: 'e2',
    title: '清明祭祖报名开启',
    summary: '请各房系联络人统计到场人数，便于准备祭品与席位。',
    date: '2026-03-28',
    tag: '祭祀',
  },
  {
    id: 'e3',
    title: '族谱照片征集',
    summary: '欢迎提交近三代族人标准照，将逐步挂入人物卡片。',
    date: '2026-03-20',
    tag: '征集',
  },
  {
    id: 'e4',
    title: '祠堂修缮进度通报',
    summary: '大殿瓦面已完成，碑廊油漆下周进场。',
    date: '2026-03-12',
    tag: '工程',
  },
  {
    id: 'e5',
    title: '2025 冬至团拜',
    summary: '各房代表汇报一年事务，共议来年祭祀与修谱安排。',
    date: '2025-12-21',
    tag: '团拜',
  },
  {
    id: 'e6',
    title: '三修谱稿校对会',
    summary: '完成开京房、雷房世系交叉核对，修正误录 17 处。',
    date: '2025-10-08',
    tag: '修谱',
  },
  {
    id: 'e7',
    title: '义门陈文史讲座',
    summary: '特邀乡贤讲述江州义门与峰溪分支迁徙脉络。',
    date: '2025-08-16',
    tag: '讲座',
  },
  {
    id: 'e8',
    title: '青少年字辈启蒙课',
    summary: '带领少年识读字辈歌，临写「维以克盈」四字。',
    date: '2025-07-02',
    tag: '教化',
  },
]

/** 近期热点：最新 3 条 */
export const homeHotEvents = homeEvents.slice(0, 3)

/** 往期事件：其余 */
export const homePastEvents = homeEvents.slice(3)
