#!/bin/bash
set -e

echo "🚀 PhishCamp Dev Server"
echo ""

# Check containers
if ! docker ps | grep -q phishcamp-postgres; then
    echo "Starting containers..."
    docker start phishcamp-postgres phishcamp-redis phishcamp-mailhog 2>/dev/null || ./setup.sh
fi

echo "URLs:"
echo "  Frontend: http://localhost:3000"
echo "  API:      http://localhost:4000"
echo "  MailHog:  http://localhost:8025"
echo ""

npm run dev
