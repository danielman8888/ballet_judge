# 🎬 Quick UI Demo - Start Here!

## One Command to See the Interface

```bash
chmod +x start-ui-demo.sh && ./start-ui-demo.sh
```

That's it! The React app will start and open in your browser at http://localhost:3000

---

## What You'll See

The Ballet Variation Judge user interface with:

- ✅ **Login/Register pages** - Beautiful authentication UI
- ✅ **Dashboard** - Main navigation and overview
- ✅ **Video Upload page** - Drag-and-drop interface
- ✅ **Report Viewer** - How feedback reports look
- ✅ **Submission History** - Progress tracking interface
- ✅ **All UI components** - Buttons, forms, layouts

---

## What Won't Work (No Backend)

Without the backend API running:

- ❌ Can't create accounts
- ❌ Can't log in
- ❌ Can't upload videos
- ❌ Can't see real data

**But you can see:**
- ✅ How the interface looks
- ✅ Page layouts and navigation
- ✅ UI components and styling
- ✅ Overall user experience

---

## Manual Start (If Script Doesn't Work)

```bash
cd client
npm install  # Only needed first time
npm start
```

The app will open at http://localhost:3000

---

## Stopping the Demo

Press `Ctrl+C` in the terminal where the server is running

---

## Next Steps

### Want Full Functionality?

You have two options:

**Option 1: Install Services Locally (15 minutes)**
```bash
brew install postgresql@15 redis ffmpeg
brew services start postgresql@15 redis
chmod +x start-demo-manual.sh && ./start-demo-manual.sh
```
See NO_DOCKER_SETUP.md for details

**Option 2: Install Docker (20 minutes)**
```bash
brew install --cask docker
# Start Docker Desktop from Applications
chmod +x start-demo.sh && ./start-demo.sh
```
See DEMO_QUICK_START.md for details

---

## Troubleshooting

### "Port 3000 already in use"

```bash
# Find and kill the process
lsof -i :3000
kill -9 <PID>

# Or use a different port
PORT=3001 npm start
```

### "npm: command not found"

```bash
# Check if Node.js is installed
node --version

# If not installed
brew install node

# Or download from https://nodejs.org
```

### "Module not found" errors

```bash
# Reinstall dependencies
cd client
rm -rf node_modules package-lock.json
npm install
```

---

## What's Running?

When you start the UI demo:

- **React Development Server** - Port 3000
- **Webpack Dev Server** - Hot reloading
- **No backend** - Just the frontend

---

## Demo Tips

### Show These Features:

1. **Clean, Modern UI** - Professional design
2. **Responsive Layout** - Works on different screen sizes
3. **Intuitive Navigation** - Easy to understand
4. **Upload Interface** - Drag-and-drop design
5. **Report Layout** - How feedback is presented
6. **Progress Tracking** - History and trends visualization

### Explain to Viewers:

- "This is the user interface"
- "With the backend, users can upload videos here"
- "Reports show detailed feedback like this"
- "Progress tracking looks like this"

---

## Quick Reference

### Start UI Demo
```bash
./start-ui-demo.sh
```

### Stop UI Demo
```
Press Ctrl+C
```

### Access
```
http://localhost:3000
```

### View Code
```
client/src/components/  - React components
client/src/App.tsx      - Main app
```

---

## Ready to Start!

Run this command:

```bash
chmod +x start-ui-demo.sh && ./start-ui-demo.sh
```

Your browser will open automatically to http://localhost:3000

Enjoy exploring the interface! 🎉
