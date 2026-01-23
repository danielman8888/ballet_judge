#!/bin/bash

# Ballet Variation Judge - Manual Local Demo Setup (No Docker)
# This script sets up and starts the application using local services

set -e  # Exit on error

echo "🎭 Ballet Variation Judge - Manual Local Demo Setup"
echo "===================================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "Install with: brew install node"
    exit 1
fi
echo -e "${GREEN}✅ Node.js found: $(node --version)${NC}"

# Check npm
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✅ npm found: $(npm --version)${NC}"

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
    echo -e "${YELLOW}⚠️  PostgreSQL not found${NC}"
    echo "Install with: brew install postgresql@15"
    echo "Or continue without database (limited functionality)"
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
    SKIP_DB=true
else
    echo -e "${GREEN}✅ PostgreSQL found${NC}"
    SKIP_DB=false
fi

# Check Redis
if ! command -v redis-cli &> /dev/null; then
    echo -e "${YELLOW}⚠️  Redis not found${NC}"
    echo "Install with: brew install redis"
    echo "Or continue without Redis (video processing won't work)"
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
    SKIP_REDIS=true
else
    echo -e "${GREEN}✅ Redis found${NC}"
    SKIP_REDIS=false
fi

# Check ffmpeg
if ! command -v ffmpeg &> /dev/null; then
    echo -e "${YELLOW}⚠️  ffmpeg not found${NC}"
    echo "Install with: brew install ffmpeg"
    echo "Video processing will not work without ffmpeg"
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    echo -e "${GREEN}✅ ffmpeg found${NC}"
fi

echo ""
echo "📦 Installing dependencies..."

# Install backend dependencies
if [ ! -d "node_modules" ]; then
    echo "Installing backend dependencies..."
    npm install
else
    echo "Backend dependencies already installed"
fi

# Install frontend dependencies
if [ ! -d "client/node_modules" ]; then
    echo "Installing frontend dependencies..."
    cd client
    npm install
    cd ..
else
    echo "Frontend dependencies already installed"
fi

echo ""

# Set up environment file
if [ ! -f ".env" ]; then
    echo "📝 Creating .env file..."
    cat > .env << 'EOF'
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=ballet_judge
DB_USER=postgres
DB_PASSWORD=postgres

REDIS_HOST=localhost
REDIS_PORT=6379

JWT_SECRET=local-dev-secret-change-in-production
JWT_EXPIRES_IN=24h

STORAGE_TYPE=local
STORAGE_PATH=./uploads
TEMP_DIR=./temp
EOF
    echo -e "${GREEN}✅ .env file created${NC}"
else
    echo ".env file already exists"
fi

# Create upload directories
mkdir -p uploads temp
echo -e "${GREEN}✅ Upload directories created${NC}"

echo ""

# Start PostgreSQL if not running
if [ "$SKIP_DB" = false ]; then
    if ! pg_isready -q 2>/dev/null; then
        echo "🚀 Starting PostgreSQL..."
        brew services start postgresql@15 2>/dev/null || brew services start postgresql 2>/dev/null || true
        sleep 3
    fi
    
    # Create database if it doesn't exist
    if ! psql -lqt | cut -d \| -f 1 | grep -qw ballet_judge; then
        echo "📊 Creating database..."
        createdb ballet_judge 2>/dev/null || true
    fi
    
    echo -e "${GREEN}✅ Database ready${NC}"
fi

# Start Redis if not running
if [ "$SKIP_REDIS" = false ]; then
    if ! redis-cli ping &>/dev/null; then
        echo "🚀 Starting Redis..."
        brew services start redis
        sleep 2
    fi
    echo -e "${GREEN}✅ Redis ready${NC}"
fi

echo ""
echo "🏗️  Building TypeScript..."
npm run build

echo ""
echo "=============================================="
echo -e "${GREEN}✅ Setup Complete!${NC}"
echo "=============================================="
echo ""
echo "🚀 Starting services in separate terminals..."
echo ""
echo "You need to run these commands in 3 separate terminal windows:"
echo ""
echo -e "${YELLOW}Terminal 1 - Backend API:${NC}"
echo "  npm run dev"
echo ""
echo -e "${YELLOW}Terminal 2 - Frontend:${NC}"
echo "  cd client && npm start"
echo ""
echo -e "${YELLOW}Terminal 3 - Worker (optional, for video processing):${NC}"
echo "  npm run worker"
echo ""
echo "=============================================="
echo ""
echo "Or use the helper script to start everything:"
echo "  ./run-all-services.sh"
echo ""
echo "🌐 Access Points (after starting services):"
echo "   Frontend:  http://localhost:3000 (React default)"
echo "   Backend:   http://localhost:3000 (Express)"
echo ""
echo "📝 Demo Account (create in the app):"
echo "   Email:     demo@example.com"
echo "   Password:  Demo123456"
echo ""
echo "📚 Documentation:"
echo "   LOCAL_DEMO_SETUP.md - Complete setup guide"
echo "   DEMO_QUICK_START.md - Quick reference"
echo ""
