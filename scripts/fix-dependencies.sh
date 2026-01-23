#!/bin/bash

# Fix Dependencies Script
# This fixes the "Cannot find module 'ajv/dist/compile/codegen'" error

echo "🔧 Fixing Dependencies..."
echo ""

# Add Node.js to PATH
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

cd client

echo "1️⃣ Removing old dependencies..."
rm -rf node_modules package-lock.json

echo ""
echo "2️⃣ Clearing npm cache..."
npm cache clean --force

echo ""
echo "3️⃣ Reinstalling dependencies (this may take 2-3 minutes)..."
npm install

echo ""
echo "✅ Dependencies fixed!"
echo ""
echo "Now try starting the app:"
echo "  cd client"
echo "  npm start"
