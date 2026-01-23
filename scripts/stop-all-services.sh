#!/bin/bash

# Ballet Variation Judge - Stop All Services

echo "🛑 Stopping Ballet Variation Judge Services..."
echo ""

# Check if tmux session exists
if tmux has-session -t ballet-judge 2>/dev/null; then
    echo "Stopping tmux session..."
    tmux kill-session -t ballet-judge
    echo "✅ Tmux session stopped"
else
    # Stop services using PIDs
    if [ -f "logs/backend.pid" ]; then
        BACKEND_PID=$(cat logs/backend.pid)
        kill $BACKEND_PID 2>/dev/null && echo "✅ Backend stopped (PID: $BACKEND_PID)"
        rm logs/backend.pid
    fi
    
    if [ -f "logs/frontend.pid" ]; then
        FRONTEND_PID=$(cat logs/frontend.pid)
        kill $FRONTEND_PID 2>/dev/null && echo "✅ Frontend stopped (PID: $FRONTEND_PID)"
        rm logs/frontend.pid
    fi
    
    if [ -f "logs/worker.pid" ]; then
        WORKER_PID=$(cat logs/worker.pid)
        kill $WORKER_PID 2>/dev/null && echo "✅ Worker stopped (PID: $WORKER_PID)"
        rm logs/worker.pid
    fi
fi

# Also try to kill by port (backup method)
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
lsof -ti:3001 | xargs kill -9 2>/dev/null || true

echo ""
echo "✅ All services stopped"
echo ""
echo "To start again: ./start-demo-manual.sh"
