# Ballet Variation Judge - Local Demo Setup

## 🚀 Quick Start (5 Minutes)

This guide will help you run the entire Ballet Variation Judge application locally for demos and testing.

---

## Option 1: Docker Compose (Recommended - Easiest)

**Prerequisites:**
- Docker Desktop installed
- 5 minutes of time

### Step 1: Install Docker Desktop

**macOS:**
```bash
# Download from https://www.docker.com/products/docker-desktop
# Or install via Homebrew
brew install --cask docker
```

**Start Docker Desktop** from Applications

### Step 2: Run the Application

```bash
# Start all services (PostgreSQL, Redis, Backend, Worker, Frontend)
docker-compose up -d

# Wait for services to start (30-60 seconds)
# Check status
docker-compose ps
```

### Step 3: Access the Application

- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000
- **API Health Check**: http://localhost:3000/health

### Step 4: Create Database Tables

```bash
# Run database migrations
docker-compose exec api npm run migrate

# Seed with sample variations
docker-compose exec api npm run seed
```

### Step 5: Test the Application

1. Open http://localhost:3001 in your browser
2. Create an account
3. Upload a test video
4. View the feedback report

### Stop the Application

```bash
# Stop all services
docker-compose down

# Stop and remove all data (fresh start)
docker-compose down -v
```

### View Logs

```bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f api
docker-compose logs -f worker
docker-compose logs -f frontend
```

---

## Option 2: Manual Setup (More Control)

**Prerequisites:**
- Node.js 18+ installed
- PostgreSQL installed
- Redis installed
- ffmpeg installed

### Step 1: Install Dependencies

**Install PostgreSQL:**
```bash
# macOS
brew install postgresql@15
brew services start postgresql@15

# Create database
createdb ballet_judge
```

**Install Redis:**
```bash
# macOS
brew install redis
brew services start redis
```

**Install ffmpeg:**
```bash
# macOS
brew install ffmpeg
```

### Step 2: Install Node Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### Step 3: Configure Environment

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your settings (default values should work)
```

Default `.env` for local development:
```env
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
```

### Step 4: Set Up Database

```bash
# Run migrations (if you have migration scripts)
npm run migrate

# Or manually create tables using SQL files in src/database/
psql -d ballet_judge -f src/database/schema.sql

# Seed data
npm run seed
```

### Step 5: Start the Application

**Terminal 1 - Backend API:**
```bash
npm run dev
```

**Terminal 2 - Worker (for video processing):**
```bash
npm run worker
```

**Terminal 3 - Frontend:**
```bash
cd client
npm start
```

### Step 6: Access the Application

- **Frontend**: http://localhost:3000 (React default)
- **Backend API**: http://localhost:3000 (if frontend uses different port)

---

## Option 3: Quick Demo Script (Automated)

I'll create a script that automates the Docker setup:

```bash
# Make script executable
chmod +x start-demo.sh

# Run the demo
./start-demo.sh
```

---

## 🎬 Demo Workflow

### 1. Create Test Account

```
Email: demo@example.com
Password: Demo123456
```

### 2. Upload Test Video

You'll need a sample ballet video. If you don't have one:
- Record a short video (30-60 seconds)
- Use your phone camera
- Ensure good lighting and full body visible
- Supported formats: MP4, MOV, AVI

### 3. Select Variation

Choose from the library or select "Custom Variation"

### 4. Wait for Processing

- Upload: ~30 seconds
- Analysis: ~2-5 minutes (depending on video length)
- Status updates automatically

### 5. View Report

- Overall score
- Category scores
- Strengths and growth areas
- Video playback with timestamps

---

## 📊 Monitoring Your Local Demo

### Check Service Status

```bash
# Docker Compose
docker-compose ps

# Manual setup
# Check if services are running
lsof -i :3000  # Backend
lsof -i :3001  # Frontend
lsof -i :5432  # PostgreSQL
lsof -i :6379  # Redis
```

### View Logs

```bash
# Docker Compose
docker-compose logs -f api
docker-compose logs -f worker

# Manual setup
# Logs appear in the terminal where you started each service
```

### Database Access

```bash
# Docker Compose
docker-compose exec postgres psql -U postgres -d ballet_judge

# Manual setup
psql -d ballet_judge

# Useful queries
SELECT * FROM users;
SELECT * FROM submissions;
SELECT * FROM feedback_reports;
```

### Redis Access

```bash
# Docker Compose
docker-compose exec redis redis-cli

# Manual setup
redis-cli

# Useful commands
KEYS *
GET key_name
```

---

## 🐛 Troubleshooting

### Issue: "Port already in use"

**Solution:**
```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>

# Or change port in .env or docker-compose.yml
```

### Issue: "Database connection failed"

**Solution:**
```bash
# Check PostgreSQL is running
brew services list | grep postgresql

# Start PostgreSQL
brew services start postgresql@15

