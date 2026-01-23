#!/bin/bash

# Ballet Variation Judge - Heroku Deployment Script
# This script automates the deployment process to Heroku

set -e  # Exit on error

echo "🎭 Ballet Variation Judge - Heroku Deployment"
echo "=============================================="
echo ""

# Check if Heroku CLI is installed
if ! command -v heroku &> /dev/null; then
    echo "❌ Heroku CLI is not installed."
    echo "Please install it from: https://devcenter.heroku.com/articles/heroku-cli"
    exit 1
fi

echo "✅ Heroku CLI found"
echo ""

# Login to Heroku
echo "📝 Logging in to Heroku..."
heroku login

# Create backend app
echo ""
echo "🚀 Creating backend app..."
read -p "Enter backend app name (e.g., ballet-judge-api): " BACKEND_APP
heroku create $BACKEND_APP

# Create frontend app
echo ""
echo "🚀 Creating frontend app..."
read -p "Enter frontend app name (e.g., ballet-judge-web): " FRONTEND_APP
heroku create $FRONTEND_APP

# Add PostgreSQL
echo ""
echo "🗄️  Adding PostgreSQL database..."
heroku addons:create heroku-postgresql:essential-0 -a $BACKEND_APP

# Add Redis
echo ""
echo "🔴 Adding Redis..."
heroku addons:create heroku-redis:mini -a $BACKEND_APP

# Generate JWT secret
echo ""
echo "🔐 Generating JWT secret..."
JWT_SECRET=$(openssl rand -base64 32)

# Set environment variables for backend
echo ""
echo "⚙️  Setting environment variables..."
heroku config:set \
  NODE_ENV=production \
  JWT_SECRET=$JWT_SECRET \
  JWT_EXPIRES_IN=24h \
  STORAGE_TYPE=local \
  STORAGE_PATH=/tmp/uploads \
  TEMP_DIR=/tmp/temp \
  -a $BACKEND_APP

# Deploy backend
echo ""
echo "📦 Deploying backend..."
git remote add heroku-backend https://git.heroku.com/$BACKEND_APP.git
git push heroku-backend main

# Run migrations
echo ""
echo "🔄 Running database migrations..."
heroku run npm run migrate -a $BACKEND_APP || echo "⚠️  Migration script not found, skipping..."

# Seed database
echo ""
echo "🌱 Seeding database..."
heroku run npm run seed -a $BACKEND_APP || echo "⚠️  Seed script not found, skipping..."

# Scale worker
echo ""
echo "👷 Scaling worker dyno..."
heroku ps:scale worker=1 -a $BACKEND_APP

# Get backend URL
BACKEND_URL=$(heroku info -a $BACKEND_APP | grep "Web URL" | awk '{print $3}')

# Deploy frontend
echo ""
echo "📦 Deploying frontend..."
cd client

# Create package.json for Heroku if needed
if [ ! -f "package.json" ]; then
    echo "⚠️  No package.json found in client directory"
    exit 1
fi

# Initialize git if needed
if [ ! -d ".git" ]; then
    git init
    git add .
    git commit -m "Initial frontend commit"
fi

# Add Heroku remote
git remote add heroku https://git.heroku.com/$FRONTEND_APP.git

# Create Procfile for frontend
echo "web: npx serve -s build -l \$PORT" > Procfile
git add Procfile
git commit -m "Add Procfile" || true

# Set frontend environment variables
heroku config:set REACT_APP_API_URL=$BACKEND_URL -a $FRONTEND_APP

# Deploy frontend
git push heroku main

cd ..

# Display summary
echo ""
echo "=============================================="
echo "✅ Deployment Complete!"
echo "=============================================="
echo ""
echo "Backend URL:  $BACKEND_URL"
echo "Frontend URL: $(heroku info -a $FRONTEND_APP | grep 'Web URL' | awk '{print $3}')"
echo ""
echo "📊 View backend logs:  heroku logs --tail -a $BACKEND_APP"
echo "📊 View frontend logs: heroku logs --tail -a $FRONTEND_APP"
echo ""
echo "🎉 Your Ballet Variation Judge is now live!"
echo ""
