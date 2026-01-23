#!/bin/bash

# Ballet Variation Judge - Stop Demo Script

echo "🛑 Stopping Ballet Variation Judge Demo..."
echo ""

# Check if docker-compose is available
if ! command -v docker-compose &> /dev/null; then
    DOCKER_COMPOSE="docker compose"
else
    DOCKER_COMPOSE="docker-compose"
fi

# Stop containers
$DOCKER_COMPOSE down

echo ""
echo "✅ Demo stopped successfully"
echo ""
echo "To start again: ./start-demo.sh"
echo "To reset completely: docker-compose down -v && ./start-demo.sh"
