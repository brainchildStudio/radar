import type { L } from './lib/data.ts'

/* 화면 문구. 한국어 라벨은 명사형 */
export const SITE: L = { ko: '테크 레이더', en: 'Tech Radar' }
export const MAIL = 'hello@brainchild.works'
export const IG = 'https://www.instagram.com/brainchild.works_official/'
export const TH = 'https://www.threads.com/@brainchild.works_official'
export const TEAM = 'https://brainchild.works'
export const STUDIO = 'https://brainchild-studio.vercel.app'

export const UI = {
  issue: { ko: '이번 호', en: 'This issue' } as L,
  archive: { ko: '지난 호', en: 'Archive' } as L,
  about: { ko: '소개', en: 'About' } as L,
  menu: { ko: '메인', en: 'Main' } as L,
  lang: { ko: '언어', en: 'Language' } as L,
  h1: { ko: '오늘 써 볼 것', en: 'Worth trying today' } as L,
  collected: { ko: '수집', en: 'Collected' } as L,
  tryList: { ko: '써 볼 것', en: 'To try' } as L,
  skipped: { ko: '넘긴 것', en: 'Skipped' } as L,
  rss: { ko: 'RSS로 받기', en: 'Get the RSS feed' } as L,
  byDay: { ko: '날짜별 수집', en: 'Collected by day' } as L,
  legendPick: { ko: '고른 것 1칸 = 1건', en: 'Picked: 1 block = 1' } as L,
  legendSkip: { ko: '넘긴 것 1칸 = 3건', en: 'Skipped: 1 block = 3' } as L,
  topics: { ko: '주제별 거르기', en: 'Filter by topic' } as L,
  all: { ko: '전체', en: 'All' } as L,
  group: { ko: '묶음', en: 'Group by' } as L,
  day: { ko: '일', en: 'Day' } as L,
  week: { ko: '주', en: 'Week' } as L,
  use: { ko: '어디에 쓰나', en: 'Where to use it' } as L,
  effort: { ko: '노력', en: 'Effort' } as L,
  keyYes: { ko: '키 필요', en: 'Key needed' } as L,
  claimVideo: { ko: '영상 주장', en: 'Video claim' } as L,
  claimPost: { ko: '글 주장', en: 'Post claim' } as L,
  claimTip: {
    ko: '원문이 말하는 내용을 옮긴 것이에요. 직접 확인한 결과가 아니에요.',
    en: 'Restates what the source says. Not a result we verified ourselves.',
  } as L,
  firstIssue: { ko: '첫 호', en: 'First issue' } as L,
  none: { ko: '아직 발행된 호가 없어요.', en: 'No issues yet.' } as L,
  emptyFilter: { ko: '이 주제로 고른 것이 아직 없어요.', en: 'Nothing picked for this topic yet.' } as L,
  soon: { ko: '준비 중이에요. 곧 열어요.', en: 'Coming soon.' } as L,
  toFeed: { ko: '이번 호로', en: 'Back to this issue' } as L,
  lost: { ko: '찾을 수 없는 주소', en: 'Page not found' } as L,
  lostNote: { ko: '주소가 바뀌었거나 없는 화면이에요.', en: 'The address may have changed, or the page does not exist.' } as L,
  skip: { ko: '본문으로 건너뛰기', en: 'Skip to content' } as L,
  tagline: { ko: '매일 아침, 써 볼 것만 골라요', en: 'Every morning, only what is worth trying' } as L,
  radar: { ko: '레이더', en: 'Radar' } as L,
  studio: { ko: '스튜디오', en: 'Studio' } as L,
  madeBy: { ko: '만든 곳', en: 'Made by' } as L,
  contact: { ko: '연락', en: 'Contact' } as L,
}

export const EFFORT: Record<string, L & { n: number }> = {
  small: { ko: '작음', en: 'Small', n: 1 },
  medium: { ko: '보통', en: 'Medium', n: 2 },
  large: { ko: '큼', en: 'Large', n: 3 },
}

export const TAGS: Record<string, L> = {
  'design-system': { ko: '디자인 시스템', en: 'Design system' },
  'ui-review': { ko: '화면 검수', en: 'UI review' },
  agent: { ko: '에이전트', en: 'Agent' },
  prompt: { ko: '프롬프트', en: 'Prompt' },
  'skill-hook': { ko: '스킬·훅', en: 'Skills & hooks' },
  deploy: { ko: '배포', en: 'Deploy' },
  app: { ko: '앱 만들기', en: 'Building apps' },
  tooling: { ko: '도구', en: 'Tooling' },
  model: { ko: '모델', en: 'Model' },
}

export const LANG_NAME: Record<string, L> = {
  ko: { ko: '한국어', en: 'Korean' },
  en: { ko: '영어', en: 'English' },
}
