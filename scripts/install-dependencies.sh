#!/bin/bash

# Ballet Variation Judge - Dependency Installation Script
# This script will install all required dependencies for the project

set -e  # Exit on any error

echo "=========================================="
echo "Ballet Variation Judge - Setup Script"
echo "=========================================="
echo ""

# Check if Homebrew is installed
if ! command -v brew &> /dev/null; then
    echo "📦 Installing Homebrew..."
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
    
    # Add Homebrew to PATH for Apple Silicon Macs
    if [[ $(uname -m) == 'arm64' ]]; then
        echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile
        eval "$(/opt/homebrew/bin/brew shellenv)"
    fi
else
    echo "✅ Homebrew is already installed"
fi

echo ""
echo "📦 Installing Node.js..."
if ! command -v node &> /dev/null; then
    brew install node
    echo "✅ Node.js installed: $(node --version)"
else
    echo "✅ Node.js is already installed: $(node --version)"
fi

echo ""
echo "📦 Installing PostgreSQL..."
if ! command -v psql &> /dev/null; then
    brew install postgresql@15
    brew services start postgresql@15
    echo "✅ PostgreSQL installed and started"
else
    echo "✅ PostgreSQL is already installed"
    brew services start postgresql@15 2>/dev/null || echo "PostgreSQL service already running"
fi

echo ""
echo "📦 Installing Redis..."
if ! command -v redis-cli &> /dev/null; then
    brew install redis
    brew services start redis
    echo "✅ Redis installed and started"
else
    echo "✅ Redis is already installed"
    brew services start redis 2>/dev/null || echo "Redis service already running"
fi

echo ""
echo "📦 Installing npm dependencies..."
npm install
echo "✅ npm dependencies installed"

echo ""
echo "📦 Creating PostgreSQL database..."
if createdb ballet_judge 2>/dev/null; then
    echo "✅ Database 'ballet_judge' created"
else
    echo "⚠️  Database 'ballet_judge' may already exist"
fi

echo ""
echo "🧪 Running tests..."
npm test

echo ""
echo "=========================================="
echo "✅ Setup Complete!"
echo "=========================================="
echo ""
echo "You can now start the development server with:"
echo "  npm run dev"
echo ""
echo "Or run tests with:"
echo "  npm test"
echo ""
