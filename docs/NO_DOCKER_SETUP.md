# 🎬 Ballet Variation Judge - No Docker Setup

## Quick Start (Without Docker)

If you don't have Docker installed, you can still run the demo using local services on your Mac.

---

## Prerequisites

You need these installed on your Mac:

### Required
- ✅ **Node.js 18+** (you likely have this)
- ✅ **npm** (comes with Node.js)

### Optional (for full functionality)
- **PostgreSQL** - For database (can skip for basic demo)
- **Redis** - For video processing queue (can skip for basic demo)
- **ffmpeg** - For video analysis (can skip for basic demo)

---

## Option 1: Minimal Setup (Just Frontend)

If you just want to see the UI without backend functionality:

```bash
# Install frontend dependencies
cd client
npm install

# Start frontend
npm start
```

Open http://localhost:3000 - You'll see the UI but can't upload videos without the backend.

---

## Option 2: Full Setup (Recommended)

### Step 1: Install Required Services

```bash
# Install PostgreSQL
brew install postgresql@15
brew services start postgresql@15

# Install Redis
brew install redis
brew services start redis

# Install ffmpeg
brew install ffmpeg

# Verify installations
psql --version
redis-cli --version
ffmpeg -version
```

### Step 2: Run Setup Script

```bash
# Make script executable
chmod +x start-demo-manual.sh

# Run setup
./start-demo-manual.sh
```

This script will:
- ✅ Check all dependencies
- ✅ Install npm packages
- ✅ Create .env file
- ✅ Create upload directories
- ✅ Start PostgreSQL and Redis
- ✅ Create database
- ✅ Build TypeScript

### Step 3: Start Services

**Option A: Use tmux (recommended)**
```bash
# Install tmux if needed
brew install tmux

# Start all services
chmod +x run-all-services.sh
./run-all-services.sh

# View services
tmux attach -t ballet-judge

# Detach from tmux: Ctrl+B, then D
```

**Option B: Manual (3 separate terminals)**

Terminal 1 - Backend:
```bash
npm run dev
```

Terminal 2 - Frontend:
```bash
cd client
npm start
```

Terminal 3 - Worker:
```bash
npm run worker
```

### Step 4: Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3000

---

## Option 3: Simplified Setup (No Database)

If you don't want to install PostgreSQL/Redis:

### Step 1: Install Dependencies

```bash
# Backend
npm install

# Frontend
cd client
npm install
cd ..
```

### Step 2: Create Minimal .env

```bash
cat > .env << 'EOF'
PORT=3000
NODE_ENV=development
STORAGE_TYPE=local
STORAGE_PATH=./uploads
TEMP_DIR=./temp
JWT_SECRET=demo-secret
EOF
```

### Step 3: Start Frontend Only

```bash
cd client
npm start
```

**Note**: Without backend, you can only view the UI. No video uploads or analysis.

---

## Stopping Services

### If using tmux:
```bash
tmux kill-session -t ballet-judge
```

### If using run-all-services.sh:
```bash
./stop-all-services.sh
```

### If running manually:
Press `Ctrl+C` in each terminal window

---

## Troubleshooting

### "Port 3000 already in use"

```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>
```

### "PostgreSQL connection failed"

```bash
# Check if PostgreSQL is running
brew services list | grep postgresql

# Start PostgreSQL
brew services start postgresql@15

# Create database
createdb ballet_judge
```

### "Redis connection failed"

```bash
# Check if Redis is running
brew services list | grep redis

# Start Redis
brew services start redis

# Test connection
redis-cli ping
```

### "Module not found" errors

```bash
# Reinstall dependencies
rm -rf node_modules client/node_modules
npm install
cd client && npm install && cd ..
```

### "Cannot find module 'typescript'"

```bash
# Install TypeScript globally
npm install -g typescript

# Or install locally
npm install
```

---

## What You Can Do Without Full Setup

### Without PostgreSQL:
- ❌ Can't create accounts
- ❌ Can't save submissions
- ✅ Can view UI
- ✅ Can test frontend components

### Without Redis:
- ❌ Can't process videos
- ✅ Can upload videos (but won't be analyzed)
- ✅ Can use all other features

### Without ffmpeg:
- ❌ Can't analyze videos
- ✅ Can upload videos
- ✅ Can use all other features

---

## Recommended Installation Order

1. **Start with frontend only** (see UI)
2. **Add PostgreSQL** (enable accounts and data storage)
3. **Add Redis** (enable video processing queue)
4. **Add ffmpeg** (enable video analysis)

---

## Installation Commands Summary

```bash
# Install all services at once
brew install postgresql@15 redis ffmpeg

# Start services
brew services start postgresql@15
brew services start redis

# Create database
createdb ballet_judge

# Run setup
chmod +x start-demo-manual.sh
./start-demo-manual.sh

# Start all services
chmod +x run-all-services.sh
./run-all-services.sh
```

---

## Alternative: Use Docker (Easier)

If you're open to installing Docker, it's much easier:

```bash
# Install Docker Desktop
brew install --cask docker

# Start Docker Desktop from Applications

# Run demo
chmod +x start-demo.sh
./start-demo.sh
```

Docker handles all dependencies automatically!

---

## Performance Notes

### Without Docker:
- ✅ Faster startup
- ✅ Better performance
- ✅ Easier debugging
- ❌ More manual setup
- ❌ Need to manage services

### With Docker:
- ✅ Automatic setup
- ✅ Isolated environment
- ✅ Easy cleanup
- ❌ Slower startup
- ❌ More resource usage

---

## Next Steps

After getting the demo running:

1. **Test the application**
   - Create account
   - Upload video
   - View report

2. **Deploy to cloud** (see DEPLOYMENT_README.md)
   - No need for local services
   - Everything managed by cloud provider

3. **Customize** for your needs
   - Add variations
   - Adjust scoring
   - Customize UI

---

## Quick Reference

### Start Demo (Full Setup)
```bash
./start-demo-manual.sh
./run-all-services.sh
```

### Start Demo (Frontend Only)
```bash
cd client && npm start
```

### Stop Demo
```bash
./stop-all-services.sh
```

### View Logs
```bash
# If using tmux
tmux attach -t ballet-judge

# If using background processes
tail -f logs/backend.log
tail -f logs/frontend.log
tail -f logs/worker.log
```

### Check Services
```bash
# PostgreSQL
brew services list | grep postgresql

# Redis
brew services list | grep redis

# Ports
lsof -i :3000
lsof -i :5432
lsof -i :6379
```

---

## Support

**Need help?**
- Check LOCAL_DEMO_SETUP.md for detailed guide
- Review troubleshooting section above
- Check service logs for errors

**Want easier setup?**
- Install Docker Desktop
- Use ./start-demo.sh instead

---

**Ready to start!** 🚀

Run `./start-demo-manual.sh` to begin setup.
