#!/bin/bash

# MuddyWater AI Simplify - Production Startup Script
# Server: 4 cores 8GB RAM

set -e

# Get the directory where the script is located
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$APP_DIR"

# Create logs directory if it doesn't exist
mkdir -p "$APP_DIR/logs"

# Set environment variables
export PYTHONUNBUFFERED=1
export FLASK_ENV=production

# Default values
PORT=${PORT:-5000}
WORKERS=${WORKERS:-4}
LOG_LEVEL=${LOG_LEVEL:-info}

# PID file
PID_FILE="$APP_DIR/gunicorn.pid"

# Color output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo_step() {
    echo -e "${GREEN}[STARTUP]${NC} $1"
}

echo_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

echo_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Gunicorn is installed
check_gunicorn() {
    if ! command -v gunicorn &> /dev/null; then
        echo_error "Gunicorn is not installed!"
        echo "Please install: pip install gunicorn"
        exit 1
    fi
    echo_step "Gunicorn found: $(gunicorn --version)"
}

# Stop existing server if running
stop_server() {
    if [ -f "$PID_FILE" ]; then
        PID=$(cat "$PID_FILE")
        if kill -0 "$PID" 2>/dev/null; then
            echo_warn "Stopping existing server (PID: $PID)..."
            kill "$PID"
            sleep 2

            # Force kill if still running
            if kill -0 "$PID" 2>/dev/null; then
                echo_warn "Force killing server..."
                kill -9 "$PID" 2>/dev/null || true
            fi
        fi
        rm -f "$PID_FILE"
    fi
}

# Start the server
start_server() {
    echo_step "Starting MuddyWater AI Simplify server..."
    echo_step "  Port: $PORT"
    echo_step "  Workers: $WORKERS"
    echo_step "  Log Level: $LOG_LEVEL"
    echo_step "  App Directory: $APP_DIR"

    # Start Gunicorn with configuration
    gunicorn \
        --config gunicorn_config.py \
        --bind "0.0.0.0:$PORT" \
        --workers "$WORKERS" \
        --log-level "$LOG_LEVEL" \
        --chdir "$APP_DIR" \
        wsgi:app &

    GUNICORN_PID=$!
    echo "$GUNICORN_PID" > "$PID_FILE"

    # Wait a bit and check if it started
    sleep 3

    if kill -0 "$GUNICORN_PID" 2>/dev/null; then
        echo_step "Server started successfully! PID: $GUNICORN_PID"
        echo_step "Health check: http://localhost:$PORT/api/health"
    else
        echo_error "Server failed to start. Check logs/gunicorn_error.log"
        exit 1
    fi
}

# Reload the server (graceful)
reload_server() {
    if [ -f "$PID_FILE" ]; then
        PID=$(cat "$PID_FILE")
        if kill -0 "$PID" 2>/dev/null; then
            echo_step "Reloading server (PID: $PID)..."
            kill -HUP "$PID"
            echo_step "Reload signal sent."
        else
            echo_warn "Server not running. Starting fresh..."
            stop_server
            start_server
        fi
    else
        echo_warn "No PID file found. Starting server..."
        start_server
    fi
}

# Main command handling
case "${1:-start}" in
    start)
        check_gunicorn
        stop_server
        start_server
        ;;
    stop)
        stop_server
        echo_step "Server stopped."
        ;;
    restart)
        check_gunicorn
        stop_server
        start_server
        ;;
    reload)
        reload_server
        ;;
    status)
        if [ -f "$PID_FILE" ]; then
            PID=$(cat "$PID_FILE")
            if kill -0 "$PID" 2>/dev/null; then
                echo_step "Server is running (PID: $PID)"
            else
                echo_warn "PID file exists but server is not running"
                rm -f "$PID_FILE"
            fi
        else
            echo_warn "Server is not running (no PID file)"
        fi
        ;;
    *)
        echo "Usage: $0 {start|stop|restart|reload|status}"
        echo ""
        echo "Commands:"
        echo "  start   - Start the server (default)"
        echo "  stop    - Stop the server"
        echo "  restart - Stop and start the server"
        echo "  reload  - Gracefully reload workers (SIGHUP)"
        echo "  status  - Check if server is running"
        echo ""
        echo "Environment variables:"
        echo "  PORT      - Server port (default: 5000)"
        echo "  WORKERS   - Number of workers (default: 4)"
        echo "  LOG_LEVEL - Log level (default: info)"
        exit 1
        ;;
esac