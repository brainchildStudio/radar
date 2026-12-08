#!/bin/zsh
# 공개판 다이제스트를 사이트 레포(brainchildStudio/radar)의 content/<날짜>.json 으로 커밋·푸시하고 Vercel 에 배포한다.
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
# Vercel 프로젝트 연결(Vercel 팀 brainchild-projects, 프로젝트 radar)
VERCEL_ORG="team_9I51mSERJMldcrL7aRlIqBfR"
VERCEL_PROJECT="prj_ie5heO0sjonXQcXwGNC0iNnX0Obq"

[[ -f "$SRC" ]] || { echo "공개 다이제스트가 없습니다: $SRC"; exit 1; }

# 1) 올리기 전 검사: JSON 꼴, 누수 검사
jq -e '.date and (.picks | type == "array")' "$SRC" >/dev/null || { echo "공개 다이제스트 꼴이 맞지 않아 올리지 않습니다"; exit 1; }
if ! node scripts/public-guard.mjs "$SRC"; then
  echo "누수 검사에 걸려 올리지 않습니다: $SRC"
  exit 1
fi

# 2) 작업용 얕은 사본에 커밋·푸시
if [[ ! -d "$REPO/.git" ]]; then
  git clone -q --depth 1 "$REMOTE" "$REPO"
fi
git -C "$REPO" fetch -q --depth 1 origin main
git -C "$REPO" reset -q --hard FETCH_HEAD
mkdir -p "$REPO/content"
cp "$SRC" "$REPO/content/$DAY.json"
git -C "$REPO" add "content/$DAY.json"
if git -C "$REPO" diff --cached --quiet; then
  echo "바뀐 것이 없어 커밋하지 않습니다"
  exit 0
fi
git -C "$REPO" commit -q -m "content: $DAY"
git -C "$REPO" push -q origin HEAD:main
echo "사이트 레포에 올림: content/$DAY.json ($(git -C "$REPO" rev-parse --short HEAD))"

# 3) 배포(GitHub 자동 배포가 없어 CLI 로)
if (( DEPLOY )); then
  mkdir -p "$REPO/.vercel"
  printf '{"projectId":"%s","orgId":"%s","projectName":"radar"}\n' "$VERCEL_PROJECT" "$VERCEL_ORG" > "$REPO/.vercel/project.json"
  vercel deploy --prod --yes --cwd "$REPO" >/dev/null
  echo "배포함: https://radar.brainchild.studio/d/$DAY"
fi
