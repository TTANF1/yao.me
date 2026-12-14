import type { Locale } from './locale'

interface ProjectInfo {
  id: string
  name: string
  kicker: string
  summary: string
  status: string
  prop: 'edgewise' | 'kitchen' | 'mianji' | 'grill'
  tags: string[]
  beforeImage?: string
  afterImage?: string
}

export type PlaygroundProject = ProjectInfo & (
  | { availability: 'playable'; href: string }
  | { availability: 'showcase'; href: string }
  | { availability: 'external'; href: string }
  | { availability: 'coming-soon'; href?: never }
)

const projects: Record<Locale, PlaygroundProject[]> = {
  zh: [
    {
      id: 'edgewise',
      prop: 'edgewise',
      availability: 'playable',
      name: 'Edgewise',
      kicker: '颜色归队',
      summary:
        '把散落的候选像素收成颜色组。一次判断，让同色像素沿原路归位。',
      status: 'PLAYABLE / 01',
      href: '/projects/edgewise',
      tags: ['PIXEL ART', 'JEV', 'COMPUTER VISION'],
      beforeImage: '/projects/edgewise/before.png',
      afterImage: '/projects/edgewise/after.png',
    },
    {
      id: 'boo-boo-kitchen',
      prop: 'kitchen',
      availability: 'coming-soon',
      name: 'Boo Boo Kitchen',
      kicker: '大厨！你快做啊！',
      summary: '记住食材的英文，向传菜员点单，再亲手切菜、下锅。让单词变成一顿热饭。',
      status: '正在备料',
      tags: ['ENGLISH', 'COOKING', 'THREE.JS'],
    },
    {
      id: 'mianji',
      prop: 'mianji',
      availability: 'showcase',
      name: '面叽',
      kicker: '找工作，少一点重复。',
      summary: '从简历经历到职位匹配，再到定制招呼与发送回执。把时间，留给面试。',
      status: 'DESKTOP APP / 03',
      href: '/projects/mianji',
      tags: ['CAREER', 'AI', 'AUTOMATION'],
    },
    {
      id: 'lets-grill',
      prop: 'grill',
      availability: 'external',
      name: "Let's Grill",
      kicker: '来烤点东西吧。',
      summary: '听篝火噼啪作响，看食材一点点上色，把手里这串烤到刚刚好。',
      status: 'MINI GAME / 04',
      href: 'https://minigame.fyao.me/grill/',
      tags: ['COZY', 'COOKING', 'THREE.JS'],
    },
  ],
  en: [
    {
      id: 'edgewise',
      prop: 'edgewise',
      availability: 'playable',
      name: 'Edgewise',
      kicker: 'Colors, reunited',
      summary:
        'Gather scattered candidate pixels by color. One judgment sends a whole group home.',
      status: 'PLAYABLE / 01',
      href: '/projects/edgewise',
      tags: ['PIXEL ART', 'JEV', 'COMPUTER VISION'],
      beforeImage: '/projects/edgewise/before.png',
      afterImage: '/projects/edgewise/after.png',
    },
    {
      id: 'boo-boo-kitchen',
      prop: 'kitchen',
      availability: 'coming-soon',
      name: 'Boo Boo Kitchen',
      kicker: 'A little English. A warm meal.',
      summary: 'Remember the ingredients, order in English, then chop and cook. Turn new words into a meal of your own.',
      status: 'PREPPING / COMING SOON',
      tags: ['ENGLISH', 'COOKING', 'THREE.JS'],
    },
    {
      id: 'mianji',
      prop: 'mianji',
      availability: 'showcase',
      name: 'Mianji · 面叽',
      kicker: 'Less busywork. More possibility.',
      summary: 'From your experience to job matching, tailored greetings and verified receipts. Make time for the interview.',
      status: 'DESKTOP APP / 03',
      href: '/projects/mianji',
      tags: ['CAREER', 'AI', 'AUTOMATION'],
    },
    {
      id: 'lets-grill',
      prop: 'grill',
      availability: 'external',
      name: "Let's Grill",
      kicker: 'Pull up a seat by the fire.',
      summary: 'Listen to the fire crackle, watch your food turn golden, and take it off the heat when it’s just right.',
      status: 'MINI GAME / 04',
      href: 'https://minigame.fyao.me/grill/',
      tags: ['COZY', 'COOKING', 'THREE.JS'],
    },
  ],
}

export function getProjects(locale: Locale): PlaygroundProject[] {
  return projects[locale]
}
