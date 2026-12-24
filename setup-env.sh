#!/usr/bin/env bash
# Creates .env with random passwords. Run once, before the first "docker compose up".
set -euo pipefail
cd "$(dirname "$0")"
if [ -f .env ]; then echo ".env already exists, nothing changed."; exit 0; fi
rand() { LC_ALL=C tr -dc 'A-Za-z0-9' </dev/urandom | head -c "$1"; }
ADMIN=$(rand 14)
cat > .env <<ENV
POSTGRES_PASSWORD=$(rand 24)
ADMIN_PASSWORD=$ADMIN
SESSION_SECRET=$(rand 48)
ENV
echo "Created .env"
echo "Admin password (http://localhost:3002/admin): $ADMIN"
echo "You can change it any time in .env, then run: docker compose up -d"
