#!/usr/bin/env bash
set -e

echo "=== 1. Docker Compose Status ==="
docker compose ps

echo "=== 2. PostgreSQL Seed Check ==="
docker exec -i afi-postgres psql -U afi_user -d afi_global -c "\dt"

echo "=== 3. Country Packs ==="
curl -sf "http://localhost:4000/api/countries" | node -e "const d = JSON.parse(require('fs').readFileSync(0,'utf8')); console.log('Total:', d.count, 'First:', d.countries[0]?.code, d.countries[0]?.tier);"
curl -sf "http://localhost:4000/api/countries?tier=sadc" | node -e "const d = JSON.parse(require('fs').readFileSync(0,'utf8')); console.log('SADC count:', d.count);"
curl -sf "http://localhost:4000/api/country/ZW" | node -e "const d = JSON.parse(require('fs').readFileSync(0,'utf8')); console.log('ZW override:', d.pack?.isOverride, 'Markets:', d.pack?.markets);"

echo "=== 4. Farm Risk + NASA POWER Assessment ==="
curl -sf "http://localhost:4000/api/farms/00000000-0000-4000-8000-000000000010/risk?days=14"

echo "=== 5. Next.js Web Health ==="
curl -s -o /dev/null -w "web HTTP %{http_code}\n" "http://localhost:3000"
