// 공개 피드(YouTube RSS · Reddit · Hacker News)에서 새 항목을 모아 data/inbox/<날짜>.json 에 쌓는다.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync, mkdtempSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { decodeEntities, stripHtml, htmlToText, extractLinks, youtubeIds, isSponsored } from './lib.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const DATA = join(ROOT, 'data');
const USER_AGENT = 'radar/0.1 (personal)';
const YT_DLP = join(ROOT, '.venv/bin/yt-dlp');

const sources = JSON.parse(readFileSync(join(ROOT, 'sources.json'), 'utf8'));
const today = new Date().toLocaleDateString('sv-SE');
const seenPath = join(DATA, 'seen.json');
const inboxPath = join(DATA, 'inbox', `${today}.json`);
const retryPath = join(DATA, 'retry.json');
const MAX_RETRY_ATTEMPTS = 3;

mkdirSync(join(DATA, 'inbox'), { recursive: true });
const seen = existsSync(seenPath) ? JSON.parse(readFileSync(seenPath, 'utf8')) : {};
const retry = existsSync(retryPath) ? JSON.parse(readFileSync(retryPath, 'utf8')) : {};
const inbox = existsSync(inboxPath)
  ? JSON.parse(readFileSync(inboxPath, 'utf8'))
  : { date: today, runs: [], items: [] };

const stats = {};
const failures = [];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const say = (line) => process.stdout.write(`${line}\n`);

function count(source, key) {
  stats[source] ??= { fetched: 0, new: 0, transcripts: 0, retried: 0, deferred: 0 };
  stats[source][key] += 1;
}

async function get(url, accept) {
  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, Accept: accept },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
}

const tag = (xml, name) => decodeEntities(xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))?.[1] ?? '').trim();

function addItem(item) {
  count(item.source, 'fetched');
  if (seen[item.key]) return false;
  seen[item.key] = today;
  inbox.items.push(item);
  count(item.source, 'new');
  return true;
}

function vttToText(vtt) {
  const lines = [];
  for (const raw of vtt.split('\n')) {
    const line = raw.replace(/<[^>]+>/g, '').trim();
    if (!line || line === 'WEBVTT' || line.includes('-->') || /^(Kind|Language):/.test(line)) continue;
    if (lines[lines.length - 1] !== line) lines.push(line);
  }
  return lines.join(' ').replace(/\s+/g, ' ').trim();
}

// 언어마다 따로 받는다. 뒤 언어에서 429 가 나도 앞 언어를 이미 받았으면 영향이 없게.
function fetchTranscript(videoId, preferredLang) {
  const langs = [...new Set([preferredLang ?? sources.transcript.langs[0], ...sources.transcript.langs])];
  const workDir = mkdtempSync(join(tmpdir(), 'radar-sub-'));
  const errors = [];
  try {
    for (const lang of langs) {
      try {
        execFileSync(YT_DLP, [
          '--js-runtimes', 'node', '--skip-download', '--no-warnings', '--quiet',
          '--write-subs', '--write-auto-subs', '--sub-langs', `${lang},${lang}-orig`, '--sub-format', 'vtt',
          '-o', join(workDir, '%(id)s.%(ext)s'), `https://www.youtube.com/watch?v=${videoId}`,
        ], { stdio: ['ignore', 'ignore', 'pipe'], timeout: 90_000 });
      } catch (error) {
        errors.push(`${lang}: ${String(error.stderr ?? error.message).split('\n').find((l) => l.includes('ERROR')) ?? 'yt-dlp 실패'}`);
      }
      const file = readdirSync(workDir).find((name) => name.endsWith('.vtt'));
      if (file) {
        const text = vttToText(readFileSync(join(workDir, file), 'utf8'));
        const max = sources.transcript.maxChars;
        return { lang, text: text.slice(0, max), truncated: text.length > max };
      }
    }
    return { error: errors.join(' / ') || '자막 없음', rateLimited: errors.some((e) => e.includes('429')) };
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

// 429 로 자막을 못 받은 영상은 다음 실행에 다시 시도한다. 받으면 그날 inbox 에 넣는다.
// 한 번 429 가 나면 이번 실행에서는 자막 요청을 멈춘다. 계속 두드리면 차단이 길어진다.
let transcriptsRateLimited = false;

async function attachTranscript(item) {
  if (transcriptsRateLimited) {
    retry[item.key] ??= { item, attempts: 0 };
    item.transcriptError = '이번 실행은 429 로 자막 요청을 멈춤';
    count('youtube', 'deferred');
    return false;
  }
  const transcript = fetchTranscript(item.key.slice(3), item.lang);
  await sleep(sources.transcript.delayMs);
  if (transcript.error) {
    transcriptsRateLimited ||= transcript.rateLimited;
    if (transcript.rateLimited && (retry[item.key]?.attempts ?? 0) < MAX_RETRY_ATTEMPTS) {
      retry[item.key] = { item, attempts: (retry[item.key]?.attempts ?? 0) + 1 };
    } else {
      delete retry[item.key];
    }
    item.transcriptError = transcript.error;
    failures.push(`자막 ${item.key.slice(3)}: ${transcript.error}${retry[item.key] ? ' (다음 실행에 재시도)' : ''}`);
    return false;
  }
  delete retry[item.key];
  delete item.transcriptError;
  Object.assign(item, { transcriptLang: transcript.lang, transcript: transcript.text, transcriptTruncated: transcript.truncated });
  count('youtube', 'transcripts');
  return true;
}

async function retryTranscripts() {
  for (const { item } of Object.values(retry)) {
    if (!(await attachTranscript(item))) continue;
    count('youtube', 'retried');
    const index = inbox.items.findIndex((existing) => existing.key === item.key);
    if (index >= 0) inbox.items[index] = item;
    else inbox.items.push({ ...item, retried: true });
  }
}

async function collectYoutube() {
  const cutoff = Date.now() - sources.youtube.maxAgeDays * 86_400_000;
  for (const channel of sources.youtube.channels) {
    let xml;
    try {
      xml = await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${channel.id}`, 'application/atom+xml');
    } catch (error) {
      failures.push(`youtube ${channel.name}: ${error.message}`);
      continue;
    }
    for (const entry of xml.split('<entry>').slice(1)) {
      const published = tag(entry, 'published');
      if (Date.parse(published) < cutoff) continue;
      const videoId = tag(entry, 'yt:videoId');
      const title = tag(entry, 'title');
      // 링크·본편·협찬 표시는 설명란 전체에서 뽑고, 저장하는 글만 자른다
      const description = tag(entry, 'media:description');
      const item = {
        key: `yt:${videoId}`, source: 'youtube', sourceName: channel.name, lang: channel.lang,
        title, url: `https://www.youtube.com/watch?v=${videoId}`,
        published, description: description.slice(0, 1500),
        links: extractLinks(description), videoRefs: youtubeIds(description),
        short: /href="[^"]*\/shorts\//.test(entry) || /#shorts\b/i.test(`${title} ${description}`),
        sponsored: isSponsored(description),
      };
      if (addItem(item)) await attachTranscript(item);
    }
    await sleep(sources.delayMs);
  }
}

