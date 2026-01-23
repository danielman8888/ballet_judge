# Running Modes

Ballet Variation Judge has two running modes to suit different needs:

## 🎯 Quick Comparison

| Feature | Demo Mode | Production Mode |
|---------|-----------|-----------------|
| **Entry Point** | `src/index-demo.ts` | `src/index.ts` |
| **Command** | `npm run start:demo` | `npm run start:prod` |
| **Authentication** | ✅ Full | ✅ Full |
| **Video Upload** | ✅ Yes | ✅ Yes |
| **Variation Library** | ✅ 16 variations | ✅ 16 variations |
| **Report Generation** | ⚡ Mock (3 seconds) | 🎯 Real analysis |
| **Video Analysis** | ❌ No | ✅ TensorFlow + MediaPipe |
| **Pose Detection** | ❌ No | ✅ Yes |
| **Background Jobs** | ❌ No | ✅ Bull + Redis |
| **Dependencies** | 📦 Minimal | 📦 Full (TensorFlow, etc.) |
| **Setup Time** | ⚡ Fast | 🕐 Slower |
| **Use Case** | Demos, UI testing | Production, real analysis |

---

## 🚀 Demo Mode

### What is it?
A simplified server that provides all the UI functionality with mock data, perfect for demonstrations and testing without heavy dependencies.

### Features
- ✅ Complete authentication system
- ✅ Video upload (files stored but not analyzed)
- ✅ Automatic mock report generation (3 seconds after upload)
- ✅ All UI features work perfectly
- ❌ No real video analysis
- ❌ No TensorFlow/MediaPipe dependencies
- ❌ No Redis required

### When to use Demo Mode
- **Quick demos** - Show the application to stakeholders
- **UI/UX testing** - Test frontend without backend complexity
- **Development** - Work on features without heavy dependencies
- **Fast setup** - Get running in minutes
- **Low resources** - Run on any machine

### How to run Demo Mode

```bash
# Start backend in demo mode
npm run start:demo

# Or use the alias
npm run dev

# Start frontend (in another terminal)
cd client && npm start
```

### What happens in Demo Mode
1. User uploads video → Stored in database
2. Wait 3 seconds → Mock report automatically generated
3. Report displays with realistic scores and feedback
4. No actual video analysis occurs

### Demo Mode Output
```
═══════════════════════════════════════════════════════════════
🎭 Ballet Variation Judge API - DEMO MODE
═══════════════════════════════════════════════════════════════
📍 Server: http://localhost:3001
📊 Health: http://localhost:3001/health
⚡ Mode: DEMO (mock reports, no real video analysis)
═══════════════════════════════════════════════════════════════
```

---

## 🎯 Production Mode

### What is it?
The full-featured server with complete video analysis capabilities using TensorFlow.js and MediaPipe for real pose detection and movement analysis.

### Features
- ✅ Complete authentication system
- ✅ Video upload and storage
- ✅ Real video analysis with TensorFlow.js
- ✅ Pose detection with MediaPipe
- ✅ Technical analysis (balance, turnout, extension)
- ✅ Artistic analysis (grace, expression)
- ✅ Musicality analysis (timing, phrasing)
- ✅ Background job processing with Bull + Redis
- ✅ Detailed feedback generation

### When to use Production Mode
- **Real analysis** - Actual video analysis with AI
- **Production deployment** - Live application
- **Full testing** - Test complete functionality
- **Research** - Develop analysis algorithms
- **Professional use** - Real feedback for students

### Requirements
- PostgreSQL database
- Redis server
- Node.js with TensorFlow.js support
- FFmpeg for video processing
- MediaPipe models
- Sufficient CPU/GPU resources

### How to run Production Mode

```bash
# Install all dependencies (including TensorFlow)
npm install

# Make sure Redis is running
redis-server

# Make sure PostgreSQL is running
pg_isready

# Start backend in production mode
npm run start:prod

# Or for development with auto-reload
npm run dev:full

# Start frontend (in another terminal)
cd client && npm start
```

