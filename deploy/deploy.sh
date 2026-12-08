#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="/var/www/ixh/repo"
RELEASES_DIR="/var/www/ixh/releases"
CURRENT_LINK="/var/www/ixh/current"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
RELEASE_PATH="${RELEASES_DIR}/${TIMESTAMP}"

cd "${REPO_DIR}/web"
npm ci --production=false
npm run build

mkdir -p "${RELEASE_PATH}"
cp -R "${REPO_DIR}/web/out/." "${RELEASE_PATH}/"
ln -sfn "${RELEASE_PATH}" "${CURRENT_LINK}"

cd "${REPO_DIR}/server"
npm ci --production=false
npm run build
sudo systemctl restart ixh-cms
sudo nginx -t && sudo systemctl reload nginx

echo "Deployed release ${TIMESTAMP} successfully."
