import type { L } from './lib/data.ts'

/* 화면 문구. 한국어 라벨은 명사형 */
export const SITE: L = { ko: '테크 레이더', en: 'Tech Radar' }
export const LINE: L = { ko: '오늘 써 볼 AI·개발 도구만 고른 아침 피드', en: 'A morning feed of AI and dev tools worth trying today' }
export const MAIL = 'hello@brainchild.works'
export const IG = 'https://www.instagram.com/brainchild.works_official/'
export const TH = 'https://www.threads.com/@brainchild.works_official'
export const TEAM = 'https://brainchild.works'
export const STUDIO = 'https://brainchild-studio.vercel.app'

export const UI = {
  issue: { ko: '이번 호', en: 'Issue' } as L,
  archive: { ko: '지난 호', en: 'Archive' } as L,
  about: { ko: '소개', en: 'About' } as L,
  soon: { ko: '준비 중', en: 'Soon' } as L,
  menu: { ko: '메뉴', en: 'Menu' } as L,
  lang: { ko: '언어', en: 'Language' } as L,
  no: { ko: '호', en: 'No.' } as L,
  collected: { ko: '수집', en: 'Collected' } as L,
  youtube: { ko: '유튜브', en: 'YouTube' } as L,
  hn: { ko: 'Hacker News', en: 'Hacker News' } as L,
  tryList: { ko: '써 볼 것', en: 'To try' } as L,
  tryNote: {
    ko: '이번 주 안에 손으로 해 볼 수 있는 것만. 「주장」 표시는 공식 문서로 아직 확인하지 못한 항목',
    en: 'Only things you can try this week. A "claim" mark means not yet checked against official docs',
  } as L,
  use: { ko: '어디에 쓰나', en: 'Where to use it' } as L,
  effort: { ko: '노력', en: 'Effort' } as L,
  key: { ko: '키', en: 'Key' } as L,
  keyYes: { ko: '필요', en: 'Needed' } as L,
  keyNo: { ko: '없이 가능', en: 'Not needed' } as L,
  source: { ko: '출처', en: 'Source' } as L,
  original: { ko: '원문', en: 'Original' } as L,
  videoClaim: { ko: '영상 주장', en: 'Video claim' } as L,
  postClaim: { ko: '글 주장', en: 'Post claim' } as L,
  skipped: { ko: '넘긴 것', en: 'Skipped' } as L,
  skippedNote: { ko: '일반 뉴스, 투자·인사 소식, 홍보성 글 등', en: 'General news, funding and hiring, promo posts' } as L,
  prev: { ko: '이전 호', en: 'Previous' } as L,
  next: { ko: '다음 호', en: 'Next' } as L,
  first: { ko: '첫 호', en: 'First issue' } as L,
  latest: { ko: '가장 최근 호', en: 'Latest issue' } as L,
  emptyPicks: { ko: '이 호에는 써 볼 것이 없음', en: 'Nothing to try in this issue' } as L,
  missing: { ko: '이 날짜의 호가 없음', en: 'No issue for this date' } as L,
  none: { ko: '아직 발행된 호가 없음', en: 'No issues yet' } as L,
  toLatest: { ko: '가장 최근 호로', en: 'Go to the latest issue' } as L,
  skip: { ko: '본문으로 건너뛰기', en: 'Skip to content' } as L,
  madeBy: { ko: '만든 곳', en: 'Made by' } as L,
  contact: { ko: '연락', en: 'Contact' } as L,
  elsewhere: { ko: '다른 곳', en: 'Elsewhere' } as L,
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
  app: { ko: '앱', en: 'App' },
  tooling: { ko: '도구', en: 'Tooling' },
  model: { ko: '모델', en: 'Model' },
}

export const LANG_NAME: Record<string, L> = {
  ko: { ko: '한국어', en: 'Korean' },
  en: { ko: '영어', en: 'English' },
}
