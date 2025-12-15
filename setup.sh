#!/bin/bash

# PhishCamp Setup Script (no docker-compose)
set -e

echo "🚀 PhishCamp Setup"
echo "=================="
echo ""

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Check Docker
echo "📦 Checking Docker..."
if ! docker info &> /dev/null; then
    echo -e "${RED}❌ Docker not running. Start Docker first.${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Docker ready${NC}"

# Check Node
echo "📦 Checking Node.js..."
echo -e "${GREEN}✓ Node.js $(node -v)${NC}"

# Install deps
echo ""
echo "📦 Installing dependencies..."
npm install --legacy-peer-deps
echo -e "${GREEN}✓ Done${NC}"

# Create .env
echo ""
if [ ! -f "apps/api/.env" ]; then
    cp apps/api/.env.example apps/api/.env
    echo -e "${GREEN}✓ Created apps/api/.env${NC}"
else
    echo -e "${YELLOW}⚠ apps/api/.env exists${NC}"
fi

# Start containers with plain docker
echo ""
echo "🐳 Starting Docker containers..."

# Stop existing if any
docker rm -f phishcamp-postgres phishcamp-redis phishcamp-mailhog 2>/dev/null || true

# PostgreSQL
docker run -d \
  --name phishcamp-postgres \
  -e POSTGRES_USER=phishcamp \
  -e POSTGRES_PASSWORD=phishcamp_secret \
  -e POSTGRES_DB=phishcamp \
  -p 5432:5432 \
  postgres:15-alpine

# Redis
docker run -d \
  --name phishcamp-redis \
  -p 6379:6379 \
  redis:7-alpine

# MailHog
docker run -d \
  --name phishcamp-mailhog \
  -p 1025:1025 \
  -p 8025:8025 \
  mailhog/mailhog

echo -e "${GREEN}✓ Containers started${NC}"

# Wait for PostgreSQL
echo ""
echo "⏳ Waiting for PostgreSQL..."
sleep 5
for i in {1..20}; do
    if docker exec phishcamp-postgres pg_isready -U phishcamp &> /dev/null; then
        break
    fi
    sleep 2
done
echo -e "${GREEN}✓ PostgreSQL ready${NC}"

# Prisma
echo ""
echo "🗃️  Running migrations..."
cd apps/api
npx prisma generate
npx prisma db push
cd ../..
echo -e "${GREEN}✓ Database ready${NC}"

echo ""
echo "=========================================="
echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo "Run: ./dev.sh"
echo ""
echo "  Frontend: http://localhost:3000"
echo "  API:      http://localhost:4000"
echo "  MailHog:  http://localhost:8025"
echo "=========================================="
