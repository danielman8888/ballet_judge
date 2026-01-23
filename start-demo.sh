#!/bin/bash

# Ballet Variation Judge - Local Demo Startup Script
# This script sets up and starts the entire application for local demos

set -e  # Exit on error

echo "🎭 Ballet Variation Judge - Local Demo Setup"
echo "=============================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker is not installed${NC}"
    echo "Please install Docker Desktop from: https://www.docker.com/products/docker-desktop"
    exit 1
fi

echo -e "${GREEN}✅ Docker found${NC}"

# Check if Docker is running
if ! docker info &> /dev/null; then
    echo -e "${RED}❌ Docker is not running${NC}"
    echo "Please start Docker Desktop and try again"
    exit 1
fi

echo -e "${GREEN}✅ Docker is running${NC}"
echo ""

# Check if docker-compose is available
if ! command -v docker-compose &> /dev/null; then
    echo -e "${YELLOW}⚠️  docker-compose not found, using 'docker compose' instead${NC}"
    DOCKER_COMPOSE="docker compose"
else
    DOCKER_COMPOSE="docker-compose"
fi

# Stop any existing containers
echo "🛑 Stopping any existing containers..."
$DOCKER_COMPOSE down 2>/dev/null || true
echo ""

# Pull/build images
echo "🏗️  Building Docker images (this may take a few minutes on first run)..."
$DOCKER_COMPOSE build
echo ""

# Start services
echo "🚀 Starting services..."
$DOCKER_COMPOSE up -d
echo ""

# Wait for services to be healthy
echo "⏳ Waiting for services to start..."
sleep 10

# Check service status
echo ""
echo "📊 Service Status:"
$DOCKER_COMPOSE ps
echo ""

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
for i in {1..30}; do
    if $DOCKER_COMPOSE exec -T postgres pg_isready -U postgres &> /dev/null; then
        echo -e "${GREEN}✅ Database is ready${NC}"
        break
    fi
    if [ $i -eq 30 ]; then
        echo -e "${RED}❌ Database failed to start${NC}"
        echo "Check logs with: docker-compose logs postgres"
        exit 1
    fi
    sleep 1
done

# Run database migrations
echo ""
echo "🔄 Running database migrations..."
$DOCKER_COMPOSE exec -T api npm run migrate 2>/dev/null || echo -e "${YELLOW}⚠️  No migration script found, skipping...${NC}"

# Seed database
echo ""
echo "🌱 Seeding database with sample variations..."
$DOCKER_COMPOSE exec -T api npm run seed 2>/dev/null || echo -e "${YELLOW}⚠️  No seed script found, skipping...${NC}"

# Display success message
echo ""
echo "=============================================="
echo -e "${GREEN}✅ Demo Environment Ready!${NC}"
echo "=============================================="
echo ""
echo "🌐 Access Points:"
echo "   Frontend:  http://localhost:3001"
echo "   Backend:   http://localhost:3000"
echo "   Health:    http://localhost:3000/health"
echo ""
echo "📝 Demo Account (create this in the app):"
echo "   Email:     demo@example.com"
echo "   Password:  Demo123456"
echo ""
echo "📊 Useful Commands:"
echo "   View logs:        docker-compose logs -f"
echo "   View API logs:    docker-compose logs -f api"
echo "   View worker logs: docker-compose logs -f worker"
echo "   Stop demo:        docker-compose down"
echo "   Reset demo:       docker-compose down -v && ./start-demo.sh"
echo ""
echo "📚 Documentation:"
echo "   Local Setup:  LOCAL_DEMO_SETUP.md"
echo "   User Manual:  USER_MANUAL.md"
echo "   Deployment:   DEPLOYMENT_README.md"
echo ""
echo "🎬 Ready to demo! Open http://localhost:3001 in your browser"
echo ""

# Optionally open browser
read -p "Open browser now? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    if command -v open &> /dev/null; then
        open http://localhost:3001
    elif command -v xdg-open &> /dev/null; then
        xdg-open http://localhost:3001
    else
        echo "Please open http://localhost:3001 in your browser"
    fi
fi

echo ""
echo "🎉 Enjoy your demo!"
