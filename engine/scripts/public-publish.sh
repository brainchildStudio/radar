#!/bin/zsh
# 공개판 다이제스트를 사이트 레포(brainchildStudio/radar)의 content/<날짜>.json 으로 커밋·푸시하고 Cloudflare Pages 에 배포한다.
# 누수 검사(public-guard)에 걸리면 그날은 올리지 않는다. 사람이 쓰는 사이트 클론은 건드리지 않고 data/public-site-repo 얕은 사본에서만 커밋한다.
# 사용: scripts/public-publish.sh [YYYY-MM-DD] [--no-deploy]
set -eu
setopt pipefail

RADAR_DIR="${0:A:h:h}"
cd "$RADAR_DIR"
DAY="$(date +%F)"
DEPLOY=1
for a in "$@"; do
  case "$a" in
    --no-deploy) DEPLOY=0 ;;
    *) DAY="$a" ;;
  esac
done
SRC="data/digest-public/$DAY.json"
REPO="data/public-site-repo"
REMOTE="git@github-personal:brainchildStudio/radar.git"
# 배포 도구(개인 Cloudflare Pages). 토큰은 키체인 cloudflare-personal 에서 읽는다
CF_PAGES="${RADAR_CF_PAGES:-$HOME/Works_jiyu/.claude/scripts/cf-pages.mjs}"

[[ -f "$SRC" ]] || { echo "공개 다이제스트가 없습니다: $SRC"; exit 1; }

# 1) 올리기 전 검사: JSON 꼴, 그날 것인지(날짜가 틀리면 다른 날 수집물과 맞춰 보게 된다)
jq -e --arg day "$DAY" '.date == $day and (.picks | type == "array")' "$SRC" >/dev/null || { echo "공개 다이제스트의 날짜가 $DAY 이 아니거나 꼴이 맞지 않아 올리지 않습니다"; exit 1; }

# 2) 작업용 얕은 사본을 최신으로. 지난 호를 여기서 읽는다
if [[ ! -d "$REPO/.git" ]]; then
  git clone -q --depth 1 "$REMOTE" "$REPO"
fi
git -C "$REPO" fetch -q --depth 1 origin main
git -C "$REPO" reset -q --hard FETCH_HEAD
mkdir -p "$REPO/content"

# 3) 규칙에 어긋난 글과 수집물에 없는 도구 주소를 빼고, 누수 검사
node scripts/public-check.mjs "$SRC" --fix
if ! node scripts/public-guard.mjs "$SRC"; then
  echo "누수 검사에 걸려 올리지 않습니다: $SRC"
  exit 1
fi

# 발행 시각(RSS 가 씀). 이미 낸 날짜는 처음 값을 지키고, 시각 없이 낸 옛 호에는 붙이지 않는다
PUBLISHED="$REPO/content/$DAY.json"
if [[ -f "$PUBLISHED" ]]; then
  AT="$(jq -r '.publishedAt // empty' "$PUBLISHED")"
else
  AT="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
fi
jq --arg at "$AT" 'if $at == "" then del(.publishedAt) else .publishedAt = $at end' "$SRC" > "$SRC.tmp"
mv "$SRC.tmp" "$SRC"

# 4) 커밋·푸시. 바뀐 것이 없어도 배포는 다시 한다(앞선 실행이 배포에서 멈췄을 수 있다)
cp "$SRC" "$REPO/content/$DAY.json"
git -C "$REPO" add "content/$DAY.json"
if git -C "$REPO" diff --cached --quiet; then
  echo "바뀐 것이 없어 커밋하지 않습니다"
else
  git -C "$REPO" commit -q -m "content: $DAY"
  git -C "$REPO" push -q origin HEAD:main
  echo "사이트 레포에 올림: content/$DAY.json ($(git -C "$REPO" rev-parse --short HEAD))"
fi

# 5) 배포(GitHub 자동 배포가 없어 CLI 로)
if (( DEPLOY )); then
  (cd "$REPO" && CI=1 pnpm install --frozen-lockfile >/dev/null && pnpm build >/dev/null)
  node "$CF_PAGES" "$REPO/dist" brainchild-radar --config "$REPO/vercel.json" >/dev/null
  echo "배포함: https://radar.brainchild.studio/d/$DAY"
fi
