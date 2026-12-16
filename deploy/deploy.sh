#!/usr/bin/env bash
#
# bmi.ozodbek.codes — frontend'ni serverga chiqarish.
#
#   ./deploy/deploy.sh              # build + rsync (eng ko'p ishlatiladigan)
#   ./deploy/deploy.sh --push       # avval GitHubga push, keyin deploy
#   ./deploy/deploy.sh --no-build   # mavjud dist ni ko'chiradi
#
# Serverga kod /var/www/bmi.ozodbek.codes/dist ga tushadi (nginx shu papkani
# xizmat qiladi). Statik fayllar uchun nginx'ni reload qilish shart emas.
#
set -euo pipefail

HOST="${DEPLOY_HOST:-serfayz}"
REMOTE_DIR="${DEPLOY_DIR:-/var/www/bmi.ozodbek.codes/dist}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BRANCH="${DEPLOY_BRANCH:-master}"

DO_PUSH=0
DO_BUILD=1

for arg in "$@"; do
  case "$arg" in
    --push)     DO_PUSH=1 ;;
    --no-build) DO_BUILD=0 ;;
    -h|--help)  sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "Noma'lum argument: $arg" >&2; exit 1 ;;
  esac
done

log() { printf '\033[1;32m▸\033[0m %s\n' "$*"; }
die() { printf '\033[1;31m✗\033[0m %s\n' "$*" >&2; exit 1; }

ssh -o BatchMode=yes -o ConnectTimeout=10 "$HOST" true 2>/dev/null \
  || die "ssh $HOST ishlamadi — ~/.ssh/config dagi alias va kalitni tekshiring."

if [[ $DO_PUSH -eq 1 ]]; then
  log "GitHubga push ($BRANCH)"
  git -C "$ROOT" push origin "$BRANCH"
fi

if [[ $DO_BUILD -eq 1 ]]; then
  log "Frontend qurilmoqda (vite build)"
  ( cd "$ROOT/frontend" && npm run build )
fi

[[ -d "$ROOT/frontend/dist" ]] || die "frontend/dist topilmadi — avval build qiling."

log "Fayllar ko'chirilmoqda → $HOST:$REMOTE_DIR"
rsync -az --delete --chmod=D2775,F664 \
  "$ROOT/frontend/dist/" "$HOST:$REMOTE_DIR/"

log "Tekshiruv"
size="$(ssh -o BatchMode=yes "$HOST" "du -sh '$REMOTE_DIR' | cut -f1")"
code="$(curl -s -o /dev/null -w '%{http_code}' -m 20 https://bmi.ozodbek.codes/ || echo '???')"
log "Serverdagi hajm: $size · https://bmi.ozodbek.codes/ → HTTP $code"
