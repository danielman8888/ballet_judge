#!/bin/bash

# Ballet Variation Judge - Quick UI Demo
# This starts just the frontend to show the interface

echo "🎭 Ballet Variation Judge - Quick UI Demo"
echo "=========================================="
echo ""

# Add common Node.js paths to PATH
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

# Check if node is available
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found"
    echo "Please install Node.js from: https://nodejs.org"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"
echo "✅ npm found: $(npm --version)"
echo ""

# Navigate to client directory
cd client

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies (this may take a few minutes)..."
    npm install
    echo ""
fi

echo "🚀 Starting React development server..."
echo ""
echo "The app will open automatically in your browser at:"
echo "   http://localhost:3000"
echo ""
echo "Note: Without the backend running, you can:"
echo "  ✅ View the user interface"
echo "  ✅ See all the pages and components"
echo "  ❌ Cannot create accounts or upload videos"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""
echo "=========================================="
echo ""

# Start the React app
npm start