### What happens in Production Mode
1. User uploads video → Stored and queued for analysis
2. Background worker picks up job
3. Video processed with FFmpeg
4. Pose detection with MediaPipe
5. Technical analysis (balance, turnout, etc.)
6. Artistic analysis (grace, expression)
7. Musicality analysis (timing, phrasing)
8. Comprehensive report generated
9. User notified when complete

### Production Mode Output
```
═══════════════════════════════════════════════════════════════
🎭 Ballet Variation Judge API - PRODUCTION MODE
═══════════════════════════════════════════════════════════════
📍 Server: http://localhost:3001
🌍 Environment: development
⚡ Mode: PRODUCTION (full video analysis with TensorFlow)
═══════════════════════════════════════════════════════════════
```

---

## 🔄 Switching Between Modes

### From Demo to Production
```bash
# Stop demo mode (Ctrl+C)

# Install production dependencies if needed
npm install

# Start Redis
redis-server

# Start production mode
npm run start:prod
```

### From Production to Demo
```bash
# Stop production mode (Ctrl+C)

# Start demo mode (no Redis needed)
npm run start:demo
```

---

## 📦 Package.json Scripts

```json
{
  "scripts": {
    "start:demo": "ts-node src/index-demo.ts",    // Demo mode
    "start:prod": "ts-node src/index.ts",          // Production mode
    "dev": "npm run start:demo",                    // Alias for demo
    "dev:full": "npm run start:prod",               // Alias for production
    "build": "tsc",                                 // Build for deployment
    "start": "node dist/index.js"                   // Run built version
  }
}
```

---

## 🧪 Testing Both Modes

### Test Demo Mode
```bash
# Start demo mode
npm run start:demo

# In another terminal, test the health endpoint
curl http://localhost:3001/health

# Should return:
# {
#   "status": "ok",
#   "mode": "DEMO",
#   "features": {
#     "authentication": true,
#     "videoUpload": true,
#     "mockReports": true,
#     "realAnalysis": false
#   }
# }
```

### Test Production Mode
```bash
# Start production mode
npm run start:prod

# In another terminal, test the health endpoint
curl http://localhost:3001/health

# Should return:
# {
#   "status": "ok",
#   "mode": "PRODUCTION",
#   "features": {
#     "authentication": true,
#     "videoUpload": true,
#     "realAnalysis": true,
#     "backgroundProcessing": true
#   }
# }
```

---

## 🎓 Recommendations

### For Development
- **Start with Demo Mode** - Get familiar with the UI and features
- **Switch to Production** - When you need to test real analysis

### For Demonstrations
- **Use Demo Mode** - Fast, reliable, no heavy dependencies
- **Mock data is realistic** - Looks like real analysis results

### For Production Deployment
- **Use Production Mode** - Full functionality
- **Ensure all dependencies** - TensorFlow, Redis, FFmpeg
- **Monitor resources** - Video analysis is CPU/GPU intensive

### For Testing
- **Demo Mode** - UI/UX testing, integration tests
- **Production Mode** - End-to-end testing, performance testing

---

## 🐛 Troubleshooting

### Demo Mode Issues
**Problem**: Port already in use
```bash
# Change port in .env
PORT=3002
```

**Problem**: Database connection error
```bash
# Check PostgreSQL is running
pg_isready

# Check .env database settings
```

### Production Mode Issues
**Problem**: Redis connection error
```bash
# Start Redis
redis-server

# Or install Redis
brew install redis  # macOS
```

**Problem**: TensorFlow errors
```bash
# Reinstall TensorFlow dependencies
npm install @tensorflow/tfjs-node --force
```

**Problem**: FFmpeg not found
```bash
# Install FFmpeg
brew install ffmpeg  # macOS
apt-get install ffmpeg  # Ubuntu
```

---

## 📚 Related Documentation

- [Setup Guide](SETUP.md) - Installation instructions
- [User Manual](USER_MANUAL.md) - How to use the application
- [Deployment Guide](DEPLOYMENT_GUIDE.md) - Deploy to production
- [Testing Instructions](TESTING_INSTRUCTIONS.md) - Testing procedures

---

**Quick Start**: For most users, start with **Demo Mode** (`npm run start:demo`) to quickly see the application in action!