# Or with Docker
docker-compose up -d postgres
```

### Issue: "Redis connection failed"

**Solution:**
```bash
# Check Redis is running
brew services list | grep redis

# Start Redis
brew services start redis

# Or with Docker
docker-compose up -d redis
```

### Issue: "Video processing fails"

**Solution:**
```bash
# Check ffmpeg is installed
ffmpeg -version

# Install ffmpeg
brew install ffmpeg

# Check worker is running
docker-compose logs worker
```

### Issue: "Frontend can't connect to backend"

**Solution:**
```bash
# Check REACT_APP_API_URL in client/.env
echo "REACT_APP_API_URL=http://localhost:3000" > client/.env.local

# Restart frontend
cd client
npm start
```

---

## 🎯 Demo Tips

### For Best Demo Experience

1. **Prepare Test Videos**
   - Have 2-3 short videos ready (30-60 seconds each)
   - Different variations if possible
   - Good lighting and clear visibility

2. **Pre-create Account**
   - Create demo account before presentation
   - Have login credentials ready

3. **Pre-process Videos**
   - Upload and process videos before demo
   - Show completed reports
   - Demonstrate comparison feature

4. **Highlight Features**
   - Show video upload process
   - Demonstrate real-time status updates
   - Navigate through report sections
   - Click timestamps to jump in video
   - Show progress tracking
   - Demonstrate sharing feature
   - Download PDF report

### Demo Script

**Introduction (1 min):**
- "Ballet Variation Judge provides automated technical feedback"
- "Uses computer vision to analyze ballet technique"

**Upload Demo (2 min):**
- Show video upload interface
- Select variation from library
- Upload video
- Show status updates

**Report Demo (3 min):**
- Show overall score
- Explain category scores
- Highlight strengths
- Review growth areas with suggestions
- Click timestamps to see specific moments

**Progress Tracking (2 min):**
- Show submission history
- Display score trends
- Compare two reports

**Sharing (1 min):**
- Generate share link
- Download PDF report

---

## 🔧 Customization for Demo

### Add Sample Data

Create a script to add sample submissions:

```bash
# Create sample-data.sql
cat > sample-data.sql << 'EOF'
-- Add sample user
INSERT INTO users (email, password_hash) 
VALUES ('demo@example.com', '$2b$12$...');

-- Add sample submissions
INSERT INTO submissions (user_id, variation_id, video_url, status)
VALUES (...);
EOF

# Load sample data
psql -d ballet_judge -f sample-data.sql
```

### Adjust Processing Speed

For faster demos, you can:
- Use shorter videos (30 seconds)
- Reduce frame extraction rate
- Use mock analysis results

### Mock Mode (Optional)

Create a mock mode that returns instant results:

```typescript
// In src/config/index.ts
export const config = {
  mockMode: process.env.MOCK_MODE === 'true',
  // ...
};
```

---

## 📦 Resetting Demo Environment

### Complete Reset

```bash
# Docker Compose
docker-compose down -v
docker-compose up -d
docker-compose exec api npm run migrate
docker-compose exec api npm run seed

# Manual setup
dropdb ballet_judge
createdb ballet_judge
psql -d ballet_judge -f src/database/schema.sql
redis-cli FLUSHALL
```

### Quick Reset (Keep Database)

```bash
# Just restart services
docker-compose restart

# Or manually
# Restart each service in its terminal
```

---

## 💡 Performance Tips

### Speed Up Local Development

1. **Use SSD for Docker volumes**
2. **Allocate more resources to Docker**
   - Docker Desktop → Settings → Resources
   - Increase CPUs to 4
   - Increase Memory to 4GB

3. **Use local storage instead of S3**
   - Already configured in docker-compose.yml

4. **Reduce video quality for testing**
   - Use 720p instead of 1080p
   - Shorter videos (30-60 seconds)

---

## 🎓 Next Steps After Demo

1. **Deploy to cloud** (see DEPLOYMENT_GUIDE.md)
2. **Add custom variations** to the library
3. **Configure email** for password reset
4. **Set up monitoring** for production
5. **Customize branding** and styling

---

## 📞 Support

**Issues with local setup?**
- Check logs: `docker-compose logs -f`
- Verify all services are running: `docker-compose ps`
- Review SETUP.md for detailed instructions
- Check TROUBLESHOOTING section above

**Ready to deploy?**
- See DEPLOYMENT_README.md for quick deployment
- See DEPLOYMENT_GUIDE.md for detailed instructions

---

## ✅ Quick Reference

### Start Demo
```bash
docker-compose up -d
```

### Stop Demo
```bash
docker-compose down
```

### View Logs
```bash
docker-compose logs -f
```

### Reset Everything
```bash
docker-compose down -v
docker-compose up -d
```

### Access Points
- Frontend: http://localhost:3001
- Backend: http://localhost:3000
- Database: localhost:5432
- Redis: localhost:6379

---

**You're ready to demo!** 🎉

Start with `docker-compose up -d` and open http://localhost:3001