function redditFromJson(sub, body) {
  return JSON.parse(body).data.children.map(({ data }) => ({
    key: `reddit:${data.id}`, source: 'reddit', sourceName: `r/${sub}`,
    title: data.title, url: `https://www.reddit.com${data.permalink}`,
    published: new Date(data.created_utc * 1000).toISOString(),
    score: data.score, comments: data.num_comments,
    text: (data.selftext ?? '').slice(0, 1500), link: data.is_self ? undefined : data.url,
    links: extractLinks(data.is_self ? '' : data.url, data.selftext),
  }));
}

function redditFromRss(sub, xml) {
  return xml.split('<entry>').slice(1).map((entry) => ({
    key: `reddit:${tag(entry, 'id').replace(/^t3_/, '')}`, source: 'reddit', sourceName: `r/${sub}`,
    title: tag(entry, 'title'), url: entry.match(/<link href="([^"]+)"/)?.[1],
    published: tag(entry, 'published') || tag(entry, 'updated'),
    text: stripHtml(tag(entry, 'content')).slice(0, 1500),
    links: extractLinks(htmlToText(tag(entry, 'content'))),
  }));
}

async function collectReddit() {
  const { subs, limit } = sources.reddit;
  for (const sub of subs) {
    let posts;
    try {
      posts = redditFromJson(sub, await get(`https://www.reddit.com/r/${sub}/top.json?t=day&limit=${limit}`, 'application/json'));
    } catch (jsonError) {
      await sleep(sources.delayMs);
      try {
        posts = redditFromRss(sub, await get(`https://www.reddit.com/r/${sub}/top.rss?t=day&limit=${limit}`, 'application/atom+xml')).slice(0, limit);
      } catch (rssError) {
        failures.push(`reddit r/${sub}: json ${jsonError.message}, rss ${rssError.message}`);
      }
    }
    posts?.forEach(addItem);
    await sleep(sources.delayMs);
  }
}

async function collectHackerNews() {
  const { hours, minPoints, maxItems, queries } = sources.hackernews;
  const since = Math.floor(Date.now() / 1000) - hours * 3600;
  const hits = new Map();
  for (const query of queries) {
    const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story`
      + `&numericFilters=${encodeURIComponent(`created_at_i>${since},points>=${minPoints}`)}&hitsPerPage=30`;
    try {
      for (const hit of JSON.parse(await get(url, 'application/json')).hits) hits.set(hit.objectID, hit);
    } catch (error) {
      failures.push(`hn "${query}": ${error.message}`);
    }
  }
  [...hits.values()].sort((a, b) => b.points - a.points).slice(0, maxItems).forEach((hit) => {
    const text = htmlToText(hit.story_text);
    addItem({
      key: `hn:${hit.objectID}`, source: 'hackernews', sourceName: 'Hacker News',
      title: hit.title, url: `https://news.ycombinator.com/item?id=${hit.objectID}`, link: hit.url ?? undefined,
      published: hit.created_at, score: hit.points, comments: hit.num_comments,
      text: text.slice(0, 1500) || undefined, links: extractLinks(hit.url, text),
    });
  });
}

if (!existsSync(YT_DLP)) say('yt-dlp 가 없습니다. README 의 설치 명령을 먼저 실행하세요. 자막 없이 진행합니다.');
await retryTranscripts();
await collectYoutube();
await collectReddit();
await collectHackerNews();

inbox.runs.push({ at: new Date().toISOString(), stats, failures });
writeFileSync(inboxPath, JSON.stringify(inbox, null, 2));
writeFileSync(seenPath, JSON.stringify(seen, null, 2));
writeFileSync(retryPath, JSON.stringify(retry, null, 2));

for (const [source, s] of Object.entries(stats)) {
  say(`${source}: 가져옴 ${s.fetched} · 새 항목 ${s.new}${source === 'youtube' ? ` · 자막 ${s.transcripts} (재시도 성공 ${s.retried}, 미룸 ${s.deferred})` : ''}`);
}
say(`실패 ${failures.length}건${failures.length ? `\n  - ${failures.join('\n  - ')}` : ''}`);
say(`재시도 대기 ${Object.keys(retry).length}건`);
say(`저장: ${inboxPath}`);
