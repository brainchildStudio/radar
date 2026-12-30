import { execFileSync } from 'node:child_process'
import { chmodSync, copyFileSync, existsSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeAll, expect, test } from 'vitest'

// 발행 스크립트를 임시 폴더에서 가짜 git·pnpm·배포 도구로만 돌린다. 저장소·원격·배포에는 닿지 않는다.
const root = mkdtempSync(join(tmpdir(), 'radar-publish-'))
const day = '2026-12-30'
const log = join(root, 'calls.log')
const src = join(root, 'data/digest-public', `${day}.json`)
const inbox = join(root, 'data/inbox', `${day}.json`)
const published = join(root, 'data/public-site-repo/content', `${day}.json`)

beforeAll(() => {
  for (const dir of ['scripts', 'bin', 'data/digest-public', 'data/inbox', 'data/public-site-repo/.git', '.config/radar']) {
    mkdirSync(join(root, dir), { recursive: true })
  }
  for (const name of ['public-publish.sh', 'public-check.mjs', 'public-guard.mjs']) copyFileSync(join(import.meta.dirname, name), join(root, 'scripts', name))
  for (const name of ['lib.mjs', 'sources.json']) copyFileSync(join(import.meta.dirname, '..', name), join(root, name))
  writeFileSync(join(root, '.config/radar/deny.txt'), '')
  // diff --cached --quiet 는 CHANGED=1 일 때만 「바뀐 것 있음」
  writeFileSync(join(root, 'bin/git'), `#!/bin/sh\necho "git $*" >> "${log}"\ncase "$*" in *"diff --cached"*) exit "$CHANGED";; *rev-parse*) echo abc;; esac\n`)
  writeFileSync(join(root, 'bin/pnpm'), `#!/bin/sh\necho "pnpm $*" >> "${log}"\n`)
  writeFileSync(join(root, 'cf.mjs'), `import { appendFileSync } from 'node:fs'\nappendFileSync(${JSON.stringify(log)}, 'deploy\\n')\n`)
  for (const name of ['git', 'pnpm']) chmodSync(join(root, 'bin', name), 0o755)
})

const item = { key: 'hn:1', source: 'hackernews', sourceName: 'Hacker News', title: 't', url: 'https://example.com/', links: [] }
const good = {
  id: `${day}-1`, title: { ko: '글', en: 'Post' }, what: { ko: '설명', en: 'What' }, use: { ko: '쓰임', en: 'Use' },
  tags: ['tooling'], effort: 'small', needsKey: false, claim: false, tool: { url: 'https://invented.example.com/' },
  source: { title: 't', url: 'https://example.com/', channel: 'M', kind: 'hackernews' },
}

function publish({ changed = true, date = day, picks = [good], items = [item], extra = {} } = {}) {
  rmSync(log, { force: true })
  if (items) writeFileSync(inbox, JSON.stringify({ items }))
  else rmSync(inbox, { force: true })
  writeFileSync(src, JSON.stringify({
    date, generatedAt: `${day}T08:00:00+09:00`, headline: { ko: '머리', en: 'Head' }, stats: { total: 1, youtube: 0, reddit: 0, hackernews: 1 }, picks, ...extra,
  }))
  let status = 0
  let output = ''
  try {
    execFileSync('zsh', [join(root, 'scripts/public-publish.sh'), day], {
      env: {
        PATH: `${join(root, 'bin')}:${process.env.PATH}`, HOME: root, RADAR_CF_PAGES: join(root, 'cf.mjs'),
        CHANGED: changed ? '1' : '0', GIT_DIR: join(root, 'none'), GIT_SSH_COMMAND: 'false',
      },
      stdio: 'pipe',
    })
  } catch (e) {
    status = e.status
    output = `${e.stdout}${e.stderr}`
  }
  const calls = existsSync(log) ? readFileSync(log, 'utf8') : ''
  return { status, output, calls, out: status ? undefined : JSON.parse(readFileSync(published, 'utf8')) }
}

const stopped = (result) => {
  expect(result.status).not.toBe(0)
  for (const word of ['commit', 'push', 'deploy']) expect(result.calls).not.toContain(word)
}

test('바뀐 것이 있으면 커밋·푸시하고 배포, 지어낸 도구 주소는 빠짐', () => {
  const { status, output, calls, out } = publish()
  expect(status, output).toBe(0)
  expect(calls).toMatch(/commit -q -m content: 2026-12-30[\s\S]*push -q origin HEAD:main[\s\S]*deploy/)
  expect(out.picks).toHaveLength(1)
  expect(out.picks[0].tool).toBeUndefined()
  expect(out.publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/)
})

test('같은 날 다시 돌려 바뀐 것이 없어도 배포까지 감, 발행 시각은 처음 값', () => {
  writeFileSync(published, JSON.stringify({ publishedAt: '2026-12-29T23:25:00Z' }))
  const { calls, out } = publish({ changed: false })
  expect(calls).not.toContain('commit')
  expect(calls).not.toContain('push')
  expect(calls).toContain('pnpm build')
  expect(calls).toContain('deploy')
  expect(out.publishedAt).toBe('2026-12-29T23:25:00Z')
})

test('파일 속 날짜가 그날과 다르면 올리지 않음', () => {
  stopped(publish({ date: '2026-12-29' }))
})

test('고른 글이 있는데 수집 항목이 없으면 올리지 않음', () => {
  for (const items of [[], null]) {
    const result = publish({ items })
    stopped(result)
    expect(result.output).toContain('수집 항목이 없')
  }
})

test('고른 것이 없는 날은 수집 항목이 없어도 올림', () => {
  const { status, output, out } = publish({ picks: [], items: [] })
  expect(status, output).toBe(0)
  expect(out.picks).toEqual([])
})

test('필수 칸이 없거나 빈 글이 섞이면 커밋 전에 분명한 말로 멈춤', () => {
  const cases = [
    [{ picks: [good, null] }, '[2] 글이 비어'],
    [{ picks: [], extra: { date: undefined } }, '날짜'],
    [{ picks: [{ ...good, what: undefined }] }, 'what.ko'],
    [{ picks: [{ ...good, tags: 'tooling' }] }, 'tags'],
    [{ picks: [{ ...good, effort: 'huge' }] }, 'effort'],
    [{ picks: [{ ...good, source: { ...good.source, url: undefined } }] }, 'source.url'],
    [{ picks: 'none' }, 'picks'],
    [{ extra: { headline: { ko: '머리' } } }, 'headline.en'],
    [{ extra: { stats: undefined } }, 'stats.total'],
  ]
  for (const [input, word] of cases) {
    const result = publish(input)
    stopped(result)
    if (word !== 'picks') {
      expect(result.output, word).toContain(word)
      expect(result.output).not.toContain('TypeError')
    }
  }
})
