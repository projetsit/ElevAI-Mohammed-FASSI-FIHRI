from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import database
from routers import users, data, analysis

# Initialiser la base de données
database.init_db()

app = FastAPI(
    title="ElevAI API",
    description="Coach numérique intelligent de bien-être",
    version="1.0.0"
)

# Configuration CORS pour permettre les requêtes depuis le frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Inclure les routers
app.include_router(users.router, tags=["users"])
app.include_router(data.router, tags=["data"])
app.include_router(analysis.router, prefix="/ml", tags=["analysis"])  

@app.get("/")
def read_root():
    return {
        "message": "Bienvenue sur ElevAI API",
        "version": "1.0.0",
        "endpoints": {
            "users": "/users",
            "data": "/data",
            "analysis": "/ml/analyze/{user_id}", 
            "recommendations": "/ml/recommend/{user_id}",  
            "predict_7days": "/ml/predict/{user_id}", 
            "detect_anomalies": "/ml/detect-anomalies/{user_id}",  
            "retrain": "/ml/retrain" 
        }
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)