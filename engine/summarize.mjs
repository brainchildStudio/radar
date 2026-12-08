// inbox 항목마다 짧은 한국어 요약을 만들어 data/summaries/<id>.json 에 캐시한다.
// 이미 있는 항목은 건너뛰고, 실패한 항목은 파일이 없으니 다음 실행에서 다시 시도한다.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = dirname(fileURLToPath(import.meta.url));
const DATA = join(ROOT, 'data');
const SUMMARIES = join(DATA, 'summaries');
const { model, batchSize, maxChars } = JSON.parse(readFileSync(join(ROOT, 'sources.json'), 'utf8')).summarize;
const today = process.argv[2] ?? new Date().toLocaleDateString('sv-SE');
const inboxPath = join(DATA, 'inbox', `${today}.json`);
const say = (line) => process.stdout.write(`${line}\n`);

if (!existsSync(inboxPath)) {
  say(`inbox 가 없습니다: ${inboxPath}`);
  process.exit(0);
}
mkdirSync(SUMMARIES, { recursive: true });

const idOf = (item) => item.key.replace(/[^A-Za-z0-9_-]/g, '_');
const fileOf = (item) => join(SUMMARIES, `${idOf(item)}.json`);
const items = JSON.parse(readFileSync(inboxPath, 'utf8')).items;
const todo = items.filter((item) => !existsSync(fileOf(item)));
say(`inbox ${items.length}건, 새 요약 대상 ${todo.length}건`);

const INSTRUCTIONS = `아래 항목마다 한국어로 3~5줄 요약을 쓴다(영어 출처도 한국어). 순서대로 담을 것:
무엇인가 / 핵심 주장 / 나오는 도구·명령·모델 이름 / API 키·결제·로그인 필요 여부(모르면 "불명") / 영상·글의 주장인지 공식 문서·릴리스 근거가 본문에 있는지.
본문이 없으면 제목과 메타데이터만으로 한두 줄만 쓰고 "본문 없음"이라고 적는다. 본문에 없는 내용을 지어내지 않는다. 과장 금지, em-dash 금지.
출력은 JSON 배열 하나만. 코드블록·설명 없이. 원소 형태: {"id":"<항목 id>","summary":"<요약>"}. 항목 수와 같아야 한다.`;

function bodyOf(item) {
  const body = item.transcript ?? item.text ?? item.description ?? '';
  return body.slice(0, maxChars);
}

function summarizeBatch(batch) {
  const input = batch.map((item) => JSON.stringify({
    id: idOf(item), source: item.source, name: item.sourceName, lang: item.lang ?? item.transcriptLang,
    title: item.title, url: item.url, link: item.link,
    kind: item.transcript ? '자막' : item.text ? '글 본문' : item.description ? '설명' : '없음',
    body: bodyOf(item),
  })).join('\n');
  const run = spawnSync('claude', ['-p', '--model', model, '--tools', '', '--no-session-persistence', '--output-format', 'json'], {
    input: `${INSTRUCTIONS}\n\n항목(한 줄에 하나, JSON):\n${input}`,
    encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 600_000,
  });
  if (run.status !== 0) throw new Error(`claude 종료 ${run.status}: ${(run.stderr || run.stdout).slice(0, 200)}`);
  const result = JSON.parse(run.stdout).result ?? '';
  const json = result.match(/\[[\s\S]*\]/)?.[0];
  if (!json) throw new Error('JSON 배열을 찾지 못했습니다');
  return JSON.parse(json);
}

const started = Date.now();
let done = 0;
let failed = 0;
for (let i = 0; i < todo.length; i += batchSize) {
  const batch = todo.slice(i, i + batchSize);
  try {
    const byId = new Map(summarizeBatch(batch).map((row) => [row.id, row.summary]));
    for (const item of batch) {
      const summary = byId.get(idOf(item));
      if (typeof summary !== 'string' || !summary.trim()) { failed += 1; continue; }
      writeFileSync(fileOf(item), `${JSON.stringify({ key: item.key, title: item.title, summary: summary.trim() }, null, 2)}\n`);
      done += 1;
    }
  } catch (error) {
    failed += batch.length;
    say(`묶음 실패(${batch.length}건, 다음 실행에서 재시도): ${error.message}`);
  }
}
say(`요약 ${done}건 새로 만듦, 실패 ${failed}건, ${Math.round((Date.now() - started) / 1000)}초`);

// 다이제스트 입력 한 장: 오늘 항목의 메타데이터와 요약. 스킬은 이 파일 하나만 Read 하면 된다(셸 반복문 권한이 필요 없게).
const INPUT_DIR = join(DATA, 'digest-input');
mkdirSync(INPUT_DIR, { recursive: true });
const sheet = items.map((item, index) => {
  const file = fileOf(item);
  const summary = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).summary : '(요약 없음: 제목으로만 판단)';
  const meta = [item.source, item.sourceName, item.lang ?? item.transcriptLang ?? ''].filter(Boolean).join(' · ');
  return `### [${index}] ${item.title}\n${item.key} · ${meta}\n${item.url ?? item.link ?? ''}\n${summary}\n`;
});
writeFileSync(join(INPUT_DIR, `${today}.md`), `# 다이제스트 입력 ${today} (${items.length}건)\n\n${sheet.join('\n')}`);
say(`다이제스트 입력: data/digest-input/${today}.md`);
