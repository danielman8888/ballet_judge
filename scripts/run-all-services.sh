#!/bin/bash

# Ballet Variation Judge - Run All Services
# This script starts all services in the background using tmux or separate processes

echo "🎭 Starting Ballet Variation Judge Services..."
echo ""

# Check if tmux is available
if command -v tmux &> /dev/null; then
    echo "Using tmux to manage services..."
    
    # Create new tmux session
    tmux new-session -d -s ballet-judge
    
    # Split window into panes
    tmux split-window -h -t ballet-judge
    tmux split-window -v -t ballet-judge:0.0
    
    # Start backend in first pane
    tmux send-keys -t ballet-judge:0.0 'npm run dev' C-m
    
    # Start frontend in second pane
    tmux send-keys -t ballet-judge:0.1 'cd client && npm start' C-m
    
    # Start worker in third pane
    tmux send-keys -t ballet-judge:0.2 'npm run worker' C-m
    
    echo ""
    echo "✅ All services started in tmux session 'ballet-judge'"
    echo ""
    echo "To view services:"
    echo "  tmux attach -t ballet-judge"
    echo ""
    echo "To stop all services:"
    echo "  tmux kill-session -t ballet-judge"
    echo ""
    echo "Waiting for services to start..."
    sleep 10
    
    echo "🌐 Services should be running at:"
    echo "   Frontend: http://localhost:3000"
    echo "   Backend:  http://localhost:3000"
    echo ""
    
else
    echo "tmux not found. Starting services in background..."
    echo ""
    
    # Start backend
    echo "Starting backend..."
    npm run dev > logs/backend.log 2>&1 &
    BACKEND_PID=$!
    echo "Backend PID: $BACKEND_PID"
    
    # Start frontend
    echo "Starting frontend..."
    cd client
    npm start > ../logs/frontend.log 2>&1 &
    FRONTEND_PID=$!
    cd ..
    echo "Frontend PID: $FRONTEND_PID"
    
    # Start worker
    echo "Starting worker..."
    npm run worker > logs/worker.log 2>&1 &
    WORKER_PID=$!
    echo "Worker PID: $WORKER_PID"
    
    # Save PIDs
    mkdir -p logs
    echo $BACKEND_PID > logs/backend.pid
    echo $FRONTEND_PID > logs/frontend.pid
    echo $WORKER_PID > logs/worker.pid
    
    echo ""
    echo "✅ All services started in background"
    echo ""
    echo "To view logs:"
    echo "  tail -f logs/backend.log"
    echo "  tail -f logs/frontend.log"
    echo "  tail -f logs/worker.log"
    echo ""
    echo "To stop all services:"
    echo "  ./stop-all-services.sh"
    echo ""
    echo "Waiting for services to start..."
    sleep 10
    
    echo "🌐 Services should be running at:"
    echo "   Frontend: http://localhost:3000"
    echo "   Backend:  http://localhost:3000"
    echo ""
fi

echo "🎉 Ready to demo!"
