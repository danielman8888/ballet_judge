# Ballet Variation Judge

An AI-powered ballet performance feedback system that analyzes video submissions and provides detailed technical, artistic, and musical feedback.

## 🎭 Overview

Ballet Variation Judge helps ballet students receive professional-quality feedback on their variation performances through automated video analysis. The system evaluates technical execution, artistic interpretation, and musicality, providing scores and actionable improvement suggestions.

## 🚀 Quick Start

### Two Running Modes

Ballet Variation Judge offers two modes:

1. **Demo Mode** (Recommended for quick start)
   - Mock reports generated in 3 seconds
   - No TensorFlow/MediaPipe dependencies
   - Perfect for demos and UI testing
   - Command: `npm run start:demo`

2. **Production Mode** (Full functionality)
   - Real video analysis with AI
   - Requires TensorFlow, Redis, FFmpeg
   - Complete pose detection and analysis
   - Command: `npm run start:prod`

📖 **See [Running Modes Guide](docs/RUNNING_MODES.md) for detailed comparison**

### Prerequisites
- Node.js 16+ and npm
- PostgreSQL 15+
- Redis (for production mode only)

### Quick Start with Demo Mode

1. **Clone the repository**
   ```bash
   git clone https://github.com/danielman8888/ballet_judge.git
   cd ballet_judge
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd client && npm install && cd ..
   ```

3. **Set up database**
   ```bash
   # Create database
   createdb ballet_judge
   
   # Run migrations
   psql -d ballet_judge -f src/database/migrations/001_initial_schema.sql
   psql -d ballet_judge -f src/database/migrations/002_add_indexes.sql
   psql -d ballet_judge -f src/database/migrations/003_seed_variations.sql
   ```

4. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

5. **Start the application (Demo Mode)**
   ```bash
   # Terminal 1: Start backend in demo mode
   npm run start:demo
   
   # Terminal 2: Start frontend
   cd client && npm start
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001

### Running in Production Mode

For full video analysis with TensorFlow:

```bash
# Make sure Redis is running
redis-server

# Start backend in production mode
npm run start:prod

# Start frontend (in another terminal)
cd client && npm start
```

## 📚 Documentation

### Essential Guides
- **[User Manual](docs/USER_MANUAL.md)** - Complete guide for using the application
- **[Setup Guide](docs/SETUP.md)** - Detailed installation and configuration
- **[Deployment Guide](docs/DEPLOYMENT_GUIDE.md)** - Deploy to Heroku, AWS, or other platforms

### Development Documentation
- **[Implementation Summary](docs/IMPLEMENTATION_SUMMARY.md)** - Technical architecture overview
- **[Authentication Implementation](docs/AUTHENTICATION_IMPLEMENTATION.md)** - Auth system details
- **[Video Analysis Implementation](docs/VIDEO_ANALYSIS_IMPLEMENTATION.md)** - Analysis pipeline details
- **[Testing Instructions](docs/TESTING_INSTRUCTIONS.md)** - How to test the application

### Quick References
- **[Demo Quick Start](docs/DEMO_QUICK_START.md)** - Fastest way to see the app in action
- **[Local Demo Setup](docs/LOCAL_DEMO_SETUP.md)** - Run locally without Docker
- **[No Docker Setup](docs/NO_DOCKER_SETUP.md)** - Manual setup without containers

## 🛠️ Scripts

All utility scripts are in the `scripts/` directory:

- `scripts/start-demo.sh` - Start full application with Docker
- `scripts/start-demo-manual.sh` - Start without Docker
- `scripts/stop-demo.sh` - Stop all services
- `scripts/deploy-heroku.sh` - Deploy to Heroku
- `scripts/install-dependencies.sh` - Install all dependencies
- `scripts/fix-dependencies.sh` - Fix dependency issues

## 🏗️ Project Structure

```
ballet_judge/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── contexts/      # React contexts (Auth, etc.)
│   │   └── App.tsx        # Main app component
│   └── package.json
├── src/                    # Node.js backend
│   ├── api/               # API routes
│   ├── services/          # Business logic
│   ├── models/            # Data models
│   ├── middleware/        # Express middleware
│   ├── database/          # Database migrations
│   └── index-simple.ts    # Simplified server (demo)
├── docs/                   # Documentation
├── scripts/                # Utility scripts
└── package.json
```

## ✨ Features

- **User Authentication** - Secure registration and login with JWT
- **Video Upload** - Support for MP4, MOV, AVI (up to 500MB)
- **Variation Library** - 16 pre-loaded classical ballet variations
- **Automated Analysis** - Technical, artistic, and musicality scoring
- **Detailed Feedback** - Strengths and areas for improvement
- **PDF Reports** - Downloadable feedback reports
- **Submission History** - Track all past submissions

## 🎯 Supported Variations

The system includes 16 classical ballet variations:
- Aurora Variation (The Sleeping Beauty)
- Black Swan Variation (Swan Lake)
- Kitri Variation (Don Quixote)
- Gamzatti Variation (La Bayadère)
- Lise Variation (La Fille Mal Gardée)
- And 11 more...

## 🧪 Testing

```bash
# Run backend tests
npm test

# Run frontend tests
cd client && npm test
```

## 🚢 Deployment

See the [Deployment Guide](docs/DEPLOYMENT_GUIDE.md) for detailed instructions on deploying to:
- Heroku
- AWS (EC2, ECS, Lambda)
- DigitalOcean
- Railway
- Vercel + Railway

## 📝 API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/reset-password` - Request password reset

### Submissions
- `POST /api/submissions` - Upload video
- `GET /api/submissions/:id/status` - Check submission status

### Reports
- `GET /api/reports/:submissionId` - Get feedback report
- `GET /api/reports/:submissionId/pdf` - Download PDF report

### Variations
- `GET /api/variations` - List all variations
- `GET /api/variations/:id` - Get variation details

## 🤝 Contributing

This project was built as a demonstration of full-stack development with AI-powered analysis. Contributions are welcome!

## 📄 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

- Built with React, Node.js, Express, PostgreSQL
- Video analysis powered by TensorFlow.js and MediaPipe (production)
- Simplified demo mode for easy testing

## 📞 Support

For questions or issues:
- Check the [User Manual](docs/USER_MANUAL.md)
- Review [Testing Instructions](docs/TESTING_INSTRUCTIONS.md)
- Open an issue on GitHub

---

**Note**: This application uses a simplified backend for demo purposes. In production, video analysis would use TensorFlow.js and MediaPipe for real pose detection and movement analysis.
