/* content/<날짜>.json 으로 public/rss.xml(ko), public/rss.en.xml(en) 을 만든다. prebuild 에서 돈다 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const SITE = 'https://radar.brainchild.studio'
const DATE = /^\d{4}-\d{2}-\d{2}$/
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const CHANNEL = {
  ko: { title: '테크 레이더', description: '매일 아침, AI 도구와 디자인 소식에서 오늘 써 볼 것을 골라 드려요.', file: 'rss.xml' },
  en: { title: 'Tech Radar', description: 'Every morning, a few AI and design finds worth trying today.', file: 'rss.en.xml' },
}

// XML 1.0 에 못 쓰는 글자: 탭·줄바꿈을 뺀 제어 문자, 짝 없는 대리 문자, U+FFFE·U+FFFF
const XML_ILLEGAL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff\p{Cs}]/gu

export function escapeXml(s) {
  return String(s)
    .replace(XML_ILLEGAL, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/* RFC 822. 호의 generatedAt 이 있으면 그 시각, 없으면 날짜 08:00 KST */
export function rfc822(iso) {
  const d = new Date(iso)
  const p = (n) => String(n).padStart(2, '0')
  return `${DAYS[d.getUTCDay()]}, ${p(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())} +0000`
}

const LABEL = {
  ko: { use: '어디에 쓰나', source: '원문', tool: '도구 열기', sponsored: '협찬', video: '영상 주장', post: '글 주장' },
  en: { use: 'Where to use it', source: 'Source', tool: 'Open tool', sponsored: 'Sponsored', video: 'Video claim', post: 'Post claim' },
}

const web = (u) => typeof u === 'string' && /^https?:\/\//i.test(u)

/* RSS 리더에서 그대로 읽는 요약(HTML). 글자는 모두 이스케이프해서 CDATA 에 넣는다 */
export function summary(d, lang) {
  const l = LABEL[lang]
  const picks = d.picks.map((p) => {
    const marks = [p.sponsored && l.sponsored, p.claim && (p.source?.kind === 'youtube' ? l.video : l.post)].filter(Boolean)
    const links = [
      [p.source?.url, l.source],
      [p.tool?.url, l.tool],
    ]
      .filter(([u]) => web(u))
      .map(([u, name]) => `<a href="${escapeXml(u)}">${name}</a>`)
    const lines = [
      `<b>${escapeXml(p.title[lang])}</b>${marks.length ? ` (${marks.join(', ')})` : ''}`,
      p.what && escapeXml(p.what[lang]),
      p.use && `${l.use}: ${escapeXml(p.use[lang])}`,
      links.join(' · '),
    ]
    return `<li>${lines.filter(Boolean).join('<br/>')}</li>`
  })
  return `<p>${escapeXml(d.headline[lang])}</p><ol>${picks.join('')}</ol>`
}

/* 실제 발행 시각이 있으면 그것. 옛 호는 전과 같이 generatedAt, 그것도 없으면 날짜 08:00 KST */
const issuedAt = (d) => d.publishedAt || d.generatedAt || `${d.date}T08:00:00+09:00`

/* 최신이 먼저 */
export function sortDigests(digests) {
  return digests.filter((d) => DATE.test(d.date)).sort((a, b) => b.date.localeCompare(a.date))
}

export function buildFeed(digests, lang) {
  const c = CHANNEL[lang]
  const list = sortDigests(digests)
  const self = `${SITE}/${c.file}`
  const items = list.map((d) => {
    const link = `${SITE}/d/${d.date}?lang=${lang}`
    return `    <item>
      <title>${escapeXml(`${c.title} ${d.date}`)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="false">${escapeXml(`radar-${d.date}`)}</guid>
      <pubDate>${rfc822(issuedAt(d))}</pubDate>
      <description><![CDATA[${summary(d, lang)}]]></description>
    </item>`
  })
  const built = rfc822(list.length ? issuedAt(list[0]) : new Date().toISOString())
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(c.title)}</title>
    <link>${SITE}/?lang=${lang}</link>
    <description>${escapeXml(c.description)}</description>
    <language>${lang}</language>
    <lastBuildDate>${built}</lastBuildDate>
    <atom:link href="${self}" rel="self" type="application/rss+xml"/>
${items.join('\n')}
  </channel>
</rss>
`
}

function main() {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..')
  const dir = join(root, 'content')
  const digests = readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')))
  mkdirSync(join(root, 'public'), { recursive: true })
  for (const lang of ['ko', 'en']) writeFileSync(join(root, 'public', CHANNEL[lang].file), buildFeed(digests, lang))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main()
