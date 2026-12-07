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

export function escapeXml(s) {
  return String(s)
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
    const desc = [d.headline[lang], ...d.picks.map((p) => p.title[lang])].join(' / ')
    return `    <item>
      <title>${escapeXml(`${c.title} ${d.date}`)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="false">${escapeXml(`radar-${d.date}`)}</guid>
      <pubDate>${rfc822(d.generatedAt || `${d.date}T08:00:00+09:00`)}</pubDate>
      <description>${escapeXml(desc)}</description>
    </item>`
  })
  const built = list.length ? rfc822(list[0].generatedAt || `${list[0].date}T08:00:00+09:00`) : rfc822(new Date().toISOString())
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
