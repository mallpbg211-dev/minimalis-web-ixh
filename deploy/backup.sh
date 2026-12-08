#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="/var/www/ixh/backups"
REPO_DIR="/var/www/ixh/repo"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"

mkdir -p "${BACKUP_DIR}"
tar -czf "${BACKUP_DIR}/ixh-content-${TIMESTAMP}.tar.gz" \
  -C "${REPO_DIR}" web/content web/public/images/uploads

echo "Backup created at ${BACKUP_DIR}/ixh-content-${TIMESTAMP}.tar.gz"
