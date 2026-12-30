import type { L } from './lib/data.ts'

/* 화면 문구. 한국어 라벨은 명사형 */
export const SITE: L = { ko: '테크 레이더', en: 'Tech Radar' }
export const MAIL = 'hello@brainchild.works'
export const IG = 'https://www.instagram.com/brainchild.works.official/'
export const TH = 'https://www.threads.com/@brainchild.works.official'
export const TEAM = 'https://brainchild.works'
export const STUDIO = 'https://www.brainchild.studio'

export const UI = {
  issue: { ko: '이번 호', en: 'This issue' } as L,
  archive: { ko: '지난 호', en: 'Archive' } as L,
  about: { ko: '소개', en: 'About' } as L,
  menu: { ko: '메인', en: 'Main' } as L,
  lang: { ko: '언어', en: 'Language' } as L,
  h1: { ko: '오늘 써 볼 것', en: 'Worth trying today' } as L,
  lastIssue: { ko: '마지막 호', en: 'Last issue' } as L,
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
  olderIssues: { ko: '지난 호 전체 보기', en: 'See all past issues' } as L,
  openTool: { ko: '도구 열기', en: 'Open tool' } as L,
  sponsored: { ko: '협찬', en: 'Sponsored' } as L,
  sponsoredTip: {
    ko: '원문에 협찬을 받았다고 적혀 있어요.',
    en: 'The source says it was paid for by a sponsor.',
  } as L,
  none: { ko: '아직 발행된 호가 없어요.', en: 'No issues yet.' } as L,
  emptyFilter: { ko: '이 주제로 고른 것이 아직 없어요.', en: 'Nothing picked for this topic yet.' } as L,
  emptyDay: { ko: '이날은 고른 것이 없어요.', en: 'Nothing was picked on this day.' } as L,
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

/* 지난 호 화면 */
export const ARCHIVE = {
  h1: { ko: '지난 호', en: 'Past issues' } as L,
  lead: {
    ko: '발행한 호를 날짜순으로 훑어봐요. 호를 누르면 그날 고른 것으로 내려가요.',
    en: 'Scan every issue by date. Open one to jump to what was picked that day.',
  } as L,
  total: { ko: '발행', en: 'Issues' } as L,
  picked: { ko: '써 볼 것', en: 'To try' } as L,
  collected: { ko: '수집', en: 'Collected' } as L,
  open: { ko: '이 호 보기', en: 'Open issue' } as L,
  empty: { ko: '아직 지난 호가 없어요. 첫 호가 나오면 여기에 쌓여요.', en: 'No past issues yet. They will pile up here once the first one is out.' } as L,
  latest: { ko: '최신', en: 'Latest' } as L,
  find: { ko: '검색', en: 'Search' } as L,
  findHint: { ko: '도구, 채널, 낱말', en: 'Tool, channel or word' } as L,
  noMatch: { ko: '찾는 내용이 없어요.', en: 'Nothing matches your search.' } as L,
}

/* 소개 화면(/about). 기준 설명은 공개판 스킬(radar-digest-public)과 public-feed-plan 의 사실만 옮긴 것 */
export const ORIGIN = 'https://radar.brainchild.studio'

export const ABOUT = {
  h1: { ko: '써 볼 것만 고르는 피드', en: 'A feed of only what is worth trying' } as L,
  lead: {
    ko: '매일 아침 AI 도구와 디자인 소식을 모아서, 이번 주 안에 직접 해 볼 수 있는 것만 골라 싣는 피드예요.',
    en: 'Every morning we gather news on AI tools and design, then keep only what you can try by hand within the week.',
  } as L,
  counts: { ko: '지금까지', en: 'So far' } as L,
  nIssues: { ko: '발행한 호', en: 'Issues' } as L,
  nCollected: { ko: '수집', en: 'Collected' } as L,
  nPicked: { ko: '써 볼 것', en: 'To try' } as L,
  sinceFirst: { ko: '첫 호', en: 'First issue' } as L,
  flowH: { ko: '하루의 흐름', en: 'How a day works' } as L,
  flow: [
    {
      t: { ko: '수집', en: 'Collect' },
      d: {
        ko: '유튜브 채널과 Hacker News 에서 새 글과 영상을 모아요.',
        en: 'New posts and videos come in from YouTube channels and Hacker News.',
      },
    },
    {
      t: { ko: '고르기', en: 'Pick' },
      d: {
        ko: '모은 것의 요약을 아래 기준으로 읽고 써 볼 것과 넘긴 것으로 나눠요.',
        en: 'Summaries of what came in are read against the criteria below and split into to try and skipped.',
      },
    },
    {
      t: { ko: '발행', en: 'Publish' },
      d: {
        ko: '그날의 호가 이 사이트와 RSS 에 올라와요. 자막과 본문은 싣지 않고 두세 줄 요약과 원문 링크만 둬요.',
        en: 'The issue goes up here and in the RSS feed. No transcripts or full text, only a short summary and a link to the source.',
      },
    },
  ] as { t: L; d: L }[],
  readerH: { ko: '누구를 위한 피드인가', en: 'Who it is for' } as L,
  reader: {
    ko: 'AI 코딩 에이전트로 화면과 작은 서비스를 직접 만드는 디자이너와 1인 빌더예요. 디자인 시스템, 화면 검수, 프롬프트·스킬·훅, 배포, 작은 앱 만들기에 관심이 있는 사람을 떠올리며 골라요.',
    en: 'Designers and solo builders who make screens and small services with AI coding agents. Picks are made with someone in mind who cares about design systems, UI review, prompts, skills and hooks, deploys and small apps.',
  } as L,
  criteriaH: { ko: '고르는 기준', en: 'How we pick' } as L,
  keepH: { ko: '써 볼 것', en: 'To try' } as L,
  keep: [
    {
      ko: '이번 주 안에 손으로 해 볼 수 있는 것',
      en: 'Something you can do by hand within the week',
    },
    {
      ko: '어떤 작업에 어떻게 쓰는지 한 문장으로 말할 수 있는 것',
      en: 'Something you can describe in one sentence: which task, and how',
    },
    { ko: '하루 최대 5건, 중요한 순서', en: 'At most 5 a day, most important first' },
  ] as L[],
  dropH: { ko: '넘긴 것', en: 'Skipped' } as L,
  drop: [
    { ko: '일반 뉴스', en: 'General news' },
    { ko: '투자, 인사, 실적 소식', en: 'Funding, hiring and earnings news' },
    { ko: '근거 없는 순위와 비교', en: 'Rankings and comparisons with no basis' },
    { ko: '홍보성 글', en: 'Promotional posts' },
    { ko: '특정 회사 안에서만 쓰는 것', en: 'Things only usable inside one company' },
    { ko: '독자와 거리가 먼 스택 전용 소식', en: 'News tied to a stack far from the reader' },
  ] as L[],
  metaH: { ko: '카드에 붙는 표시', en: 'Labels on each card' } as L,
  metaNote: {
    ko: '모든 써 볼 것에는 아래 표시가 붙어요. 고르는 쪽이 판단해서 달아요.',
    en: 'Every pick carries these labels. They are set when the pick is made.',
  } as L,
  metaEffort: {
    ko: '해 보는 데 드는 부담이에요. 작음, 보통, 큼 세 단계예요. 키, 서버, 로그인이 먼저 필요하면 큼으로 매겨요.',
    en: 'How heavy it is to try. Three levels: small, medium, large. Anything that first needs a key, a server or a login is rated large.',
  } as L,
  metaKey: {
    ko: '키, 서버, 로그인을 먼저 준비해야 해 볼 수 있다는 뜻이에요. 노력은 큼으로 함께 표시돼요.',
    en: 'You have to set up a key, a server or a login before trying it. Effort is rated large as well.',
  } as L,
  metaClaimPost: {
    ko: '글이 말하는 기능을 공식 문서나 릴리스 노트로 확인하지 못했다는 표시예요.',
    en: 'The post describes a feature we could not confirm in official docs or release notes.',
  } as L,
  metaClaimVideo: {
    ko: '영상이 말하는 기능을 공식 문서나 릴리스 노트로 확인하지 못했다는 표시예요.',
    en: 'The video describes a feature we could not confirm in official docs or release notes.',
  } as L,
  metaSponsored: {
    ko: '원문에 협찬을 받았다고 적혀 있다는 표시예요. 협찬 영상도 써 볼 만하면 실어요.',
    en: 'The source says it was sponsored. Sponsored videos still make the list when they are worth trying.',
  } as L,
  metaTags: {
    ko: '주제는 아래 아홉 가지 중 1~3개가 붙어요.',
    en: 'Each pick gets one to three of these nine topics.',
  } as L,
  subH: { ko: '구독', en: 'Subscribe' } as L,
  subNote: {
    ko: 'RSS 리더에 주소를 넣으면 새 호가 올라올 때마다 받아 볼 수 있어요. 로그인은 필요 없어요.',
    en: 'Add the address to an RSS reader and each new issue arrives on its own. No sign-in needed.',
  } as L,
  copy: { ko: '주소 복사', en: 'Copy address' } as L,
  copied: { ko: '복사됨', en: 'Copied' } as L,
  selected: { ko: '주소를 선택했어요. 직접 복사해 주세요', en: 'Address selected, please copy it yourself' } as L,
  open: { ko: '열기', en: 'Open' } as L,
  feedKo: { ko: '한국어 피드', en: 'Korean feed' } as L,
  feedEn: { ko: '영어 피드', en: 'English feed' } as L,
  madeH: { ko: '만든 곳', en: 'Made by' } as L,
  madeNote: {
    ko: '잘못된 정보나 고쳤으면 하는 점은 메일로 알려 주세요.',
    en: 'Spotted a mistake or have a suggestion? Send us a note.',
  } as L,
}
