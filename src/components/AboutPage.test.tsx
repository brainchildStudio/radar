import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { LangProvider } from '../lib/i18n.tsx'
import { AboutPage, aboutStats } from './AboutPage.tsx'
import { issues } from '../lib/data.ts'

const page = (lang: string) =>
  renderToString(
    <MemoryRouter initialEntries={[`/about?lang=${lang}`]}>
      <LangProvider>
        <AboutPage />
      </LangProvider>
    </MemoryRouter>,
  )

describe('소개 화면', () => {
  it('숫자 띠는 issues 에서 계산한다', () => {
    const s = aboutStats(issues)
    expect(s.issues).toBe(issues.length)
    expect(s.collected).toBe(issues.reduce((n, i) => n + i.stats.total, 0))
    expect(s.picked).toBe(issues.reduce((n, i) => n + i.picks.length, 0))
    expect(aboutStats([]).first).toBeUndefined()
  })
  it('한국어: 기준·표시·구독 주소·연락처가 나온다', () => {
    const h = page('ko')
    for (const w of ['고르는 기준', '영상 주장', '글 주장', '키 필요', 'https://radar.brainchild.studio/rss.xml', 'https://radar.brainchild.studio/rss.en.xml', 'hello@brainchild.works', 'BrainChild'])
      expect(h).toContain(w)
    expect(h).not.toContain('—')
  })
  it('영어', () => {
    const h = page('en')
    for (const w of ['How we pick', 'Video claim', 'Key needed', 'Copy address']) expect(h).toContain(w)
    expect(h).not.toContain('—')
  })
})
