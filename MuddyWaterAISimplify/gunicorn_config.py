# Gunicorn configuration file
import multiprocessing
import os

# Server socket
bind = "0.0.0.0:5000"
backlog = 2048

# Worker processes - 4 cores, conservative for 8GB RAM
workers = 4
worker_class = "sync"
worker_connections = 1000
timeout = 120
keepalive = 5

# Logging
accesslog = "logs/gunicorn_access.log"
errorlog = "logs/gunicorn_error.log"
loglevel = "info"
access_log_format = '%(h)s %(l)s %(u)s %(t)s "%(r)s" %(s)s %(b)s "%(f)s" "%(a)s"'

# Process naming
proc_name = "MuddyWaterAI"

# Server mechanics
daemon = False
pidfile = None
umask = 0
user = None
group = None
tmp_upload_dir = None

# SSL (uncomment if needed)
# keyfile = "ssl/key.pem"
# certfile = "ssl/cert.pem"

# Preload app for memory efficiency
preload_app = True

# Max requests per worker to prevent memory leaks
max_requests = 1000
max_requests_jitter = 50

def on_starting(server):
    """Called just before the master process is initialized."""
    print("[Gunicorn] Server is starting...")

def on_reload(server):
    """Called to recycle workers during a reload via SIGHUP."""
    print("[Gunicorn] Server is reloading...")

def when_ready(server):
    """Called just after the server is started."""
    print(f"[Gunicorn] Server is ready. Spawning {server.app.cfg.workers} workers")

def on_exit(server):
    """Called just before exiting Gunicorn."""
    print("[Gunicorn] Server is exiting...")