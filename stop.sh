#!/bin/bash
echo "🛑 Stopping containers..."
docker stop phishcamp-postgres phishcamp-redis phishcamp-mailhog 2>/dev/null
docker rm phishcamp-postgres phishcamp-redis phishcamp-mailhog 2>/dev/null
echo "✓ Done"
