import type { Lang } from './data.ts'

export const LANG_KEY = 'radar-lang'

/* 주소 ?lang= 이 먼저, 다음 저장된 값, 없으면 브라우저 언어 */
export function resolveLang(query: string | null, stored: string | null, browser: string | undefined): Lang {
  if (query === 'ko' || query === 'en') return query
  if (stored === 'ko' || stored === 'en') return stored
  return browser?.toLowerCase().startsWith('ko') ? 'ko' : 'en'
}

/* 사용자가 주소로 언어를 정했으면 안쪽 링크에도 이어 준다 */
export function withLang(href: string, lang: Lang | null): string {
  if (!lang) return href
  return href + (href.includes('?') ? '&' : '?') + 'lang=' + lang
}

export function formatDate(date: string, lang: Lang): string {
  const d = new Date(date + 'T12:00:00Z')
  return new Intl.DateTimeFormat(lang === 'ko' ? 'ko-KR' : 'en-US', {
    timeZone: 'UTC',
    year: 'numeric',
    month: lang === 'ko' ? 'long' : 'short',
    day: 'numeric',
    weekday: lang === 'ko' ? 'long' : 'short',
  }).format(d)
}

function fmt(date: string, lang: Lang, o: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(lang === 'ko' ? 'ko-KR' : 'en-US', { timeZone: 'UTC', ...o }).format(new Date(date + 'T12:00:00Z'))
}

/* 12월 7일 / Dec 7 */
export const monthDay = (date: string, lang: Lang) => fmt(date, lang, { month: lang === 'ko' ? 'long' : 'short', day: 'numeric' })
/* 월요일 / Monday */
export const weekday = (date: string, lang: Lang) => fmt(date, lang, { weekday: 'long' })
/* 12월 / Dec */
export const monthOnly = (date: string, lang: Lang) => fmt(date, lang, { month: lang === 'ko' ? 'long' : 'short' })
