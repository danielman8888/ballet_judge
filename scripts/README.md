# Scripts Directory

Utility scripts for running, deploying, and managing the Ballet Variation Judge application.

## 🚀 Demo Scripts

### Start Application
- **`start-demo.sh`** - Start full application with Docker
  ```bash
  ./scripts/start-demo.sh
  ```
  - Starts PostgreSQL, Redis, backend, and frontend in Docker containers
  - Access at http://localhost:3000

- **`start-demo-manual.sh`** - Start without Docker
  ```bash
  ./scripts/start-demo-manual.sh
  ```
  - Requires PostgreSQL and Redis already running
  - Starts backend and frontend manually

- **`start-ui-demo.sh`** - Frontend-only demo
  ```bash
  ./scripts/start-ui-demo.sh
  ```
  - Runs only the React frontend with mock data

### Stop Application
- **`stop-demo.sh`** - Stop Docker containers
  ```bash
  ./scripts/stop-demo.sh
  ```

- **`stop-all-services.sh`** - Stop all services (manual setup)
  ```bash
  ./scripts/stop-all-services.sh
  ```

## 📦 Installation Scripts

- **`install-dependencies.sh`** - Install all dependencies
  ```bash
  ./scripts/install-dependencies.sh
  ```
  - Installs backend and frontend npm packages
  - Sets up development environment

- **`fix-dependencies.sh`** - Fix dependency issues
  ```bash
  ./scripts/fix-dependencies.sh
  ```
  - Resolves common dependency conflicts
  - Rebuilds node_modules if needed

## 🚢 Deployment Scripts

- **`deploy-heroku.sh`** - Deploy to Heroku
  ```bash
  ./scripts/deploy-heroku.sh
  ```
  - Automated Heroku deployment
  - Sets up database and environment variables

## 🔧 Utility Scripts

- **`run-all-services.sh`** - Start all services manually
  ```bash
  ./scripts/run-all-services.sh
  ```
  - Starts PostgreSQL, Redis, backend, frontend
  - For manual setup without Docker

- **`push-to-github.sh`** - Push code to GitHub
  ```bash
  ./scripts/push-to-github.sh
  ```
  - Commits and pushes changes
  - Includes helpful prompts

## 📝 Usage Examples

### Quick Demo
```bash
# Start everything with Docker
./scripts/start-demo.sh

# Wait for services to start, then visit http://localhost:3000

# When done
./scripts/stop-demo.sh
```

### Manual Setup
```bash
# Install dependencies
./scripts/install-dependencies.sh

# Start services manually
./scripts/start-demo-manual.sh

# When done
./scripts/stop-all-services.sh
```

### Deploy to Heroku
```bash
# Make sure you're logged in to Heroku CLI
heroku login

# Deploy
./scripts/deploy-heroku.sh
```

## ⚠️ Prerequisites

### For Docker Scripts
- Docker and Docker Compose installed
- Ports 3000, 3001, 5432, 6379 available

### For Manual Scripts
- Node.js 16+ and npm
- PostgreSQL 15+ running
- Redis running (optional for demo)
- Ports 3000 and 3001 available

### For Deployment Scripts
- Heroku CLI installed and logged in
- Git repository initialized
- Environment variables configured

## 🔍 Script Details

### start-demo.sh
- Uses docker-compose.yml
- Creates isolated environment
- Includes database migrations
- Seeds initial data

### start-demo-manual.sh
- Expects PostgreSQL on localhost:5432
- Expects Redis on localhost:6379
- Runs migrations automatically
- Starts backend on port 3001
- Starts frontend on port 3000

### deploy-heroku.sh
- Creates Heroku app if needed
- Provisions PostgreSQL addon
- Sets environment variables
- Pushes code and runs migrations
- Opens deployed app in browser

## 🐛 Troubleshooting

### "Permission denied" error
```bash
chmod +x scripts/*.sh
```

### Port already in use
```bash
# Find and kill process using port 3000
lsof -ti:3000 | xargs kill -9

# Or use different ports in .env
```

### Docker issues
```bash
# Reset Docker environment
./scripts/stop-demo.sh
docker-compose down -v
./scripts/start-demo.sh
```

### Database connection errors
```bash
# Check PostgreSQL is running
pg_isready

# Check connection settings in .env
cat .env | grep DATABASE
```

## 📚 Related Documentation

- [Setup Guide](../docs/SETUP.md) - Detailed setup instructions
- [Deployment Guide](../docs/DEPLOYMENT_GUIDE.md) - Full deployment documentation
- [User Manual](../docs/USER_MANUAL.md) - Application usage guide

---

**Note**: Make sure scripts are executable: `chmod +x scripts/*.sh`
