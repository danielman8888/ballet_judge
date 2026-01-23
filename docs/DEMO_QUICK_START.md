# 🎬 Ballet Variation Judge - Demo Quick Start

## One-Command Demo Setup

```bash
chmod +x start-demo.sh && ./start-demo.sh
```

That's it! The script will:
1. ✅ Check Docker is installed and running
2. 🏗️ Build all containers
3. 🚀 Start PostgreSQL, Redis, Backend, Worker, and Frontend
4. 🔄 Run database migrations
5. 🌱 Seed sample data
6. 🌐 Open http://localhost:3001 in your browser

---

## What You Get

- **Frontend**: http://localhost:3001 - React web application
- **Backend API**: http://localhost:3000 - REST API server
- **PostgreSQL**: localhost:5432 - Database
- **Redis**: localhost:6379 - Job queue
- **Worker**: Background video processing

---

## Demo Workflow

### 1. Create Account
```
Email: demo@example.com
Password: Demo123456
```

### 2. Upload Video
- Click "Upload Video"
- Select a ballet variation
- Upload your video (MP4, MOV, or AVI)
- Wait for processing (2-5 minutes)

### 3. View Report
- See overall score (0-10)
- Review category scores (Posture, Alignment, Turnout, Extension, Musicality, Artistry)
- Read strengths and growth areas
- Click timestamps to jump to specific moments in video

### 4. Track Progress
- Upload multiple videos
- View submission history
- See score trends over time
- Compare two reports side-by-side

### 5. Share Results
- Generate shareable link
- Download PDF report

---

## Useful Commands

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f api
docker-compose logs -f worker
docker-compose logs -f frontend
```

### Check Status
```bash
docker-compose ps
```

### Stop Demo
```bash
./stop-demo.sh
# or
docker-compose down
```

### Reset Everything
```bash
docker-compose down -v
./start-demo.sh
```

### Access Database
```bash
docker-compose exec postgres psql -U postgres -d ballet_judge

# Useful queries
SELECT * FROM users;
SELECT * FROM submissions;
SELECT * FROM feedback_reports;
```

---

## Troubleshooting

### "Port already in use"
```bash
# Find and kill process using port 3000 or 3001
lsof -i :3000
kill -9 <PID>
```

### "Docker not running"
```bash
# Start Docker Desktop from Applications
open -a Docker
```

### "Services not starting"
```bash
# Check logs
docker-compose logs

# Restart services
docker-compose restart
```

### "Video processing fails"
```bash
# Check worker logs
docker-compose logs worker

# Restart worker
docker-compose restart worker
```

---

## Demo Tips

### Before Your Demo

1. **Start services 5 minutes early**
   ```bash
   ./start-demo.sh
   ```

2. **Pre-create demo account**
   - Email: demo@example.com
   - Password: Demo123456

3. **Pre-upload test videos** (optional)
   - Upload 2-3 videos before demo
   - Show completed reports
   - Demonstrate comparison feature

4. **Prepare test videos**
   - 30-60 seconds each
   - Good lighting
   - Full body visible
   - MP4 format recommended

### During Your Demo

**Highlight these features:**
- ✨ Easy video upload with drag-and-drop
- 🤖 Automated AI analysis
- 📊 Detailed category scoring
- 💡 Actionable improvement suggestions
- 📈 Progress tracking over time
- 🔗 Easy sharing with teachers
- 📄 Professional PDF reports

### After Your Demo

```bash
# Stop services
./stop-demo.sh

# Or keep running for follow-up questions
```

---

## System Requirements

### Minimum
- **RAM**: 4GB
- **Disk**: 5GB free space
- **CPU**: 2 cores
- **OS**: macOS, Linux, or Windows with WSL2

### Recommended
- **RAM**: 8GB
- **Disk**: 10GB free space
- **CPU**: 4 cores
- **Docker Desktop**: Latest version

---

## What's Running?

When you start the demo, these services run:

1. **PostgreSQL** (Database)
   - Stores users, submissions, reports
   - Port: 5432

2. **Redis** (Job Queue)
   - Manages video processing queue
   - Port: 6379

3. **Backend API** (Node.js/Express)
   - REST API endpoints
   - Authentication
   - File uploads
   - Port: 3000

4. **Worker** (Background Processor)
   - Video analysis
   - Pose detection
   - Feedback generation

5. **Frontend** (React)
   - Web interface
   - User dashboard
   - Port: 3001

---

## Performance Notes

### Video Processing Time

- **30 second video**: ~1-2 minutes
- **1 minute video**: ~2-3 minutes
- **2 minute video**: ~3-5 minutes

Processing time depends on:
- Video length
- Video resolution
- CPU performance
- First run (model loading)

### Speeding Up Demos

For faster demos:
1. Use shorter videos (30 seconds)
2. Use 720p instead of 1080p
3. Pre-process videos before demo
4. Allocate more CPU to Docker

---

## Next Steps

### After Demo

1. **Deploy to cloud** for production use
   - See DEPLOYMENT_README.md
   - Recommended: Railway or Heroku

2. **Customize for your needs**
   - Add custom variations
   - Adjust scoring criteria
   - Customize branding

3. **Set up monitoring**
   - Error tracking
   - Uptime monitoring
   - Performance metrics

---

## Documentation

- **LOCAL_DEMO_SETUP.md** - Detailed local setup guide
- **USER_MANUAL.md** - Complete user guide
- **DEPLOYMENT_README.md** - Cloud deployment guide
- **DEPLOYMENT_GUIDE.md** - Detailed deployment instructions

---

## Support

**Issues?**
- Check logs: `docker-compose logs -f`
- Review LOCAL_DEMO_SETUP.md
- Check TROUBLESHOOTING section above

**Ready to deploy?**
- See DEPLOYMENT_README.md

---

## Quick Reference Card

```bash
# Start demo
./start-demo.sh

# Stop demo
./stop-demo.sh

# View logs
docker-compose logs -f

# Reset demo
docker-compose down -v && ./start-demo.sh

# Access points
Frontend:  http://localhost:3001
Backend:   http://localhost:3000
Database:  localhost:5432
Redis:     localhost:6379
```

---

**Ready to demo!** 🎉

Run `./start-demo.sh` and open http://localhost:3001
