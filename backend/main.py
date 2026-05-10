from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers.events import router as events_router
from routers.votes import router as votes_router

app = FastAPI(
    title="Teams Scheduler API",
    version="1.0.0"
)

origins = [
    "http://localhost:5173",  
    "http://localhost:3000",  
    "*"                       
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(events_router)
app.include_router(votes_router)

@app.get("/health")
async def health_check():
    """
    Endpoint for Render's health monitoring.
    Ensures the service is active and helps with zero-downtime deploys.
    """
    return {"status": "healthy"}