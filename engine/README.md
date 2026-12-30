# 테크 레이더 엔진

AI·개발 도구 쪽 새 영상과 글을 날마다 모으고, 독자 상에 맞는 것만 골라 공개 피드(`../content/<날짜>.json`)로 발행하는 엔진입니다.
스택: Node 24(의존성 없음) + yt-dlp(`engine/.venv`) + Claude Code 스킬. 화면은 없습니다. 사이트는 한 단계 위(레포 루트)입니다.

## 처음 한 번

```bash
cd engine
python3 -m venv .venv && .venv/bin/pip install yt-dlp
mkdir -p ~/.config/radar && $EDITOR ~/.config/radar/deny.txt   # 누수 검사 금지어, 한 줄에 하나
```

## 실행

```bash
npm run collect       # data/inbox/<날짜>.json 에 새 항목을 쌓습니다
npm run summarize     # inbox 항목마다 한국어 요약(haiku)을 data/summaries/<id>.json 에 캐시합니다
./run-public.sh       # 수집 -> 요약 -> 공개판 고르기(claude -p) -> 규칙 검사 -> 누수 검사 -> 사이트 발행
```

- 공개판은 `data/digest-public/<날짜>.json` 에 생기고, `scripts/public-publish.sh` 가 규칙 검사(`public-check.mjs --fix`, 어긋난 글과 수집물에 없는 도구 주소를 뺌)를 거치고 누수 검사를 통과한 날만 `data/public-site-repo`(사이트 레포 얕은 사본)에 `content/<날짜>.json` 으로 커밋·푸시한 뒤 Cloudflare Pages 에 배포합니다. 사람이 쓰는 사이트 클론은 건드리지 않습니다. 배포에서 멈췄으면 `scripts/public-publish.sh <날짜>` 만 다시 돌립니다(바뀐 것이 없어도 배포까지 갑니다). `run-public.sh` 를 다시 돌리면 수집과 고르기부터 새로 해서 이미 낸 글이 바뀔 수 있습니다.
- 발행 없이 확인하려면 `node scripts/public-guard.mjs data/digest-public/<날짜>.json` 과 `node scripts/public-check.mjs data/digest-public/<날짜>.json` 으로 검사만 돌립니다.
- 요약 단계가 `data/digest-input/<날짜>.md`(개인·팀 다이제스트용)와 `<날짜>.public.md`(원문 앞부분, 링크, 협찬 표시, 지난 14일 목록이 더 든 공개판용)를 씁니다.
- 같은 날 다시 돌리면 새 항목만 같은 inbox 에 더해집니다. 이미 본 항목은 `data/seen.json` 이 거릅니다.
- `data/` 와 `.venv/` 는 git 에 올리지 않습니다. 로그는 `data/logs/<날짜>.log`.

## 소스 고치기

`sources.json` 하나만 고치면 됩니다.

- 되풀이·상한 숫자: `rules`(`historyDays` 14, `channelPerDay` 1, `window` 7, `channelPerWindow` 2, `uncapped` 는 상한을 안 두는 곳, `dailyTools` 는 날마다 다뤄서 같은 저장소라는 이유로는 빼지 않는 도구, `excerptChars` 원문 길이). `dailyTools` 는 `github.com/주인/이름` 꼴로 적습니다.
- 유튜브 채널: `youtube.channels` 에 `{ "name", "id", "lang" }` 을 더합니다. `lang` 은 `ko` 또는 `en` 이고, 그 언어 자막을 먼저 받습니다.
  채널 id 는 영상 하나나 핸들로 알아냅니다.
  `.venv/bin/yt-dlp --skip-download --print channel_id "https://www.youtube.com/watch?v=<영상id>"`
  `.venv/bin/yt-dlp --skip-download --playlist-items 1 --print channel_id "https://www.youtube.com/@<핸들>/videos"`
- 유튜브는 `maxAgeDays`(기본 3일) 안에 올라온 영상만 받고, 새 영상만 자막을 받습니다(채널 `lang` 우선, 없으면 다른 언어).
- 서브레딧: `reddit.subs` 에 이름만 더합니다.
- HN: `hackernews.queries` 검색어, `minPoints` 최소 점수.
- 요청 간격은 `delayMs`, 자막 요청 간격은 `transcript.delayMs`(영어 자막 429 때문에 8초) 입니다.
- 자막이 429 로 막힌 영상은 `data/retry.json` 에 남아 다음 실행 때 먼저 다시 받습니다(최대 3번). 받으면 그날 inbox 에 들어갑니다.

## 요약 단계

고르기가 자막 전문을 읽지 않도록 `summarize.mjs` 가 항목마다 3~5줄 요약을 한 번만 만듭니다.

- 이미 `data/summaries/<id>.json` 이 있는 항목은 건너뜁니다. 실패한 항목은 파일이 없으니 다음 실행에서 다시 시도합니다.
- 모델과 묶음 크기, 영상당 자막 입력 한도는 `sources.json` 의 `summarize`(`model`, `batchSize`, `maxChars`) 한 곳에서 고칩니다.

## 고르는 기준

`.claude/skills/radar-digest-public/SKILL.md` 와 `docs/public-feed-plan.md` 에 있습니다.

## 알려진 한계

- 레딧은 로그인 없는 요청을 막는 경우가 있습니다(403·429). 막히면 그날 레딧은 비고 실패 목록에 이유가 남습니다. 공식 API(OAuth 앱 등록)로 바꾸는 것은 키 작업이라 뒤로 미뤘습니다.
- 자막이 없는 영상은 제목과 설명만으로 판단합니다.
