#!/usr/bin/env bash
set -euo pipefail

RELEASES_DIR="/var/www/ixh/releases"
CURRENT_LINK="/var/www/ixh/current"
TARGET_RELEASE="${1:-}"

if [ -z "${TARGET_RELEASE}" ]; then
  echo "Available releases:"
  ls -1t "${RELEASES_DIR}"
  echo "Usage: ./rollback.sh <release-timestamp>"
  exit 1
fi

if [ ! -d "${RELEASES_DIR}/${TARGET_RELEASE}" ]; then
  echo "Error: Release ${TARGET_RELEASE} not found."
  exit 1
fi

ln -sfn "${RELEASES_DIR}/${TARGET_RELEASE}" "${CURRENT_LINK}"
sudo systemctl reload nginx
echo "Rolled back to release ${TARGET_RELEASE}."
