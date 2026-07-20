#!/usr/bin/env bash
set -euo pipefail

DEPLOY_HOST="${PAPERCLIP_DEPLOY_HOST:-max@172.19.5.88}"
REMOTE_ROOT="/Users/max/.local/share/paperclip"
REMOTE_UI_DIST="/Users/max/.local/share/paperclip/app/lib/node_modules/paperclipai/node_modules/@paperclipai/server/ui-dist"
STAMP="$(date +%Y%m%d-%H%M%S)"
REMOTE_STAGE="${REMOTE_ROOT}/ui-dist-stage-zh-${STAMP}"
REMOTE_BACKUP="${REMOTE_ROOT}/backups/ui-dist-pre-zh-${STAMP}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

cd "${REPO_ROOT}"
corepack pnpm --filter @paperclipai/ui typecheck
corepack pnpm --filter @paperclipai/ui build

ssh "${DEPLOY_HOST}" "mkdir -p '${REMOTE_STAGE}' '${REMOTE_ROOT}/backups'"
rsync -az --delete "${REPO_ROOT}/ui/dist/" "${DEPLOY_HOST}:${REMOTE_STAGE}/"
ssh "${DEPLOY_HOST}" "test -f '${REMOTE_STAGE}/index.html' && test -d '${REMOTE_UI_DIST}' && mv '${REMOTE_UI_DIST}' '${REMOTE_BACKUP}' && mv '${REMOTE_STAGE}' '${REMOTE_UI_DIST}'"

echo "Deployed zh-CN UI to ${DEPLOY_HOST}"
echo "Rollback backup: ${REMOTE_BACKUP}"
