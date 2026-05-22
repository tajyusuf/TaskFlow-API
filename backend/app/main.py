from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routes import auth, tasks

# Create all database tables on startup (lightweight auto-migration)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="TaskFlow API",
    description="A high-performance secure backend for the TaskFlow app featuring JWT authentication and PostgreSQL storage.",
    version="1.0.0"
)

# Setup CORS middleware
# Allows requests from any origin (e.g. running index.html directly from local system or simple servers)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register endpoints routers
app.include_router(auth.router)
app.include_router(tasks.router)

@app.get("/")
def root():
    return {
        "message": "Welcome to TaskFlow API!",
        "status": "healthy",
        "docs": "/docs"
    }
